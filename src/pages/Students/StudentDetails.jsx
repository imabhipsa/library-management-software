import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Container,
  Paper,
  Typography,
  Chip,
  Tabs,
  Tab,
  Box,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Button,
  Grid,
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Stack
} from '@mui/material'
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  School as SchoolIcon,
  LibraryBooks as BooksIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  AssignmentReturn as ReturnIcon,
  Class as ClassIcon,
  AccountBalance as BranchIcon
} from '@mui/icons-material'
import { format, isAfter } from 'date-fns'
import { studentService } from '../../services/studentService'
import { issueBookService } from '../../services/issueBookService'
import useSnackbarStore from '../../store/useSnackbarStore'
import { useNavigate } from 'react-router-dom'

// Add color constants for branch and year
const BRANCH_COLORS = {
  'Computer Science': '#3f51b5',
  'Information Technology': '#2196f3',
  'Mechanical': '#009688',
  'Civil': '#ff5722',
  
  'Electrical': '#673ab7',
  'Electronics': '#e91e63',
  default: '#1976d2'
};

const YEAR_COLORS = {
  '1': '#2e7d32',
  '2': '#1976d2',
  '3': '#7b1fa2',
  '4': '#c62828',
  default: '#0288d1'
};

const TabPanel = ({ children, value, index, ...other }) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    {...other}
  >
    {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
  </div>
)

const StudentDetails = () => {
  const { id } = useParams()
  const [student, setStudent] = useState(null)
  const [issuedBooks, setIssuedBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tabValue, setTabValue] = useState(0)
  const { showSnackbar } = useSnackbarStore()
  const navigate = useNavigate()
  const [isStatusUpdating, setIsStatusUpdating] = useState(false)

  useEffect(() => {
    fetchStudentData()
  }, [id])

  const fetchStudentData = async () => {
    try {
      setLoading(true)
      const [studentData, issuedBooksData] = await Promise.all([
        studentService.getStudentById(id),
        issueBookService.getIssuedBooksByStudent(id)
      ])

      if (!studentData) {
        setError('Student not found')
        return
      }

      setStudent(studentData)
      setIssuedBooks(issuedBooksData)
    } catch (err) {
      setError('Failed to fetch student details')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReturnBook = async (issueId) => {
    try {
      setLoading(true)
      const result = await issueBookService.returnBook(issueId)
      
      if (result.fineAmount > 0) {
        showSnackbar(
          `Book returned with fine: $${result.fineAmount}. Please check fines section.`,
          'warning'
        )
      } else {
        showSnackbar('Book returned successfully', 'success')
      }
      
      await fetchStudentData() // Refresh data
    } catch (error) {
      showSnackbar('Failed to return book', 'error')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async () => {
    try {
      const newStatus = !student.isActive;
      
      // Show confirmation only when deactivating
      if (student.isActive) {
        const confirmDeactivate = window.confirm(
          `Are you sure you want to mark ${student.fullName} as inactive? This will prevent them from borrowing books.`
        );
        if (!confirmDeactivate) return;
      }

      setIsStatusUpdating(true);
      

      // Update state immediately for better UX
      setStudent(currentStudent => ({
        ...currentStudent,
        isActive: newStatus
      }));

      // Update in database
      await studentService.updateStudentStatus(id, newStatus);
      
      showSnackbar(
        `Student ${newStatus ? 'activated' : 'deactivated'} successfully`,
        'success'
      );

    } catch (error) {
      // Revert the state if API call fails
      setStudent(currentStudent => ({
        ...currentStudent,
        isActive: !newStatus
      }));
      console.error('Error updating student status:', error);
      showSnackbar('Failed to update student status', 'error');
    } finally {
      setIsStatusUpdating(false);
    }
  };

  const getStatusChip = (dueDate, status) => {
    const isOverdue = isAfter(new Date(), new Date(dueDate))
    
    if (status === 'Returned') {
      return (
        <Chip 
          label="Returned" 
          color="success" 
          size="small" 
          icon={<CheckIcon />}
        />
      )
    }
    
    return isOverdue ? (
      <Chip 
        label="Overdue" 
        color="error" 
        size="small" 
        icon={<WarningIcon />}
      />
    ) : (
      <Chip 
        label="Issued" 
        color="primary" 
        size="small" 
        icon={<BooksIcon />}
      />
    )
  }

  const getBranchColor = (branch) => BRANCH_COLORS[branch] || BRANCH_COLORS.default;
  const getYearColor = (year) => YEAR_COLORS[year] || YEAR_COLORS.default;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Student Profile Card */}
      <Paper 
        elevation={3}
        sx={{ 
          p: 3,
          mb: 3,
          borderRadius: 2,
          background: 'linear-gradient(to right bottom, #ffffff, #fafafa)'
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid item>
            <Avatar 
              sx={{ 
                width: 100, 
                height: 100,
                bgcolor: 'primary.main',
                fontSize: '2rem'
              }}
            >
              {student?.fullName?.charAt(0)}
            </Avatar>
          </Grid>
          <Grid item xs={12} sm>
            <Typography variant="h4" gutterBottom>
              {student?.fullName}
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography>ID: {student?.userId}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography>{student?.email}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PhoneIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography>
                    {student?.mobile || student?.mobileNumber || student?.phoneNumber || 'N/A'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <BranchIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Chip 
                    label={student?.branch || 'N/A'} 
                    size="small"
                    sx={{ 
                      fontWeight: 500,
                      background: `linear-gradient(45deg, ${getBranchColor(student?.branch)} 30%, ${getBranchColor(student?.branch)}99 90%)`,
                      color: 'white',
                    }}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <ClassIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Chip 
                    label={student?.year ? `Year ${student?.year}` : 'N/A'}
                    size="small"
                    sx={{ 
                      fontWeight: 500,
                      background: `linear-gradient(45deg, ${getYearColor(student?.year)} 30%, ${getYearColor(student?.year)}99 90%)`,
                      color: 'white',
                    }}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Chip
                    label={student?.isActive ? 'Active' : 'Inactive'}
                    color={student?.isActive ? 'success' : 'default'}
                    variant={student?.isActive ? 'filled' : 'outlined'}
                    size="small"
                    onClick={!isStatusUpdating ? handleStatusChange : undefined}
                    disabled={isStatusUpdating}
                    sx={{ 
                      minWidth: 75,
                      cursor: isStatusUpdating ? 'wait' : 'pointer',
                      opacity: isStatusUpdating ? 0.7 : 1,
                      ...(student?.isActive ? {
                        backgroundColor: 'success.main',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'success.dark',
                        }
                      } : {
                        borderColor: 'text.disabled',
                        color: 'text.secondary',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        }
                      })
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs Section */}
      <Paper 
        elevation={3}
        sx={{ 
          borderRadius: 2,
          background: 'linear-gradient(to right bottom, #ffffff, #fafafa)'
        }}
      >
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Issued Books" icon={<BooksIcon />} iconPosition="start" />
          <Tab label="History" icon={<CheckIcon />} iconPosition="start" />
        </Tabs>

        {/* Issued Books Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={2}>
            {issuedBooks
              .filter(book => book.status !== 'Returned')
              .map((issue) => (
                <Grid item xs={12} md={6} key={issue.id}>
                  <Card elevation={2}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Typography 
                          variant="h6" 
                          sx={{ cursor: 'pointer', color: 'primary.main' }}
                          onClick={() => navigate(`/books/details/${issue.bookId}`)}
                        >
                          {issue.bookName}
                        </Typography>
                        {getStatusChip(issue.dueDate, issue.status)}
                      </Box>
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                        Issue Date: {format(new Date(issue.issueDate), 'dd/MM/yyyy')}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Due Date: {format(new Date(issue.dueDate), 'dd/MM/yyyy')}
                      </Typography>
                      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          startIcon={<ReturnIcon />}
                          variant="contained"
                          color="primary"
                          onClick={() => handleReturnBook(issue.id)}
                          size="small"
                        >
                          Return Book
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
          </Grid>
        </TabPanel>

  
        
        {/* History Tab */}
        <TabPanel value={tabValue} index={1}>
          <List>
            {issuedBooks
              .filter(book => book.status === 'Returned')
              .map((issue) => (
                <ListItem
                  key={issue.id}
                  secondaryAction={
                    <Typography variant="caption" color="textSecondary">
                      Returned on: {format(new Date(issue.returnDate), 'dd/MM/yyyy')}
                    </Typography>
                  }
                >
                  <ListItemText
                    primary={issue.bookName}
                    secondary={`Issued: ${format(new Date(issue.issueDate), 'dd/MM/yyyy')} - Due: ${format(new Date(issue.dueDate), 'dd/MM/yyyy')}`}
                  />
                </ListItem>
              ))}
          </List>
        </TabPanel>
      </Paper>
    </Container>
  )
}

export default StudentDetails 
