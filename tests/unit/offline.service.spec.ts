import { describe, it, expect, beforeEach, vi } from 'vitest'
import { addPending, getPendingCount, processQueue } from '@/services/offline.service'

const { auth, addDoc } = vi.hoisted(() => ({
  auth: { currentUser: { uid: 'user-1', emailVerified: false } },
  addDoc: vi.fn()
}))
vi.mock('@/services/firebase', () => ({ auth, db: {} }))
vi.mock('firebase/firestore', () => ({ collection: vi.fn(), addDoc }))

describe('offline.service', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value)
    })
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    auth.currentUser.emailVerified = false
    addDoc.mockReset().mockResolvedValue({ id: 'saved' })
  })

  it('adds pending item and increments count', () => {
    addPending('testcol', { foo: 'bar' }, 'user-1')
    const count = getPendingCount()
    expect(count).toBe(1)
  })

  it('keeps pending data until the user is verified, then synchronizes it', async () => {
    addPending('cronometres', { temps: 60 }, 'user-1')
    await processQueue()
    expect(addDoc).not.toHaveBeenCalled()
    expect(getPendingCount()).toBe(1)
    auth.currentUser.emailVerified = true
    await processQueue()
    expect(addDoc).toHaveBeenCalledOnce()
    expect(getPendingCount()).toBe(0)
  })
})
