// Neteja manual de comptes sense correu verificat que mai han completat el registre.
// Per defecte només mostra què esborraria. Cal `--apply` per eliminar-los de debò.
//
// Ús:
//   gcloud auth application-default login
//   node scripts/cleanup-unverified-users.mjs [--days=7] [--apply]
//
// No s'imprimeixen correus ni noms. No guardis cap clau de compte de servei al repositori.
import { createRequire } from 'node:module'

const require = createRequire(new URL('../functions/package.json', import.meta.url))
const admin = require('firebase-admin')

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const daysArg = args.find(arg => arg.startsWith('--days='))
const days = daysArg ? Number(daysArg.split('=')[1]) : 7
if (!Number.isFinite(days) || days < 1) {
  console.error('--days ha de ser un nombre d\'almenys 1.')
  process.exit(1)
}

const projectId = process.env.GOOGLE_CLOUD_PROJECT || 'kangurapp-b452e'
admin.initializeApp({ projectId, credential: admin.credential.applicationDefault() })

const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
const auth = admin.auth()
const db = admin.firestore()

async function hasFamilyData(userRef) {
  const collections = await userRef.listCollections()
  for (const collection of collections) {
    const snapshot = await collection.limit(1).get()
    if (!snapshot.empty) return true
  }
  return false
}

async function skipReason(user) {
  if (user.emailVerified) return 'verified'
  if (user.disabled) return 'disabled'
  if (new Date(user.metadata.creationTime).getTime() > cutoff) return 'recent'
  if (user.customClaims && Object.keys(user.customClaims).length > 0) return 'has_claims'

  const userRef = db.doc(`users/${user.uid}`)
  const profile = await userRef.get()
  if (profile.exists) {
    const data = profile.data() || {}
    if (data.setupCompletat === true) return 'registration_completed'
    if ((data.rol || 'usuari') !== 'usuari') return 'privileged_role'
    if (await hasFamilyData(userRef)) return 'has_family_data'
  }
  return null
}

const stats = { scanned: 0, candidates: 0, deleted: 0, failed: 0 }
const skipped = {}
let pageToken

do {
  const page = await auth.listUsers(1000, pageToken)
  for (const user of page.users) {
    stats.scanned += 1
    const reason = await skipReason(user)
    if (reason) {
      skipped[reason] = (skipped[reason] || 0) + 1
      continue
    }

    stats.candidates += 1
    console.log(`${apply ? 'ELIMINA' : 'ELIMINARIA'} uid=${user.uid} creat=${user.metadata.creationTime}`)
    if (!apply) continue

    try {
      await db.doc(`users/${user.uid}`).delete()
      await auth.deleteUser(user.uid)
      stats.deleted += 1
    } catch (error) {
      stats.failed += 1
      console.error(`Error amb uid=${user.uid}: ${error.code || error.message}`)
    }
  }
  pageToken = page.pageToken
} while (pageToken)

console.log(JSON.stringify({ project: projectId, mode: apply ? 'apply' : 'dry-run', days, ...stats, skipped }, null, 2))
if (!apply && stats.candidates > 0) console.log('Cap compte eliminat. Revisa la llista i torna-ho a executar amb --apply.')
