// Static hosting with real, initially empty local data. Separate from the seeded demo and
// from the Capacitor build: no native plugins, accounts, server calls or simulated coach.
export const STANDALONE = import.meta.env.VITE_STANDALONE === '1'
export const standaloneConfig = () => ({
  allow_guest: true,
  default_lang: import.meta.env.VITE_DEFAULT_LANG || 'pt-BR',
})
