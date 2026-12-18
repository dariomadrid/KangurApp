import { before, after, beforeEach, test } from 'node:test'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'

let environment

const profile = (role = 'usuari') => ({
  name: 'Test',
  email: 'test@example.test',
  createdAt: new Date(),
  rol: role,
  eliminado: false,
  setupCompletat: false
})

const client = (uid, verified = true, email = `${uid}@example.test`) =>
  environment.authenticatedContext(uid, { email, email_verified: verified }).firestore()

const mail = to => ({
  to,
  message: {
    subject: 'Export',
    text: 'CSV',
    attachments: [{ filename: 'sessions.csv', content: 'test', contentType: 'text/csv; charset=utf-8' }]
  }
})

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: 'demo-kangur',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') }
  })
})

after(async () => {
  if (environment) await environment.cleanup()
})

beforeEach(async () => {
  await environment.clearFirestore()
  await environment.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    await Promise.all([
      setDoc(doc(db, 'users', 'user'), profile()),
      setDoc(doc(db, 'users', 'other'), profile()),
      setDoc(doc(db, 'users', 'admin'), profile('admin')),
      setDoc(doc(db, 'users', 'manager'), profile('gestor')),
      setDoc(doc(db, 'users', 'disabled'), { ...profile('admin'), eliminado: true }),
      setDoc(doc(db, 'users', 'other', 'nadons', 'baby'), { name: 'Test' }),
      setDoc(doc(db, 'mail', 'existing'), mail('admin@example.test'))
    ])
  })
})

test('only a minimal own profile can be created before email verification', async () => {
  const db = client('new', false)
  const newProfile = { ...profile(), email: 'new@example.test' }
  await assertSucceeds(setDoc(doc(db, 'users', 'new'), newProfile))
  await assertFails(setDoc(doc(client('new', false), 'users', 'new', 'nadons', 'baby'), { name: 'Test' }))
  await assertSucceeds(setDoc(doc(client('new'), 'users', 'new', 'nadons', 'baby'), { name: 'Test' }))
  await assertFails(setDoc(doc(client('attacker', false), 'users', 'attacker'), {
    ...newProfile, email: 'attacker@example.test', rol: 'admin'
  }))
  await assertFails(setDoc(doc(client('attacker', false), 'users', 'attacker'), {
    ...newProfile, email: 'attacker@example.test', setupCompletat: true
  }))
  await assertFails(setDoc(doc(db, 'users', 'another'), newProfile))
})

test('owners cannot change privileges, completion or deletion status', async () => {
  const db = client('user')
  const user = doc(db, 'users', 'user')
  await assertSucceeds(updateDoc(user, { name: 'New name' }))
  await assertFails(updateDoc(user, { rol: 'admin' }))
  await assertFails(updateDoc(user, { setupCompletat: true }))
  await assertFails(updateDoc(user, { eliminado: true }))
  await assertFails(updateDoc(user, { admin: true }))
})

test('only a verified owner can finish registration once with the survey and server time', async () => {
  const survey = { pellAmbPellImmediat: 'no', tempsPellAmbPellImmediat: 0 }
  const finish = (db, uid, extra = {}) => updateDoc(doc(db, 'users', uid), {
    ...survey, setupCompletat: true, dataRegistreFinalitzat: serverTimestamp(), ...extra
  })

  await assertFails(finish(client('user', false), 'user'))
  await assertFails(finish(client('user'), 'other'))
  await assertFails(finish(client('user'), 'user', { dataRegistreFinalitzat: new Date('2020-01-01') }))
  await assertFails(finish(client('user'), 'user', { rol: 'admin' }))
  await assertFails(finish(client('user'), 'user', { pellAmbPellImmediat: 'maybe' }))
  await assertFails(finish(client('user'), 'user', { pellAmbPellImmediat: 'si', tempsPellAmbPellImmediat: 0 }))
  await assertFails(finish(client('user'), 'user', { pellAmbPellImmediat: 'no', tempsPellAmbPellImmediat: 5 }))
  await assertFails(finish(client('disabled'), 'disabled'))
  await assertSucceeds(finish(client('user'), 'user'))
  await assertFails(finish(client('user'), 'user'))
  await assertSucceeds(finish(client('other'), 'other', { pellAmbPellImmediat: 'si', tempsPellAmbPellImmediat: 12 }))
})

test('family data requires a verified active owner or authorized staff', async () => {
  await assertFails(getDoc(doc(environment.unauthenticatedContext().firestore(), 'users', 'other', 'nadons', 'baby')))
  await assertFails(getDoc(doc(client('other', false), 'users', 'other', 'nadons', 'baby')))
  await assertFails(getDoc(doc(client('user'), 'users', 'other', 'nadons', 'baby')))
  await assertFails(getDoc(doc(client('disabled'), 'users', 'other', 'nadons', 'baby')))
  await assertSucceeds(getDoc(doc(client('other'), 'users', 'other', 'nadons', 'baby')))
  await assertSucceeds(getDoc(doc(client('manager'), 'users', 'other', 'nadons', 'baby')))
  await assertSucceeds(getDocs(collection(client('admin'), 'users')))
})

test('only administrators can update another user role', async () => {
  await assertFails(updateDoc(doc(client('manager'), 'users', 'other'), { rol: 'admin' }))
  await assertSucceeds(updateDoc(doc(client('admin'), 'users', 'other'), { rol: 'gestor' }))
  await assertFails(updateDoc(doc(client('admin'), 'users', 'other'), { setupCompletat: true }))
  await assertFails(updateDoc(doc(client('disabled'), 'users', 'other'), { rol: 'admin' }))
})

test('mail is closed to every client, including staff', async () => {
  const anonymous = environment.unauthenticatedContext().firestore()
  await assertFails(getDoc(doc(anonymous, 'mail', 'existing')))
  await assertFails(setDoc(doc(anonymous, 'mail', 'anonymous'), mail('admin@example.test')))
  await assertFails(setDoc(doc(client('user'), 'mail', 'user'), mail('user@example.test')))
  const admin = client('admin')
  await assertFails(getDoc(doc(admin, 'mail', 'existing')))
  await assertFails(setDoc(doc(admin, 'mail', 'valid'), mail('admin@example.test')))
})
