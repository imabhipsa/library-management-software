import { 
  auth,
  database 
} from '../config/firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { ref, set, get, update } from 'firebase/database'
import { createMetadata, updateMetadata } from '../utils/metadata'
import { getMetadata } from '../utils'

export const authService = {
  async login(email, password) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const userRef = ref(database, `users/${userCredential.user.uid}`)
    
    // Update last login information
    await update(userRef, {
      lastLogin: createMetadata({
        email,
        action: 'login'
      })
    })

    const userSnapshot = await get(userRef)
    return { uid: userCredential.user.uid, ...userSnapshot.val() }
  },

  async register(userData) {
    const metadata = getMetadata();
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password)  
    const userRef = ref(database, `users/${userCredential.user.uid}`);
    
    await set(userRef, {
      ...userData,
      ...metadata,
      ...createMetadata({
        role: userData.role,
        isActive: true,
        action: 'register'
      })
    });

    return userData;
  },

  async logout() {
    const user = auth.currentUser
    if (user) {
      // Log logout action
      await update(ref(database, `users/${user.uid}`), {
        lastLogout: createMetadata({
          action: 'logout'
        })
      })
    }
    await signOut(auth)
  },

  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userSnapshot = await get(ref(database, `users/${user.uid}`))
        callback({ uid: user.uid, ...userSnapshot.val() })
      } else {
        callback(null)
      }
    })
  },

  getCurrentUser() {
    return auth.currentUser
  },

  isAuthenticated() {
    return !!auth.currentUser
  },
} 