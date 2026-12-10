import { getMetadata } from '../utils';
import { database } from '../config/firebase'
import { ref, push, set, get, remove, update } from 'firebase/database'
import { createMetadata, updateMetadata } from '../utils/metadata'

const BOOKCASES_REF = 'bookcases'

export const bookcaseService = {
  async addBookcase(bookcaseData) {
    const metadata = getMetadata();
    const newBookcaseRef = push(ref(database, BOOKCASES_REF))
    await set(newBookcaseRef, {
      ...bookcaseData,
      ...metadata,
      ...createMetadata({
        action: 'create',
        type: 'bookcase'
      })
    })
    return newBookcaseRef.key


  },

  async getBookcases() {
    const snapshot = await get(ref(database, BOOKCASES_REF))
    if (!snapshot.exists()) return []
    
    const bookcases = []
    snapshot.forEach((child) => {
      bookcases.push({ id: child.key, ...child.val() })
    })
    return bookcases
  },

  async deleteBookcase(id) {
    await remove(ref(database, `${BOOKCASES_REF}/${id}`))
  },

  async updateBookcase(id, data) {
    await update(ref(database, `${BOOKCASES_REF}/${id}`), {
      ...data,
      ...updateMetadata({
        action: 'update',
        type: 'bookcase'
      })
    })
  },

  async getBookcaseById(id) {
    const snapshot = await get(ref(database, `${BOOKCASES_REF}/${id}`))
    if (!snapshot.exists()) return null
    return { id: snapshot.key, ...snapshot.val() }
  },
} 

