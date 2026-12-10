import React, { useEffect, useState } from 'react';
import { Container, Typography, Paper, Snackbar, Alert } from '@mui/material';
import { useParams } from 'react-router-dom';
import BranchForm from '../../components/branches/BranchForm';
import { branchService } from '../../services/branchService';

const EditBranch = () => {
  const { id } = useParams();
  const [branch, setBranch] = useState(null);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchBranch = async () => {
      try {
        const data = await branchService.getBranchById(id);
        setBranch(data);
      } catch (err) {
        setError('Failed to fetch branch.');
        console.error(err);
      }
    };

    fetchBranch();
  }, [id]);

  const handleSubmit = async (data) => {
    try {
      await branchService.updateBranch(id, data);
      setSnackbar({ open: true, message: 'Branch updated successfully', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update branch', severity: 'error' });
      console.error('Error updating branch:', error);
    }
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!branch) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Edit Branch
      </Typography>
      <Paper sx={{ p: 3 }}>
        <BranchForm onSubmit={handleSubmit} initialData={branch} />
      </Paper>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default EditBranch; 