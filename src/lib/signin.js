import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'

// Only the dashboard loads this. These values name the project; they aren't secrets. The server
// decides which account may see anything.
const auth = getAuth(
  initializeApp({
    apiKey: 'AIzaSyC4OC7J4xdPbOM8Fxn2Z_i3yCQWbvSLH8Q',
    authDomain: 'sync-music-9f1f3.firebaseapp.com',
    projectId: 'sync-music-9f1f3',
    appId: '1:451724794746:web:abb0c4f7e4cd9447d894c3',
  }),
)
const google = new GoogleAuthProvider()
google.setCustomParameters({ prompt: 'select_account' })

export const watch = (f) => onAuthStateChanged(auth, f)
export const signIn = () => signInWithPopup(auth, google)
export const leave = () => signOut(auth)
