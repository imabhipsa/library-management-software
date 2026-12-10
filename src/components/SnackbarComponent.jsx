import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import useSnackbarStore from '../store/useSnackbarStore';

const SnackbarComponent = () => {
  const { snackbar, closeSnackbar } = useSnackbarStore((state) => ({
    snackbar: state.snackbar,
    closeSnackbar: state.closeSnackbar,
  }));

  return (
    <Snackbar
      open={snackbar.open}
      autoHideDuration={6000}
      onClose={closeSnackbar}
    >
      <Alert onClose={closeSnackbar} severity={snackbar.severity}>
        {snackbar.message}
      </Alert>
    </Snackbar>
  );
};

export default SnackbarComponent; 