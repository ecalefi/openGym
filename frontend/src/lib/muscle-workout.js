import { allExercises } from './exercises.js'
import { exAvailable } from './equipment.js'
import { favIds } from './favourites.js'
import { MUSCLES, musclesOf } from './muscles.js'

// Familiar movements from our starter plans break ties for a new profile. Suggestions are
// a shortlist to review, not a prescription; every matching exercise remains selectable.
const STARTERS = new Set(['0025', '0047', '0426', '0334', '0241', '0251', '2330', '0027', '1323', '0031', '0313', '0043', '0085', '0739', '0585', '0586', '0605'])

export function muscleWorkoutOptions(st, selected) {
  const focus = MUSCLES.filter(m => selected.includes(m))
  if (!focus.length) return []
  const favourites = new Set(favIds(st))
  const trained = new Set((st.workouts || []).flatMap(w => (w.entries || [])
    .filter(e => e.sets?.some(s => s.done)).map(e => e.id)))
  return allExercises(st).filter(e => exAvailable(st, e)).map(ex => {
    const muscles = musclesOf(ex)
    return { ex, muscles, primary: focus.some(m => muscles[m] === 1) }
  }).filter(({ muscles }) => focus.some(m => muscles[m] > 0))
    .sort((a, b) => Number(b.primary) - Number(a.primary)
      || Number(favourites.has(b.ex.id)) - Number(favourites.has(a.ex.id))
      || Number(trained.has(b.ex.id)) - Number(trained.has(a.ex.id))
      || Number(STARTERS.has(b.ex.id)) - Number(STARTERS.has(a.ex.id))
      || a.ex.id.localeCompare(b.ex.id))
}

export function suggestMuscleWorkout(options, selected) {
  const picks = []
  // At most one new exercise per chosen muscle, six total. A compound exercise can cover
  // several primary targets; supporting muscles alone do not silently count as covered.
  for (const muscle of MUSCLES.filter(m => selected.includes(m))) {
    if (picks.some(p => p.muscles[muscle] === 1)) continue
    const match = options.find(p => p.muscles[muscle] === 1 && !picks.includes(p)
      && (!p.ex.cat || ['strength', 'calisthenics', 'isometric'].includes(p.ex.cat)))
    if (match) picks.push(match)
    if (picks.length === 6) break
  }
  return picks.map(p => p.ex.id)
}
