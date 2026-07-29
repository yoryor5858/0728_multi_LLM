import { useEffect, useState } from 'react'
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { getFirebaseAuth, isFirebaseConfigured } from '../lib/firebase'

export function useFirebaseAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(!isFirebaseConfigured())
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setReady(true)
      return
    }

    const auth = getFirebaseAuth()
    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next)
      setReady(true)
    })
    return () => unsub()
  }, [])

  async function signInWithGoogle() {
    if (!isFirebaseConfigured()) {
      setError('Firebase 설정이 없습니다. .env의 VITE_FIREBASE_* 값을 확인하세요.')
      return
    }
    setError(null)
    try {
      const auth = getFirebaseAuth()
      const provider = new GoogleAuthProvider()
      await signInWithPopup(auth, provider)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google 로그인에 실패했습니다'
      setError(message)
    }
  }

  async function logOut() {
    setError(null)
    if (!isFirebaseConfigured()) return
    await signOut(getFirebaseAuth())
  }

  return {
    user,
    ready,
    error,
    configured: isFirebaseConfigured(),
    signInWithGoogle,
    logOut,
  }
}
