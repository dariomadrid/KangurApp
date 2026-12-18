// src/services/auth.service.ts
import { auth, db } from './firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  sendEmailVerification,
  reload,
  getIdToken
} from 'firebase/auth'
import { doc, setDoc, getDoc, collection, getDocs } from 'firebase/firestore'

const TOKEN_KEY = 'token'
const TOKEN_EXPIRY_KEY = 'tokenExpiry'
const TOKEN_EXPIRY_HOURS = 7 * 24 // 7 days
const EXISTING_ACCOUNT_MESSAGE = 'Ja existeix un compte amb aquest correu electrònic. Inicia sessió o utilitza «He oblidat la contrasenya».'

type RolePermissionsKey =
  | 'sessions_all_read'
  | 'sessions_all_edit'
  | 'sessions_all_delete'
  | 'sessions_own_read'
  | 'sessions_own_edit'
  | 'sessions_own_delete'

export type RolePermissions = Record<RolePermissionsKey, boolean>

const DEFAULT_ROLE_PERMISSIONS: RolePermissions = {
  sessions_all_read: false,
  sessions_all_edit: false,
  sessions_all_delete: false,
  sessions_own_read: true,
  sessions_own_edit: true,
  sessions_own_delete: true
}

const PERMISSIONS_KEY = 'permissions'

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs)

    promise.then((value) => {
      clearTimeout(timeoutId)
      resolve(value)
    }).catch((error) => {
      clearTimeout(timeoutId)
      reject(error)
    })
  })
}

function generateToken(): string {
  return `token_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

function getTokenExpiryTime(): number {
  return Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000
}

async function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(TOKEN_EXPIRY_KEY, getTokenExpiryTime().toString())
}

async function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_EXPIRY_KEY)
}

async function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

function parsePermissions(value: string | null): RolePermissions {
  if (!value) return DEFAULT_ROLE_PERMISSIONS

  try {
    const parsed = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object') return DEFAULT_ROLE_PERMISSIONS

    return {
      sessions_all_read: Boolean(parsed.sessions_all_read),
      sessions_all_edit: Boolean(parsed.sessions_all_edit),
      sessions_all_delete: Boolean(parsed.sessions_all_delete),
      sessions_own_read: Boolean(parsed.sessions_own_read),
      sessions_own_edit: Boolean(parsed.sessions_own_edit),
      sessions_own_delete: Boolean(parsed.sessions_own_delete)
    }
  } catch (error) {
    return DEFAULT_ROLE_PERMISSIONS
  }
}

export function getStoredRolePermissions(): RolePermissions {
  return parsePermissions(localStorage.getItem(PERMISSIONS_KEY))
}

export function userHasPermission(permission: RolePermissionsKey): boolean {
  return Boolean(getStoredRolePermissions()[permission])
}

function setStoredRolePermissions(role: string, permissions: RolePermissions) {
  localStorage.setItem('role', role)
  localStorage.setItem('rol', role)
  localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(permissions))
}

function clearStoredRolePermissions() {
  localStorage.removeItem(PERMISSIONS_KEY)
}

function isTokenExpired(): boolean {
  const expiryStr = localStorage.getItem(TOKEN_EXPIRY_KEY)
  if (!expiryStr) return true
  const expiry = parseInt(expiryStr, 10)
  return Date.now() > expiry
}

async function isTokenValid(): Promise<boolean> {
  const token = await getToken()
  if (!token) return false
  
  if (isTokenExpired()) {
    await removeToken()
    return false
  }

  try {
    await withTimeout(auth.authStateReady(), 5000, 'Timeout restaurant la sessió')
  } catch (error) {
    console.warn('No s\'ha pogut verificar la sessió de Firebase', error)
    return false
  }
  if (auth.currentUser) return true
  await removeToken()
  return false
}

async function sendVerificationEmail() {
  const user = auth.currentUser
  if (!user) throw new Error('Inicia sessió per verificar el correu.')
  if (!navigator.onLine) throw new Error('Cal connexió a Internet per enviar el correu de verificació.')
  await sendEmailVerification(user)
}

async function refreshEmailVerification(): Promise<boolean> {
  const user = auth.currentUser
  if (!user) throw new Error('Inicia sessió per verificar el correu.')
  if (!navigator.onLine) throw new Error('Cal connexió a Internet per comprovar la verificació.')
  await reload(user)
  if (!user.emailVerified) return false
  await getIdToken(user, true)
  return true
}

async function getVerifiedDestination(): Promise<string> {
  const user = auth.currentUser
  if (!user) throw new Error('Inicia sessió per continuar.')
  if (!user.emailVerified) return '/verify-email'
  const profile = await getDoc(doc(db, 'users', user.uid))
  if (!profile.exists()) throw new Error('No s\'ha trobat el perfil. Torna a la pantalla de registre per recuperar-lo.')
  if (profile.data().eliminado === true) throw new Error('Aquest compte està eliminat. Contacta amb l\'administració.')
  const data = profile.data()
  const role = typeof data.rol === 'string' ? data.rol : (data.admin === true ? 'admin' : 'usuari')
  await loadAndStoreRolePermissions(role)
  localStorage.setItem('admin', role === 'admin' ? 'true' : 'false')
  return profile.data().setupCompletat === false ? '/nado' : '/HomePage'
}

async function fetchRolePermissions(role: string): Promise<RolePermissions> {
  try {
    const roleDoc = await withTimeout(getDoc(doc(db, 'rols', role)), 5000, 'Timeout carregant els permisos')
    if (!roleDoc.exists()) return DEFAULT_ROLE_PERMISSIONS

    const data = roleDoc.data()
    return {
      sessions_all_read: Boolean(data.sessions_all_read),
      sessions_all_edit: Boolean(data.sessions_all_edit),
      sessions_all_delete: Boolean(data.sessions_all_delete),
      sessions_own_read: Boolean(data.sessions_own_read),
      sessions_own_edit: Boolean(data.sessions_own_edit),
      sessions_own_delete: Boolean(data.sessions_own_delete)
    }
  } catch (error) {
    console.warn('Error fetching role permissions', error)
    return DEFAULT_ROLE_PERMISSIONS
  }
}

async function loadAndStoreRolePermissions(role: string): Promise<RolePermissions> {
  const permissions = await fetchRolePermissions(role)
  setStoredRolePermissions(role, permissions)
  return permissions
}

async function register(payload: { name: string; email: string; password: string }) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, payload.email, payload.password)
    const user = userCredential.user

    await updateProfile(user, { displayName: payload.name })

    await setDoc(doc(db, 'users', user.uid), {
      name: payload.name,
      email: payload.email,
      createdAt: new Date(),
      rol: 'usuari',
      eliminado: false,
      setupCompletat: false
    })

    localStorage.setItem('name', payload.name)
    localStorage.setItem('email', payload.email)
    await saveToken(generateToken())

    return user
  } catch (error: any) {
    if (error?.code === 'auth/email-already-in-use') {
      // If account already exists in Auth, try recovering it with provided password.
      try {
        const existingCredential = await signInWithEmailAndPassword(auth, payload.email, payload.password)
        const existingUser = existingCredential.user
        const existingUserDocRef = doc(db, 'users', existingUser.uid)
        const existingUserDoc = await getDoc(existingUserDocRef)

        if (!existingUserDoc.exists()) {
          await updateProfile(existingUser, { displayName: payload.name })
          await setDoc(existingUserDocRef, {
            name: payload.name,
            email: existingUser.email || payload.email,
            createdAt: new Date(),
            rol: 'usuari',
            eliminado: false,
            setupCompletat: false
          }, { merge: true })
        } else {
          // El compte existent no s'ha de quedar amb la sessió oberta des de la pantalla de registre.
          await signOut(auth)
          throw new Error(EXISTING_ACCOUNT_MESSAGE)
        }

        localStorage.setItem('uid', existingUser.uid)
        localStorage.setItem('name', existingUser.displayName || payload.name)
        localStorage.setItem('email', existingUser.email || payload.email)
        localStorage.setItem('admin', 'false')
        await saveToken(generateToken())

        return existingUser
      } catch (recoverError: any) {
        if (['auth/wrong-password', 'auth/invalid-credential', 'auth/invalid-login-credentials'].includes(recoverError?.code)) {
          throw new Error(EXISTING_ACCOUNT_MESSAGE)
        }

        if (recoverError instanceof Error && recoverError.message) {
          throw recoverError
        }

        throw new Error('No s\'ha pogut recuperar el compte existent. Torna-ho a intentar.')
      }
    }

    throw error
  }
}

async function login(payload: { email: string; password: string }) {
  let userCredential
  try {
    userCredential = await signInWithEmailAndPassword(auth, payload.email, payload.password)
  } catch (error: any) {
    if (error?.code === 'auth/invalid-login-credentials' || error?.code === 'auth/user-not-found' || error?.code === 'auth/wrong-password') {
      throw new Error('Credencials incorrectes. Verifica el correu i la contrasenya.')
    }
    if (error?.code === 'auth/too-many-requests') {
      throw new Error('Massa intents fallits. Torna-ho a intentar més tard.')
    }
    if (error?.code === 'auth/user-disabled') {
      throw new Error('Aquest compte ha estat desactivat.')
    }
    if (error?.code === 'auth/invalid-email') {
      throw new Error('Format de correu electrònic no vàlid.')
    }
    throw new Error('Credencials incorrectes.')
  }
  const user = userCredential.user
  if (!user.emailVerified) {
    await saveToken(generateToken())
    localStorage.setItem('uid', user.uid)
    localStorage.setItem('name', user.displayName || '')
    localStorage.setItem('email', user.email || '')
    clearStoredRolePermissions()
    localStorage.setItem('admin', 'false')
    return { expires_in: TOKEN_EXPIRY_HOURS * 60 * 60, nextRoute: '/verify-email' }
  }

  const userDocRef = doc(db, 'users', user.uid)
  let userDoc = null

  try {
    userDoc = await withTimeout(getDoc(userDocRef), 5000, 'Timeout carregant el perfil de l\'usuari')
  } catch (e) {
    console.error('No s\'ha pogut carregar el perfil de l\'usuari', e)
    await signOut(auth)
    await removeToken()
    throw new Error('No s\'ha pogut carregar el perfil. Comprova la connexió i torna-ho a intentar.')
  }

  if (!userDoc.exists()) {
    await setDoc(userDocRef, {
      name: user.displayName || payload.email.split('@')[0],
      email: user.email || payload.email,
      createdAt: new Date(),
      rol: 'usuari',
      eliminado: false,
      setupCompletat: false
    })
    userDoc = await getDoc(userDocRef)
  }

  if (!userDoc.exists()) {
    await signOut(auth)
    await removeToken()
    throw new Error('No s\'ha pogut restaurar el perfil de l\'usuari. Torna-ho a intentar.')
  }

  const userData = userDoc.data()

  if (userData?.eliminado) {
    await signOut(auth)
    await removeToken()
    clearStoredRolePermissions()
    localStorage.removeItem('uid')
    localStorage.removeItem('name')
    localStorage.removeItem('rol')
    localStorage.removeItem('role')
    localStorage.removeItem('email')
    localStorage.removeItem('admin')
    localStorage.removeItem('localnadons')
    localStorage.removeItem('selectedNado')
    localStorage.removeItem('selectedNadoName')
    localStorage.removeItem('localCangurs')
    throw new Error('Aquest compte està eliminat. Contacta amb l\'administració per reactivar-lo.')
  }

  if (userData.email && userData.email !== payload.email) {
    await signOut(auth)
    await removeToken()
    throw new Error('Els correus no coincideixen. Credencials incorrectes.')
  }

  // Generate and save token with expiration
  const token = generateToken()
  await saveToken(token)

  localStorage.setItem('uid', user.uid)
  localStorage.setItem('name', user.displayName || '')
  localStorage.setItem('email', user.email || '')

  try {
    const role = (typeof userData.rol === 'string')
      ? userData.rol
      : (userData.admin === true ? 'admin' : 'usuari')

    await loadAndStoreRolePermissions(role)

    localStorage.setItem('admin', role === 'admin' ? 'true' : 'false')
  } catch (e) {
    console.warn('Error loading user data or permissions', e)
    setStoredRolePermissions('usuari', DEFAULT_ROLE_PERMISSIONS)
    localStorage.setItem('admin', 'false')
  }

  try {
    const nadonsSnap = await withTimeout(getDocs(collection(db, 'users', user.uid, 'nadons')), 5000, 'Timeout carregant els nadons')
    if (!nadonsSnap.empty) {
      const nadons = nadonsSnap.docs.map(d => ({ id: d.id, name: d.data().name }))
      try { localStorage.setItem('localnadons', JSON.stringify(nadons)) } catch (e) { }
      if (nadons.length === 1) {
        try { localStorage.setItem('selectedNado', nadons[0].id); localStorage.setItem('selectedNadoName', nadons[0].name) } catch (e) { /* ignore */ }
      }
    }
  } catch (e) {
    console.warn('No babies in local cache', e)
  }

  return {
    expires_in: TOKEN_EXPIRY_HOURS * 60 * 60,
    nextRoute: userData.setupCompletat === false ? '/nado' : '/HomePage'
  }
}

async function me() {
  const user = auth.currentUser
  if (!user) return null

  const docSnap = await getDoc(doc(db, 'users', user.uid))
  return {
    uid: user.uid,
    email: user.email,
    name: user.displayName,
    extra: docSnap.exists() ? docSnap.data() : null
  }
}

async function logout() {
  await signOut(auth)
  await removeToken()
  
  // Clear all session data
  localStorage.removeItem('uid')
  localStorage.removeItem('name')
  localStorage.removeItem('rol')
  localStorage.removeItem('role')
  localStorage.removeItem('email')
  localStorage.removeItem('admin')
  clearStoredRolePermissions()
  localStorage.removeItem('localnadons')
  localStorage.removeItem('selectedNado')
  localStorage.removeItem('selectedNadoName')
  localStorage.removeItem('localCangurs')
}

export default {
  register,
  login,
  me,
  logout,
  getToken,
  removeToken,
  saveToken,
  isTokenValid,
  isTokenExpired,
  fetchRolePermissions,
  loadAndStoreRolePermissions,
  getStoredRolePermissions,
  userHasPermission,
  sendVerificationEmail,
  refreshEmailVerification,
  getVerifiedDestination
}

