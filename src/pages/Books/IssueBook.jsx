import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Autocomplete,
  CircularProgress,
  Alert,
  Box,
  MenuItem,
  Chip,
} from '@mui/material'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { bookService } from '../../services/bookService'
import { studentService } from '../../services/studentService'
import { issueBookService } from '../../services/issueBookService'
import useSnackbarStore from '../../store/useSnackbarStore'
import { useNavigate } from 'react-router-dom'
import { addDays, format, parse } from 'date-fns'

const BRANCHES = [
  'Science +2',
  'Science-UG',
  'Science-PG',
  'Commerce +2',
  'Commerce-UG',
  'Commerce-PG',
  'Arts +2',
  'Arts-UG',
  'Arts-PG',
  'BBA',
  'BCA'
];

const YEARS = [
  { value: '1', label: 'First Year' },
  { value: '2', label: 'Second Year' },
  { value: '3', label: 'Third Year' },
  { value: '4', label: 'Fourth Year' }
];

const IssueBook = () => {
  const [selectedBook, setSelectedBook] = useState(null)
  const [issueDate, setIssueDate] = useState(new Date())
  const [returnDate, setReturnDate] = useState(addDays(new Date(), 14))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { showSnackbar } = useSnackbarStore()
  const navigate = useNavigate()
  const [studentDetails, setStudentDetails] = useState({
    name: '',
    rollNo: '',
    contactNo: '',
    branch: '',
    year: ''
  });
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [page, setPage] = useState(1);

  const handleStudentDetailsChange = (field, value) => {
    setStudentDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Update the book search function to use pagination
  const fetchAndFilterBooks = async (query, pageNum = 1) => {
    try {
      setLoadingBooks(true);
      const { books: fetchedBooks, hasMore } = await bookService.getBooks(
        pageNum,
        50,  // pageSize
        null, // lastKey not needed for search
        query
      );
      
      // Filter out books with zero stock
      const availableBooks = fetchedBooks.filter(book => book.stockQuantity > 0);
      
      // If it's the first page, replace the list
      // If loading more, append to the existing list
      setFilteredBooks(prevBooks => 
        pageNum === 1 ? availableBooks : [...prevBooks, ...availableBooks]
      );
      
      return hasMore;
    } catch (err) {
      console.error('Error fetching books:', err);
      showSnackbar('Failed to fetch books', 'error');
      return false;
    } finally {
      setLoadingBooks(false);
    }
  };

  // Debounced search effect
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (bookSearchQuery) {
        setPage(1); // Reset page when search query changes
        fetchAndFilterBooks(bookSearchQuery, 1);
      } else {
        setFilteredBooks([]); // Clear results if no search query
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [bookSearchQuery]);

  // Function to load more results
  const loadMoreBooks = () => {
    if (!loadingBooks && bookSearchQuery) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchAndFilterBooks(bookSearchQuery, nextPage);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault()
    
    if (!selectedBook) {
      showSnackbar('Please select a book', 'error')
      return
    }

    if (!studentDetails.name || !studentDetails.rollNo) {
      showSnackbar('Please fill in student name and roll number', 'error')
      return
    }

    try {
      setLoading(true)

      // Check if book is still available (double-check)
      const currentBook = await bookService.getBookById(selectedBook.id)
      if (!currentBook || currentBook.stockQuantity < 1) {
        showSnackbar('Book is no longer available', 'error')
        return
      }

      // Format the issue data with manual student details
      const issueData = {
        bookId: selectedBook.id,
        bookName: selectedBook.name || selectedBook.bookName || 'Unknown Book',
        author: selectedBook.authors ? 
          (Array.isArray(selectedBook.authors) ? selectedBook.authors[0] : selectedBook.authors) : 
          (selectedBook.author || 'Unknown Author'),
        studentName: studentDetails.name,
        studentRollNo: studentDetails.rollNo,
        studentContactNo: studentDetails.contactNo,
        studentBranch: studentDetails.branch,
        studentYear: studentDetails.year,
        issueDate: issueDate.toISOString(),
        dueDate: returnDate.toISOString(),
        status: 'Issued',
        // Add additional book details
        isbn: selectedBook.isbn || '',
        accessionNumber: selectedBook.accessionNumber || '',
        location: selectedBook.location || '',
        // Add metadata
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        billedDate: format(new Date(), 'dd-MM-yyyy'),
      }

      await issueBookService.issueBook(issueData)
      
      // Update book stock
      await bookService.updateBook(selectedBook.id, {
        ...selectedBook,
        stockQuantity: (selectedBook.stockQuantity || 1) - 1,
        updatedAt: new Date().toISOString()
      })

      showSnackbar('Book issued successfully!', 'success')
      
      // Reset form
      setSelectedBook(null)
      setStudentDetails({
        name: '',
        rollNo: '',
        contactNo: '',
        branch: '',
        year: ''
      })
      setIssueDate(new Date())
      setReturnDate(addDays(new Date(), 14))
      
    } catch (error) {
      console.error('Error issuing book:', error)
      showSnackbar(error.message || 'Failed to issue book', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography 
        variant="h4" 
        gutterBottom
        sx={{
          color: 'primary.main',
          fontWeight: 'medium',
          borderBottom: '2px solid',
          borderColor: 'primary.light',
          pb: 1,
        }}
      >
        Issue Book
      </Typography>
      <Paper 
        sx={{ 
          p: 3,
          background: 'linear-gradient(to right bottom, #ffffff, #fafafa)',
          borderRadius: 2,
        }}
      >
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Autocomplete
                options={filteredBooks}
                getOptionLabel={(option) => {
                  if (!option) return '';
                  const accessionNo = option.accessionNumber || 'No Accession Number';
                  const bookName = option.name || option.bookName || 'Unknown Book';
                  const author = option.authors ? 
                    (Array.isArray(option.authors) ? option.authors[0] : option.authors) : 
                    (option.author || 'Unknown Author');
                  return `${accessionNo} - ${bookName} by ${author}`;
                }}
                value={selectedBook}
                onChange={(event, newValue) => setSelectedBook(newValue)}
                loading={loadingBooks}
                onInputChange={(event, newInputValue) => {
                  setBookSearchQuery(newInputValue);
                }}
                ListboxProps={{
                  onScroll: (event) => {
                    const listboxNode = event.currentTarget;
                    if (
                      listboxNode.scrollTop + listboxNode.clientHeight 
                      >= listboxNode.scrollHeight - 50 // Load more when near bottom
                    ) {
                      loadMoreBooks();
                    }
                  },
                }}
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    label="Search Book by Name, Author, or Accession Number" 
                    required 
                    error={!selectedBook}
                    helperText={!selectedBook ? "Please select a book" : ""}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {loadingBooks ? <CircularProgress color="inherit" size={20} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                renderOption={(props, option) => (
                  <li {...props}>
                    <Box sx={{ width: '100%' }}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        mb: 0.5
                      }}>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontWeight: 'medium',
                            color: 'primary.main'
                          }}
                        >
                          {option.name}
                        </Typography>
                        <Chip
                          label={`Stock: ${option.stockQuantity}`}
                          color={option.stockQuantity > 0 ? "success" : "error"}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Box>
                      <Box sx={{ 
                        display: 'flex', 
                        gap: 2,
                        flexWrap: 'wrap'
                      }}>
                        <Typography 
                          variant="caption" 
                          sx={{
                            bgcolor: 'primary.light',
                            color: 'white',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem'
                          }}
                        >
                          {option.accessionNumber || 'No Accession Number'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          by {Array.isArray(option.authors) ? option.authors.join(', ') : option.author || 'Unknown Author'}
                        </Typography>
                        {option.location && (
                          <Typography variant="caption" color="text.secondary">
                            Location: {option.location}
                          </Typography>
                        )}
                        {option.isbn && (
                          <Typography variant="caption" color="text.secondary">
                            ISBN: {option.isbn}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </li>
                )}
                filterOptions={(options, { inputValue }) => options}
                noOptionsText={
                  loadingBooks 
                    ? "Loading..." 
                    : bookSearchQuery 
                      ? "No books found" 
                      : "Start typing to search books"
                }
              />
            </Grid>


            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Student Name"
                value={studentDetails.name}
                onChange={(e) => handleStudentDetailsChange('name', e.target.value)}
                helperText="Enter student's full name"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Roll Number"
                value={studentDetails.rollNo}
                onChange={(e) => handleStudentDetailsChange('rollNo', e.target.value)}
                helperText="Enter student's roll number"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Contact Number"
                value={studentDetails.contactNo}
                onChange={(e) => handleStudentDetailsChange('contactNo', e.target.value)}
                helperText="Enter student's contact number"
                inputProps={{
                  pattern: "[0-9]*",
                  maxLength: 10
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Branch"
                value={studentDetails.branch}
                onChange={(e) => handleStudentDetailsChange('branch', e.target.value)}
                helperText="Select student's branch"
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                {BRANCHES.map((branch) => (
                  <MenuItem key={branch} value={branch}>
                    {branch}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Year"
                value={studentDetails.year}
                onChange={(e) => handleStudentDetailsChange('year', e.target.value)}
                helperText="Select student's year"
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                {YEARS.map((year) => (
                  <MenuItem key={year.value} value={year.value}>
                    {year.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Issue Date"
                  value={issueDate}
                  onChange={(newValue) => setIssueDate(newValue)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true
                    }
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Due Date"
                  value={returnDate}
                  onChange={(newValue) => setReturnDate(newValue)}
                  minDate={addDays(issueDate, 1)}
                  maxDate={addDays(issueDate, 30)}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true
                    }
                  }}
                />
              </Grid>
            </LocalizationProvider>
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                disabled={
                  !selectedBook || 
                  !studentDetails.name || 
                  !studentDetails.rollNo || 
                  !returnDate || 
                  loading
                }
                sx={{
                  mt: 2,
                  py: 1.5,
                  background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                  }
                }}
              >
                {loading ? <CircularProgress size={24} /> : 'Issue Book'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  )
}

export default IssueBook