import { describe, expect, it } from 'vitest'
import { muscleWorkoutOptions, suggestMuscleWorkout } from './muscle-workout.js'
import { MUSCLES } from './muscles.js'
import { exAvailable } from './equipment.js'

const base = { customEx: [], workouts: [], favEx: [] }
describe('muscle workout selection', () => {
  it('requires a known muscle and keeps primary targets ahead of supporting muscles', () => {
    expect(muscleWorkoutOptions(base, [])).toEqual([])
    expect(muscleWorkoutOptions(base, ['unknown'])).toEqual([])
    const options = muscleWorkoutOptions(base, ['chest'])
    expect(options.length).toBeGreaterThan(0)
    expect(options.every(o => o.muscles.chest > 0)).toBe(true)
    const secondary = options.findIndex(o => !o.primary)
    expect(options.slice(secondary).every(o => !o.primary)).toBe(true)
  })
  it('favours familiar custom exercises without suggesting equipment the user lacks', () => {
    const st = { ...base, favEx: ['mine', '0025'],
      customEx: [{ id: 'mine', n: 'My press', eq: 'body weight', tg: 'chest', bp: 'chest' }],
      equipFilterOn: true, activeEquipId: 'home', equipProfiles: [{ id: 'home', equipment: [], accV: 1 }] }
    const options = muscleWorkoutOptions(st, ['chest'])
    expect(options[0].ex.id).toBe('mine')
    expect(options.every(o => exAvailable(st, o.ex))).toBe(true)
    expect(options.some(o => o.ex.id === '0025')).toBe(false)
    expect(suggestMuscleWorkout(options, ['chest'])).toEqual(['mine'])
  })
  it('suggests no duplicates, covers compound primary targets once, and caps the shortlist', () => {
    const options = muscleWorkoutOptions(base, MUSCLES)
    const picks = suggestMuscleWorkout(options, MUSCLES)
    expect(picks.length).toBeLessThanOrEqual(6)
    expect(new Set(picks).size).toBe(picks.length)
    const compound = [{ ex: { id: 'a' }, muscles: { chest: 1, triceps: 1 } }, { ex: { id: 'b' }, muscles: { triceps: 1 } }]
    expect(suggestMuscleWorkout(compound, ['chest', 'triceps'])).toEqual(['a'])
    expect(suggestMuscleWorkout([], ['chest'])).toEqual([])
  })
})
