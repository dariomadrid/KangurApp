import { beforeEach, describe, expect, it, vi } from 'vitest'
import { retryDeleteUserAuth } from '../../functions/src/index'

const { getUser, deleteUser } = vi.hoisted(() => ({
  getUser: vi.fn(),
  deleteUser: vi.fn()
}))

vi.mock('../../functions/node_modules/firebase-admin', () => ({
  initializeApp: vi.fn(),
  auth: () => ({ getUser, deleteUser })
}))
vi.mock('../../functions/node_modules/firebase-functions', () => ({
  https: {
    onCall: (handler: unknown) => ({ run: handler }),
    HttpsError: class extends Error {
      constructor(public code: string, message: string) { super(message) }
    }
  },
  firestore: { document: () => ({ onUpdate: vi.fn() }) },
  pubsub: { schedule: () => ({ onRun: vi.fn() }) }
}))

const authenticated = {
  auth: { uid: 'caller', token: {} }
} as Parameters<typeof retryDeleteUserAuth.run>[1]
const unauthenticated = {} as Parameters<typeof retryDeleteUserAuth.run>[1]

beforeEach(() => {
  vi.resetAllMocks()
  getUser.mockResolvedValue({ disabled: false, customClaims: { admin: true } })
  deleteUser.mockResolvedValue(undefined)
})

describe('retryDeleteUserAuth authorization', () => {
  it('rejects unauthenticated callers without deleting anyone', async () => {
    await expect(retryDeleteUserAuth.run({ uid: 'target' }, unauthenticated))
      .rejects.toMatchObject({ code: 'unauthenticated' })
    expect(getUser).not.toHaveBeenCalled()
    expect(deleteUser).not.toHaveBeenCalled()
  })

  it.each([
    { disabled: false, customClaims: {} },
    { disabled: false, customClaims: { admin: 'true' } },
    { disabled: true, customClaims: { admin: true } }
  ])('rejects callers without an active administrator claim', async caller => {
    getUser.mockResolvedValue(caller)
    await expect(retryDeleteUserAuth.run({ uid: 'target' }, authenticated))
      .rejects.toMatchObject({ code: 'permission-denied' })
    expect(deleteUser).not.toHaveBeenCalled()
  })

  it('uses the current server-side claim rather than a stale token claim', async () => {
    getUser.mockResolvedValue({ disabled: false, customClaims: {} })
    const staleAdmin = {
      auth: { uid: 'caller', token: { admin: true } }
    } as Parameters<typeof retryDeleteUserAuth.run>[1]
    await expect(retryDeleteUserAuth.run({ uid: 'target' }, staleAdmin))
      .rejects.toMatchObject({ code: 'permission-denied' })
    expect(deleteUser).not.toHaveBeenCalled()
  })

  it('rejects malformed targets and permits an active administrator', async () => {
    await expect(retryDeleteUserAuth.run(null, authenticated))
      .rejects.toMatchObject({ code: 'invalid-argument' })
    expect(deleteUser).not.toHaveBeenCalled()
    await expect(retryDeleteUserAuth.run({ uid: 'target' }, authenticated))
      .resolves.toMatchObject({ success: true })
    expect(getUser).toHaveBeenCalledWith('caller')
    expect(deleteUser).toHaveBeenCalledOnce()
    expect(deleteUser).toHaveBeenCalledWith('target')
  })
})
