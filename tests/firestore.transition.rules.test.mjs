import { before, after, beforeEach, test } from 'node:test'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'

let environment

const client = uid => environment.authenticatedContext(uid, {
  email: `${uid}@example.test`,
  email_verified: false
}).firestore()

const profile = (uid, role = 'usuari') => ({
  name: 'Test',
  email: `${uid}@example.test`,
  createdAt: new Date(),
  rol: role,
  eliminado: false
})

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
    firestore: { rules: readFileSync('firestore.transition.rules', 'utf8') }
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
      setDoc(doc(db, 'users', 'user'), profile('user')),
      setDoc(doc(db, 'users', 'other'), profile('other')),
      setDoc(doc(db, 'users', 'admin'), profile('admin', 'admin')),
      setDoc(doc(db, 'users', 'manager'), profile('manager', 'gestor')),
      setDoc(doc(db, 'mail', 'existing'), mail('admin@example.test'))
    ])
  })
})

test('legacy registration and family writes continue without email verification', async () => {
  const db = client('new')
  await assertSucceeds(setDoc(doc(db, 'users', 'new'), profile('new')))
  await assertSucceeds(setDoc(doc(db, 'users', 'new', 'nadons', 'baby'), { name: 'Test' }))
  await assertSucceeds(updateDoc(doc(db, 'users', 'new'), { setupCompletat: true }))
})

test('users and managers cannot grant themselves privileged roles', async () => {
  const attacker = client('attacker')
  await assertFails(setDoc(doc(attacker, 'users', 'attacker'), profile('attacker', 'admin')))
  await assertFails(setDoc(doc(attacker, 'users', 'attacker'), { ...profile('attacker'), admin: true }))
  await assertFails(updateDoc(doc(client('user'), 'users', 'user'), { rol: 'admin' }))
  await assertFails(updateDoc(doc(client('user'), 'users', 'user'), { admin: true }))
  await assertFails(updateDoc(doc(client('user'), 'users', 'user'), { eliminado: true }))
  await assertFails(updateDoc(doc(client('manager'), 'users', 'other'), { rol: 'admin' }))
  await assertSucceeds(updateDoc(doc(client('admin'), 'users', 'other'), { rol: 'gestor' }))
})

test('mail is closed to every client, including staff', async () => {
  const anonymous = environment.unauthenticatedContext().firestore()
  await assertFails(getDoc(doc(anonymous, 'mail', 'existing')))
  await assertFails(setDoc(doc(anonymous, 'mail', 'new'), mail('admin@example.test')))
  await assertFails(setDoc(doc(client('user'), 'mail', 'new'), mail('user@example.test')))
  const manager = client('manager')
  await assertFails(getDoc(doc(manager, 'mail', 'existing')))
  await assertFails(setDoc(doc(manager, 'mail', 'own'), mail('manager@example.test')))
})
