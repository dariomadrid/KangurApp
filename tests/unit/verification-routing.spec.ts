import { beforeEach, expect, it, vi } from 'vitest'
import router from '@/router'

const { auth, isTokenValid } = vi.hoisted(() => ({
  auth: { currentUser: null as { uid: string; emailVerified: boolean } | null },
  isTokenValid: vi.fn()
}))
vi.mock('@ionic/vue-router', async () => {
  const { createRouter, createMemoryHistory } = await import('vue-router')
  return { createRouter, createWebHistory: createMemoryHistory }
})
vi.mock('@/services/auth.service', () => ({ default: { isTokenValid } }))
vi.mock('@/services/firebase', () => ({ auth, db: {} }))
vi.mock('@/views/profile/Perfil.vue', () => ({ default: {} }))

beforeEach(async () => {
  auth.currentUser = null
  isTokenValid.mockResolvedValue(false)
  await router.push('/pdf-viewer')
})

it.each(['/HomePage', '/about', '/nado', '/cangurs', '/preguntes-finals', '/login'])('redirects an existing unverified user from %s', async path => {
  auth.currentUser = { uid: 'user', emailVerified: false }
  isTokenValid.mockResolvedValue(true)
  await router.push(path)
  expect(router.currentRoute.value.path).toBe('/verify-email')
})

it('requires sign-in for verification and permits verified users to use the app', async () => {
  await router.push('/verify-email')
  expect(router.currentRoute.value.path).toBe('/initialPage')
  await router.push('/about')
  expect(router.currentRoute.value.path).toBe('/initialPage')
  auth.currentUser = { uid: 'user', emailVerified: true }
  isTokenValid.mockResolvedValue(true)
  await router.push('/HomePage')
  expect(router.currentRoute.value.path).toBe('/HomePage')
  await router.push('/about')
  expect(router.currentRoute.value.path).toBe('/about')
})
