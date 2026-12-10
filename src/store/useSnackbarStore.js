import {create} from 'zustand';
import { persist } from 'zustand/middleware';

const useSnackbarStore = create(persist((set) => ({
  snackbar: {
    open: false,
    message: '',
    severity: 'success',
  },
  showSnackbar: (message, severity = 'success') => {
    set({ snackbar: { open: true, message, severity } });
  },
  closeSnackbar: () => {
    set((state) => ({ snackbar: { ...state.snackbar, open: false } }));
  },
}), {
  name: 'snackbar-storage', // Name of the storage
}));

export default useSnackbarStore; 