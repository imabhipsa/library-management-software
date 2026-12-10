import { createMetadata, updateMetadata } from '../utils/metadata';
import { database } from '../config/firebase';
import { ref, set, get, update, remove, push } from 'firebase/database';

const BRANCHES_REF = 'branches';

export const branchService = {
  async getBranches() {
    const snapshot = await get(ref(database, BRANCHES_REF));
    if (!snapshot.exists()) return [];
    
    const branches = [];
    snapshot.forEach((child) => {
      branches.push({ id: child.key, ...child.val() });
    });
    return branches;
  },

  async addBranch(branchData) {
    const newBranchRef = push(ref(database, BRANCHES_REF));
    await set(newBranchRef, {
      ...branchData,
      ...createMetadata({
        action: 'create',
        type: 'branch'
      }),
    });
    return newBranchRef.key;
  },

  async updateBranch(id, branchData) {
    await update(ref(database, `${BRANCHES_REF}/${id}`), {
      ...branchData,
      ...updateMetadata({
        action: 'update',
        type: 'branch'
      }),
    });
  },

  async deleteBranch(id) {
    await remove(ref(database, `${BRANCHES_REF}/${id}`));
  },

  async getBranchById(id) {
    const snapshot = await get(ref(database, `${BRANCHES_REF}/${id}`));
    if (!snapshot.exists()) return null;
    return { id: snapshot.key, ...snapshot.val() };
  },
}; 