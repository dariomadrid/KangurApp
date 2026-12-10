export type ThemePreference = 'system' | 'light' | 'dark'

const KEY = 'themePreference'
const DARK_CLASS = 'ion-palette-dark'
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

export function getThemePreference(): ThemePreference {
  const value = localStorage.getItem(KEY)
  return value === 'light' || value === 'dark' ? value : 'system'
}

export function applyTheme(preference: ThemePreference = getThemePreference()) {
  const dark = preference === 'dark' || (preference === 'system' && systemDark.matches)
  document.documentElement.classList.toggle(DARK_CLASS, dark)
}

export function setThemePreference(preference: ThemePreference) {
  localStorage.setItem(KEY, preference)
  applyTheme(preference)
}

export function initTheme() {
  applyTheme()
  systemDark.addEventListener('change', () => applyTheme())
}
