import { describe, expect, it, vi } from 'vitest'
import { listenForShortcuts, shortcutRoute } from './shortcuts.js'

describe('launcher shortcuts', () => {
  it('accepts only the three navigation destinations', () => {
    for (const route of ['workout', 'train', 'checkin']) expect(shortcutRoute(`opengym://${route}`)).toBe(`/${route}`)
    for (const url of ['https://train', 'opengym://constructor', 'opengym://__proto__', 'opengym://settings', 'opengym://train/other', 'opengym://train?start=1', 'opengym://train#other', 'opengym://user@train', null, 'garbage']) {
      expect(shortcutRoute(url)).toBeNull()
    }
  })
  it('handles cold and warm launches and removes its listener', async () => {
    let event
    const remove = vi.fn()
    const App = { addListener: vi.fn(async (_, fn) => { event = fn; return { remove } }), getLaunchUrl: vi.fn(async () => ({ url: 'opengym://workout' })) }
    const navigate = vi.fn()
    const stop = await listenForShortcuts(App, navigate)
    expect(navigate).toHaveBeenLastCalledWith('/workout')
    event({ url: 'opengym://train' })
    expect(navigate).toHaveBeenLastCalledWith('/train')
    stop()
    expect(remove).toHaveBeenCalledOnce()
  })
  it('does not replace a newer intent with a stale launch URL', async () => {
    let event, launch
    const App = { addListener: async (_, fn) => { event = fn; return { remove: vi.fn() } }, getLaunchUrl: () => new Promise(resolve => { launch = resolve }) }
    const navigate = vi.fn()
    const pending = listenForShortcuts(App, navigate)
    await Promise.resolve()
    event({ url: 'opengym://checkin' })
    launch({ url: 'opengym://workout' })
    await pending
    expect(navigate.mock.calls).toEqual([['/checkin']])
  })
})
