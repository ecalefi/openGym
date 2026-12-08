// @vitest-environment happy-dom
import { beforeEach, expect, it, vi } from 'vitest'

vi.mock('../lib/standalone.js', () => ({ STANDALONE: true, standaloneConfig: () => ({ allow_guest: true, default_lang: 'pt-BR' }) }))

beforeEach(() => { localStorage.clear(); vi.resetModules() })

it('boots without accounts, seed data or backend requests and keeps local edits across reloads', async () => {
  const request = vi.spyOn(globalThis, 'fetch')
  const { useStore } = await import('./useStore.js')
  await useStore.getState().boot()
  let st = useStore.getState()
  expect(st.ready).toBe(true)
  expect(st.isGuest()).toBe(true)
  expect(st.user).toBeNull()
  expect(st.S.workouts).toEqual([])
  expect(st.S.routines).toEqual([])
  expect(st.config.default_lang).toBe('pt-BR')
  st.update(s => { s.bodyweight.push({ d: '2026-12-08', w: 80, t: 1796727600000 }) })
  await st.refreshConfig()
  expect(request).not.toHaveBeenCalled()

  // A stale account from a previous hosting mode cannot turn on synchronization.
  localStorage.setItem('gym_user', JSON.stringify({ id: 'old', name: 'Old account' }))
  vi.resetModules()
  const { useStore: reloaded } = await import('./useStore.js')
  await reloaded.getState().boot()
  expect(reloaded.getState().user).toBeNull()
  expect(reloaded.getState().S.bodyweight.at(-1).w).toBe(80)
  expect(request).not.toHaveBeenCalled()
  request.mockRestore()
})
