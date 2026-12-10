import { useState } from 'react'
import { Container, Typography, Paper, Alert, Snackbar } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import BookcaseForm from '../../components/bookcases/BookcaseForm/BookcaseForm'
import { bookcaseService } from '../../services/bookcaseService'

const AddBookcase = () => {
  const navigate = useNavigate()
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  const handleSubmit = async (data) => {
    try {
      await bookcaseService.addBookcase(data) // data already includes sections
      setSnackbar({ open: true, message: 'Bookcase added successfully', severity: 'success' })
      setTimeout(() => navigate('/bookcases'), 2000)
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to add bookcase', severity: 'error' })
      console.error('Error adding bookcase:', error)
    }
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Add New Bookcase
      </Typography>
      <Paper sx={{ p: 3 }}>
        <BookcaseForm onSubmit={handleSubmit} />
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
  )
}

export default AddBookcase 