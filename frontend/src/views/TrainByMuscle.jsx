import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { MUSCLES, MUSCLE_NAME } from '../lib/muscles.js'
import { muscleWorkoutOptions, suggestMuscleWorkout } from '../lib/muscle-workout.js'
import { activeProfile } from '../lib/equipment.js'
import { searchExercises, equipmentOf } from '../lib/exercises.js'
import { exCount } from '../lib/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '../lib/i18n.js'
import { startFlow, exerciseDetailSheet } from '../sheets.jsx'
import BodyMap from '../components/BodyMap.jsx'
import { Thumb } from '../components/Media.jsx'
import { Button } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

export default function TrainByMuscle() {
  const S = useStore(s => s.S)
  const nav = useNavigate()
  const [muscles, setMuscles] = useState([])
  const [review, setReview] = useState(false)
  const [picks, setPicks] = useState([])
  const [query, setQuery] = useState('')
  const [equipment, setEquipment] = useState('')
  const [shown, setShown] = useState(30)
  const options = useMemo(() => muscleWorkoutOptions(S, muscles), [S, muscles])
  const available = new Set(options.map(o => o.ex.id))
  // A sync or a profile change can remove an exercise while this page is open.
  const selected = picks.filter(id => available.has(id))
  const selectedSet = new Set(selected)
  const profile = activeProfile(S)
  const toggleMuscle = m => setMuscles(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])
  const toggleExercise = id => setPicks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const equipmentOptions = equipmentOf(options.map(o => o.ex))
  const eq = equipmentOptions.includes(equipment) ? equipment : ''
  const results = searchExercises(options.map(o => o.ex).filter(e => !selectedSet.has(e.id) && (!eq || e.eq === eq)), query)
  const primaryIds = new Set(options.filter(o => o.primary).map(o => o.ex.id))
  const byId = new Map(options.map(o => [o.ex.id, o.ex]))

  if (S.active) return <Navigate to="/workout" replace />

  const exerciseRow = (ex, picked) => <div className="item" key={ex.id}>
    <Thumb ex={ex} />
    <button className="muscle-pick grow" aria-pressed={picked} onClick={() => toggleExercise(ex.id)}>
      <span className={`tt ${exerciseNameClass(ex)}`}>{exerciseNameFor(ex)}</span>
      <span className="ss">{t(primaryIds.has(ex.id) ? 'Primary target' : 'Also trains')} · {t(ex.eq)}</span>
    </button>
    <button className="iconbtn" aria-label={t('Exercise details: {0}', exerciseNameFor(ex))} onClick={() => exerciseDetailSheet(ex)}><Icon name="info" /></button>
    <button className="iconbtn" aria-label={picked ? t('Remove {0} from workout', exerciseNameFor(ex)) : t('Add {0} to workout', exerciseNameFor(ex))}
      onClick={() => toggleExercise(ex.id)}><Icon name={picked ? 'checkCircle' : 'plus'} /></button>
  </div>

  return <div className="narrow muscle-workout">
    <div className="hdr">
      <div><h1>{t('Train by muscle')}</h1><div className="sub">{review ? t('Review your workout') : t('Choose the muscles you want to train.')}</div></div>
      <button className="iconbtn" aria-label={t('Back')} onClick={() => review ? setReview(false) : nav('/workout')}><Icon name="chevronLeft" /></button>
    </div>
    {profile && <p className="small muted">{t('Showing what you have in "{0}"', profile.name)}</p>}
    {!review ? <>
      <div className="card">
        <BodyMap body={S.body} selected={muscles} onMuscle={toggleMuscle} className="tappable" />
        <p className="small muted">{t('Tap the map or choose below. You can select more than one muscle.')}</p>
        <div className="chips muscle-focus-chips">
          {MUSCLES.map(m => <button key={m} className={'chip' + (muscles.includes(m) ? ' on' : '')}
            aria-pressed={muscles.includes(m)} onClick={() => toggleMuscle(m)}>{t(MUSCLE_NAME[m])}</button>)}
        </div>
      </div>
      <Button variant="primary" disabled={!muscles.length} onClick={() => {
        setPicks(suggestMuscleWorkout(options, muscles)); setReview(true); setQuery(''); setEquipment(''); setShown(30)
      }}>{t('Choose exercises')}</Button>
    </> : <>
      <div className="card">
        <div className="row between"><div className="small">{muscles.map(m => t(MUSCLE_NAME[m])).join(' · ')}</div>
          <Button size="sm" variant="ghost" onClick={() => setReview(false)}>{t('Change muscles')}</Button></div>
        <p className="small muted">{t('A starting selection, based on your favourites and history. Add or remove exercises before starting.')}</p>
      </div>
      <div className="muscle-start-bar">
        <Button variant="primary" icon="play" disabled={!selected.length}
          onClick={() => startFlow([], { exerciseIds: selected, name: muscles.map(m => t(MUSCLE_NAME[m])).join(' + ') })}>
          {t('Start workout')} · {exCount(selected.length)}
        </Button>
      </div>
      <h4 className="sec">{t('Selected exercises')}</h4>
      <div className="list">{selected.map(id => exerciseRow(byId.get(id), true))}</div>
      {!selected.length && <p className="small muted" role="status">{t('Choose at least one exercise to start.')}</p>}
      <h4 className="sec">{t('More exercises')}</h4>
      <div className="search" style={{ marginBottom: 12 }}>
        <input className="input" aria-label={t('Search exercises')} placeholder={t('Search…')} value={query}
          onChange={e => { setQuery(e.target.value); setShown(30) }} />
      </div>
      <div className="chips" style={{ marginBottom: 12 }}>
        <button className={'chip nocap' + (!eq ? ' on' : '')} aria-pressed={!eq} onClick={() => { setEquipment(''); setShown(30) }}>{t('Any equipment')}</button>
        {equipmentOptions.map(e => <button key={e} className={'chip' + (eq === e ? ' on' : '')} aria-pressed={eq === e}
          onClick={() => { setEquipment(e); setShown(30) }}>{t(e)}</button>)}
      </div>
      <div className="list">{results.slice(0, shown).map(ex => exerciseRow(ex, false))}</div>
      {!results.length && <p className="empty" role="status">{options.length ? t('No match') : t('No exercises match these muscles and your equipment. Try other muscles or change your equipment profile in Settings.')}</p>}
      {results.length > shown && <Button onClick={() => setShown(n => n + 30)}>{t('Show more')}</Button>}
    </>}
  </div>
}
