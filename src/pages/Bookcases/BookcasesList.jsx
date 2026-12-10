import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material'
import {
  Alert,
  Button,
  Container,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { bookcaseService } from '../../services/bookcaseService'

const BookcasesList = () => {
  const [bookcases, setBookcases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedBookcaseId, setSelectedBookcaseId] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchBookcases = async () => {
      try {
        const data = await bookcaseService.getBookcases()
        setBookcases(data)
      } catch (err) {
        setError('Failed to fetch bookcases.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchBookcases()
  }, [])

  const handleDelete = async () => {
    if (selectedBookcaseId) {
      try {
        await bookcaseService.deleteBookcase(selectedBookcaseId)
        setBookcases(bookcases.filter(bookcase => bookcase.id !== selectedBookcaseId)) // Update state to remove deleted bookcase
        setOpenDialog(false) // Close the dialog
      } catch (err) {
        setError('Failed to delete bookcase.')
        console.error(err)
      }
    }
  }

  const handleOpenDialog = (id) => {
    setSelectedBookcaseId(id)
    setOpenDialog(true)
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setSelectedBookcaseId(null)
  }

  if (loading) {
    return <Typography>Loading...</Typography>
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Bookcases
      </Typography>
      <Button
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}
        onClick={() => navigate('/bookcases/add')}
      >
        Add Bookcase
      </Button>
      <Paper sx={{ mt: 2 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Sections</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookcases.map((bookcase) => (
                <TableRow key={bookcase.id}>
                  <TableCell>{bookcase.name}</TableCell>
                  <TableCell>
                    {Array.isArray(bookcase.sections) && bookcase.sections.length > 0 ? (
                      bookcase.sections.map((section, index) => (
                        <div key={index}>
                          {section.name} - {section.available ? 'Available' : 'Not Available'}
                        </div>
                      ))
                    ) : (
                      <div>No sections available</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => navigate(`/bookcases/edit/${bookcase.id}`)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleOpenDialog(bookcase.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Confirmation Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this bookcase? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="secondary">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default BookcasesList 