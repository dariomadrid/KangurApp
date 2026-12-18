import { beforeEach, describe, expect, it, vi } from 'vitest'
import { completeRegistration } from '../../functions/src/index'

const { getUser, transactionGet, transactionUpdate, warn, profile, cangurs } = vi.hoisted(() => ({
  getUser: vi.fn(),
  transactionGet: vi.fn(),
  transactionUpdate: vi.fn(),
  warn: vi.fn(),
  profile: { exists: true, data: () => ({ eliminado: false }) },
  cangurs: { docs: [] as { data: () => { name: string; eliminado?: boolean } }[] }
}))

vi.mock('../../functions/node_modules/firebase-admin', () => ({
  initializeApp: vi.fn(),
  auth: () => ({ getUser }),
  firestore: Object.assign(() => ({
    doc: () => ({ collection: () => 'cangurs' }),
    runTransaction: (handler: (transaction: { get: typeof transactionGet; update: typeof transactionUpdate }) => Promise<void>) =>
      handler({ get: transactionGet, update: transactionUpdate })
  }), { FieldValue: { serverTimestamp: () => 'server-time' } })
}))
vi.mock('../../functions/node_modules/firebase-functions', () => ({
  logger: { warn, info: vi.fn() },
  https: {
    onCall: (handler: unknown) => ({ run: handler }),
    HttpsError: class extends Error {
      constructor(public code: string, message: string) { super(message) }
    }
  },
  firestore: { document: () => ({ onUpdate: vi.fn() }) },
  pubsub: { schedule: () => ({ onRun: vi.fn() }) }
}))

const context = (verified: boolean) => ({
  auth: { uid: 'user', token: { email_verified: verified } }
} as Parameters<typeof completeRegistration.run>[1])
const survey = { pellAmbPellImmediat: 'no', tempsPellAmbPellImmediat: 0 }

beforeEach(() => {
  vi.clearAllMocks()
  getUser.mockResolvedValue({ emailVerified: true, disabled: false })
  cangurs.docs = [{ data: () => ({ name: 'Test' }) }]
  transactionGet.mockImplementation(ref => Promise.resolve(ref === 'cangurs' ? cangurs : profile))
})

describe('server registration completion', () => {
  it('rejects an unverified token before any database writes', async () => {
    await expect(completeRegistration.run(survey, context(false))).rejects.toMatchObject({ code: 'failed-precondition' })
    expect(transactionUpdate).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith('registration_completion_rejected', { reason: 'unverified_email' })
  })

  it('checks the current identity even when a token claims verification', async () => {
    getUser.mockResolvedValueOnce({ emailVerified: false, disabled: false })
    await expect(completeRegistration.run(survey, context(true))).rejects.toMatchObject({ code: 'permission-denied' })
    expect(transactionUpdate).not.toHaveBeenCalled()
  })

  it('rejects deleted or unnamed cangurs', async () => {
    cangurs.docs = [{ data: () => ({ name: 'Test', eliminado: true }) }, { data: () => ({ name: ' ' }) }]
    await expect(completeRegistration.run(survey, context(true))).rejects.toMatchObject({ code: 'failed-precondition' })
    expect(transactionUpdate).not.toHaveBeenCalled()
  })

  it('rejects invalid duration and records only a valid verified registration', async () => {
    await expect(completeRegistration.run({ pellAmbPellImmediat: 'si', tempsPellAmbPellImmediat: NaN }, context(true)))
      .rejects.toMatchObject({ code: 'invalid-argument' })
    expect(transactionUpdate).not.toHaveBeenCalled()
    await expect(completeRegistration.run(survey, context(true))).resolves.toEqual({ success: true })
    expect(transactionUpdate).toHaveBeenCalledWith(expect.anything(), {
      ...survey, setupCompletat: true, dataRegistreFinalitzat: 'server-time'
    })
  })
})
