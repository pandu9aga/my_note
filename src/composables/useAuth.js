import { ref } from 'vue'
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { auth } from '../firebase/config'

const user = ref(null)
const authLoading = ref(true)
const authError = ref('')

const allowedUid = import.meta.env.VITE_ALLOWED_UID?.trim()

let initialized = false

function initAuthListener() {
  if (initialized) return
  initialized = true

  onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser && allowedUid && firebaseUser.uid !== allowedUid) {
      await signOut(auth)
      user.value = null
      authError.value = `Unauthorized account (${firebaseUser.email || firebaseUser.uid}). Access is restricted.`
    } else {
      user.value = firebaseUser
    }
    authLoading.value = false
  })
}

export function useAuth() {
  initAuthListener()

  async function loginWithGoogle() {
    authError.value = ''
    try {
      const provider = new GoogleAuthProvider()
      await signInWithPopup(auth, provider)
    } catch (err) {
      authError.value = err?.message || 'Failed to sign in with Google.'
    }
  }

  async function loginWithEmail(email, password) {
    authError.value = ''
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      authError.value = err?.message || 'Failed to sign in with email.'
    }
  }

  async function registerWithEmail(email, password) {
    authError.value = ''
    try {
      await createUserWithEmailAndPassword(auth, email, password)
    } catch (err) {
      authError.value = err?.message || 'Failed to create account.'
    }
  }

  async function logout() {
    authError.value = ''
    try {
      await signOut(auth)
    } catch (err) {
      authError.value = err?.message || 'Failed to sign out.'
    }
  }

  return {
    user,
    authLoading,
    authError,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logout,
  }
}
