import { useEffect, useState } from 'react'
import { Container, Typography, Paper, Alert, Snackbar } from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import BookcaseForm from '../../components/bookcases/BookcaseForm/BookcaseForm'
import { bookcaseService } from '../../services/bookcaseService'

const EditBookcase = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [bookcase, setBookcase] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchBookcase = async () => {
      try {
        const data = await bookcaseService.getBookcaseById(id)
        setBookcase(data)
      } catch (err) {
        setError('Failed to fetch bookcase.')
        console.error(err)
      }
    }

    fetchBookcase()
  }, [id])

  const handleSubmit = async (data) => {
    try {
      await bookcaseService.updateBookcase(id, data) // Update the bookcase
      setSnackbar({ open: true, message: 'Bookcase updated successfully', severity: 'success' })
      setTimeout(() => navigate('/bookcases'), 2000)
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update bookcase', severity: 'error' })
      console.error('Error updating bookcase:', error)
    }
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  if (!bookcase) {
    return <Typography>Loading...</Typography>
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Edit Bookcase
      </Typography>
      <Paper sx={{ p: 3 }}>
        <BookcaseForm onSubmit={handleSubmit} initialData={bookcase} />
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

export default EditBookcase 