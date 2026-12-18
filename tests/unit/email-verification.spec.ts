import { beforeEach, describe, expect, it, vi } from 'vitest'
import authService from '@/services/auth.service'

const { auth, reload, getIdToken, sendEmailVerification, signIn, getDoc, createUser, setDoc, signOut } = vi.hoisted(() => ({
  auth: { currentUser: null as { uid: string; email: string; displayName: string; emailVerified: boolean } | null, authStateReady: vi.fn() },
  reload: vi.fn(),
  getIdToken: vi.fn(),
  sendEmailVerification: vi.fn(),
  signIn: vi.fn(),
  getDoc: vi.fn(),
  createUser: vi.fn(),
  setDoc: vi.fn(),
  signOut: vi.fn()
}))
vi.mock('@/services/firebase', () => ({ auth, db: {} }))
vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: createUser,
  signInWithEmailAndPassword: signIn,
  sendPasswordResetEmail: vi.fn(),
  signOut,
  updateProfile: vi.fn(),
  sendEmailVerification,
  reload,
  getIdToken
}))
vi.mock('firebase/firestore', () => ({ doc: vi.fn(), setDoc, getDoc, collection: vi.fn(), getDocs: vi.fn() }))

beforeEach(() => {
  vi.resetAllMocks()
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key)
  })
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  auth.currentUser = { uid: 'user', email: 'user@example.test', displayName: 'Test', emailVerified: false }
  auth.authStateReady.mockResolvedValue(undefined)
})

describe('email verification', () => {
  it('creates a pending profile and a session for the verification step', async () => {
    createUser.mockResolvedValueOnce({ user: auth.currentUser })
    await authService.register({ name: 'Test', email: 'user@example.test', password: 'password' })
    expect(setDoc.mock.calls[0][1]).toMatchObject({ setupCompletat: false, rol: 'usuari' })
    expect(await authService.isTokenValid()).toBe(true)
  })

  it('explains that the email already has an account when registering with another password', async () => {
    createUser.mockRejectedValueOnce({ code: 'auth/email-already-in-use' })
    signIn.mockRejectedValueOnce({ code: 'auth/invalid-credential' })
    await expect(authService.register({ name: 'Test', email: 'user@example.test', password: 'other' }))
      .rejects.toThrow('Ja existeix un compte amb aquest correu electrònic')
  })

  it('does not leave an existing account signed in after a duplicate registration', async () => {
    createUser.mockRejectedValueOnce({ code: 'auth/email-already-in-use' })
    signIn.mockResolvedValueOnce({ user: auth.currentUser })
    getDoc.mockResolvedValueOnce({ exists: () => true })
    await expect(authService.register({ name: 'Test', email: 'user@example.test', password: 'password' }))
      .rejects.toThrow('Ja existeix un compte amb aquest correu electrònic')
    expect(signOut).toHaveBeenCalled()
  })

  it('routes an existing unverified user to verification without reading family data', async () => {
    signIn.mockResolvedValue({ user: auth.currentUser })
    const result = await authService.login({ email: 'user@example.test', password: 'password' })
    expect(result.nextRoute).toBe('/verify-email')
    expect(getDoc).not.toHaveBeenCalled()
  })

  it('refreshes the verified claim only after Firebase confirms verification', async () => {
    expect(await authService.refreshEmailVerification()).toBe(false)
    expect(getIdToken).not.toHaveBeenCalled()
    reload.mockImplementationOnce(() => { if (auth.currentUser) auth.currentUser.emailVerified = true })
    expect(await authService.refreshEmailVerification()).toBe(true)
    expect(getIdToken).toHaveBeenCalledWith(auth.currentUser, true)
  })

  it('does not claim verification or send emails offline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    await expect(authService.refreshEmailVerification()).rejects.toThrow('Cal connexió')
    await expect(authService.sendVerificationEmail()).rejects.toThrow('Cal connexió')
    expect(reload).not.toHaveBeenCalled()
    expect(sendEmailVerification).not.toHaveBeenCalled()
  })

  it('requires a Firebase identity even with a locally stored session marker', async () => {
    localStorage.setItem('token', 'marker')
    localStorage.setItem('tokenExpiry', String(Date.now() + 60000))
    auth.currentUser = null
    expect(await authService.isTokenValid()).toBe(false)
    auth.authStateReady.mockRejectedValueOnce(new Error('unavailable'))
    expect(await authService.isTokenValid()).toBe(false)
  })

  it('does not create a success-shaped session when a verified profile cannot be loaded', async () => {
    if (auth.currentUser) auth.currentUser.emailVerified = true
    signIn.mockResolvedValueOnce({ user: auth.currentUser })
    getDoc.mockRejectedValueOnce(new Error('unavailable'))
    await expect(authService.login({ email: 'user@example.test', password: 'password' })).rejects.toThrow('No s\'ha pogut carregar el perfil')
    expect(signOut).toHaveBeenCalled()
  })
})
