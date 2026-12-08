// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { beginWorkout, startFlow } from './sheets.jsx'
import { DEF, useStore } from './store/useStore.js'
import { useUI } from './store/useUI.js'

const state = () => useStore.getState().S
beforeEach(() => {
  localStorage.clear()
  useUI.setState({ sheets: [] })
  useStore.setState({ S: { ...structuredClone(DEF), weighIn: false, active: null,
    routines: [{ id: 'r', name: 'Plan', ex: [{ id: '0043' }] }], week: { 1: ['r'] },
    workouts: [{ d: '2026-01-01', entries: [{ id: '0025', target: { sets: 2, reps: 8, weight: 40 },
      sets: [{ w: 40, r: 8, done: true }, { w: 40, r: 7, done: true }] }] }],
  }, user: null })
})
describe('starting the reviewed muscle workout', () => {
  it('keeps the weekly plan intact and seeds an unchecked freestyle session from history', () => {
    const before = structuredClone(state())
    startFlow([], { exerciseIds: ['0025', '0025', 'deleted'], name: 'Chest' })
    expect(state().active).toMatchObject({ name: 'Chest', routineIds: [], cur: 0 })
    expect(state().active.entries).toHaveLength(1)
    expect(state().active.entries[0].sets.map(s => [s.w, s.r, s.done])).toEqual([[40, 8, false], [40, 7, false]])
    expect(state().routines).toEqual(before.routines)
    expect(state().week).toEqual(before.week)
    expect(state().workouts).toEqual(before.workouts)
  })
  it('does not overwrite an existing session, including after a delayed weigh-in', () => {
    beginWorkout([], null, { exerciseIds: ['0025'], name: 'First' })
    const active = structuredClone(state().active)
    startFlow([], { exerciseIds: ['0043'], name: 'Second' })
    beginWorkout([], 80, { exerciseIds: ['0043'], name: 'Delayed' })
    expect(state().active).toEqual(active)
  })
  it('rechecks equipment when committing and does not start an empty session', () => {
    useStore.setState({ S: { ...state(), equipFilterOn: true, activeEquipId: 'home',
      equipProfiles: [{ id: 'home', equipment: [], accV: 1 }] } })
    beginWorkout([], null, { exerciseIds: ['0025'], name: 'Chest' })
    expect(state().active).toBeNull()
  })
  it('honours the weigh-in setting without prematurely starting', () => {
    useStore.setState({ S: { ...state(), weighIn: true } })
    startFlow([], { exerciseIds: ['0025'], name: 'Chest' })
    expect(state().active).toBeNull()
    expect(useUI.getState().sheets).toHaveLength(1)
  })
})
