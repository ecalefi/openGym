// Only navigation is accepted from the native launcher; a link never starts or changes data.
export function shortcutRoute(url) {
  try {
    const u = new URL(url)
    if (u.protocol !== 'opengym:' || u.username || u.password || u.port || u.search || u.hash || (u.pathname && u.pathname !== '/')) return null
    return ['workout', 'train', 'checkin'].includes(u.hostname) ? `/${u.hostname}` : null
  } catch { return null }
}

export async function listenForShortcuts(App, navigate) {
  let received = false
  const open = ({ url } = {}) => {
    const route = shortcutRoute(url)
    if (route) navigate(route)
  }
  const listener = await App.addListener('appUrlOpen', event => { received = true; open(event) })
  try {
    const launch = await App.getLaunchUrl()
    // A newer intent wins over the activity's original launch URL.
    if (!received) open(launch)
  } catch { /* Warm launches still work if the bridge cannot provide a launch URL. */ }
  return () => listener.remove()
}
