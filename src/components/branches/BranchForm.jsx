import React from 'react';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Grid,
  Typography,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import useSnackbarStore from '../../store/useSnackbarStore';

const BranchForm = ({ onSubmit, initialData }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {},
  });

  const { showSnackbar } = useSnackbarStore();

  const handleFormSubmit = async (data) => {
    try {
      await onSubmit(data);
      showSnackbar('Branch added successfully!', 'success');
    } catch (error) {
      console.error('Error adding branch:', error);
      showSnackbar('Error adding branch!', 'error');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(handleFormSubmit)} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Branch Information
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Branch Name"
            {...register('name', { required: 'Branch name is required' })}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth error={!!errors.level}>
            <InputLabel>Level</InputLabel>
            <Select
              label="Level"
              defaultValue=""
              {...register('level', { required: 'Level is required' })}
            >
              <MenuItem value="UG">Undergraduate</MenuItem>
              <MenuItem value="PG">Postgraduate</MenuItem>
            </Select>
            {errors.level && <FormHelperText>{errors.level.message}</FormHelperText>}
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth error={!!errors.status}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              defaultValue=""
              {...register('status', { required: 'Status is required' })}
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </Select>
            {errors.status && <FormHelperText>{errors.status.message}</FormHelperText>}
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <Button type="submit" variant="contained" color="primary" fullWidth>
            Save Branch
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BranchForm; 