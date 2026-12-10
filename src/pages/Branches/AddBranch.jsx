import React from 'react';
import { Container, Typography, Paper } from '@mui/material';
import BranchForm from '../../components/branches/BranchForm';
import { branchService } from '../../services/branchService';
import useSnackbarStore from '../../store/useSnackbarStore';

const AddBranch = () => {
  const showSnackbar = useSnackbarStore();

  const handleSubmit = async (data) => {
    try {
      await branchService.addBranch(data);
      showSnackbar('Branch added successfully!', 'success');
    } catch (error) {
      console.error('Error adding branch:', error);
      showSnackbar('Error adding branch!', 'error');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Add New Branch
      </Typography>
      <Paper sx={{ p: 3 }}>
        <BranchForm onSubmit={handleSubmit} />
      </Paper> 
    </Container>
  );
};

export default AddBranch; 