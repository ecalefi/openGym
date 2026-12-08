// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { DEF, useStore } from '../store/useStore.js'
import { SettingsRoute } from './Settings.jsx'
import { searchSettings } from './settings-pages.js'

vi.mock('../lib/standalone.js', () => ({ STANDALONE: true, standaloneConfig: () => ({ allow_guest: true }) }))
globalThis.IS_REACT_ACT_ENVIRONMENT = true

it('offers local backups without account, sign-in, pairing or demo reset controls', () => {
  useStore.setState({ S: structuredClone(DEF), user: null })
  const host = document.createElement('div')
  const root = createRoot(host)
  act(() => root.render(<MemoryRouter initialEntries={['/settings/account']}>
    <Routes><Route path="/settings/:page" element={<SettingsRoute />} /></Routes>
  </MemoryRouter>))
  expect(host.textContent).toContain('your data lives only in this browser')
  expect(host.textContent).toContain('Data & backup')
  expect(host.textContent).not.toMatch(/Sign in with|Create passkey|Reset demo|Connect to my server/)
  expect(searchSettings('passkey', { standalone: true, webauthn: true, mobile: false, demo: false })).toEqual([])
  act(() => root.unmount())
})
