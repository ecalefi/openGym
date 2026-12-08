// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DEF, useStore } from '../store/useStore.js'
import { startFlow } from '../sheets.jsx'
import TrainByMuscle from './TrainByMuscle.jsx'

vi.mock('../sheets.jsx', () => ({ startFlow: vi.fn(), exerciseDetailSheet: vi.fn() }))
// The real BodyMap's keyboard and multi-selection behavior is covered in BodyMap.test.jsx.
vi.mock('../components/BodyMap.jsx', () => ({ default: () => null }))
let host, root
globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeEach(() => {
  startFlow.mockClear()
  useStore.setState({ S: { ...structuredClone(DEF), active: null, workouts: [] } })
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  act(() => root.render(<MemoryRouter><TrainByMuscle /></MemoryRouter>))
})
afterEach(() => { act(() => root.unmount()); host.remove() })
const button = text => [...host.querySelectorAll('button')].find(b => b.textContent === text)
const click = el => act(() => el.click())
const start = () => host.querySelector('.muscle-start-bar button')

it('requires a focus, allows multiple muscles and starts only the reviewed selection', () => {
  expect(button('Choose exercises').disabled).toBe(true)
  click(button('Chest')); click(button('Triceps'))
  expect(button('Chest').getAttribute('aria-pressed')).toBe('true')
  expect(button('Triceps').getAttribute('aria-pressed')).toBe('true')
  click(button('Choose exercises'))
  expect(startFlow).not.toHaveBeenCalled()
  const initial = [...host.querySelectorAll('.muscle-pick[aria-pressed="true"]')]
  expect(initial).toHaveLength(2)
  click(initial[0])
  expect(host.querySelectorAll('.muscle-pick[aria-pressed="true"]')).toHaveLength(1)
  click(start())
  expect(startFlow).toHaveBeenCalledWith([], { exerciseIds: expect.any(Array), name: 'Chest + Triceps' })
  expect(startFlow.mock.calls[0][1].exerciseIds).toHaveLength(1)
})

it('keeps picks while filtering and disables start after the last selection is removed', () => {
  click(button('Chest')); click(button('Choose exercises'))
  const before = host.querySelector('.muscle-pick[aria-pressed="true"]').textContent
  const input = host.querySelector('input')
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'unmatched query 123xyz')
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(host.querySelector('.muscle-pick[aria-pressed="true"]').textContent).toBe(before)
  expect(host.textContent).toContain('No match')
  click(host.querySelector('.muscle-pick[aria-pressed="true"]'))
  expect(start().disabled).toBe(true)
})
