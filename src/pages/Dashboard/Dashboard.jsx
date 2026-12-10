import { useEffect, useState } from 'react'
import { Container, Grid, Paper, Typography, Box, CircularProgress } from '@mui/material'
import {
  MenuBook as BookIcon,
  Person as StudentIcon,
  LocalLibrary as BorrowedIcon,
} from '@mui/icons-material'
import { bookService } from '../../services/bookService'
import { studentService } from '../../services/studentService'
import { issueBookService } from '../../services/issueBookService'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'

// StatCard component for displaying stats
const StatCard = ({ title, value, icon: Icon, color }) => {
  return (
    <Grid item xs={12} sm={6} md={4}>
      <Paper
        sx={{
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          height: 140,
          borderTop: `4px solid ${color}`,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography component="h2" variant="h6" color="primary" gutterBottom>
            {title}
          </Typography>
          <Icon sx={{ color }} />
        </Box>
        <Typography component="p" variant="h4">
          {value}
        </Typography>
      </Paper>
    </Grid>
  )
}

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    libraryBooks: 0,
    seminarBooks: 0,
    totalStudents: 0,
    borrowedBooks: 0,
  })
  const [seminarData, setSeminarData] = useState([]) // For chart
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      // Fetch all books from both collections
      const books = await bookService.getAllBooks()
      const seminarBooks = await bookService.getAllBooks("seminar_books")
      const students = await studentService.getStudents()
      const issuedBooks = await issueBookService.getIssuedBooks()

      // Seminar books by subject category
      const seminarByCategory = {}
      seminarBooks.forEach(book => {
        const category = book.subjectCategory || 'Unknown'
        seminarByCategory[category] = (seminarByCategory[category] || 0) + 1
      })
      const seminarChartData = Object.entries(seminarByCategory).map(([category, count]) => ({
        category,
        count,
      }))

      setStats({
        totalBooks: books.length + seminarBooks.length,
        libraryBooks: books.length,
        seminarBooks: seminarBooks.length,
        totalStudents: students.length,
        borrowedBooks: issuedBooks.filter(book => book.status === 'Issued').length
      })
      setSeminarData(seminarChartData)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            <StatCard
              title="Total Books"
              value={stats.totalBooks}
              icon={BookIcon}
              color="#2196f3"
            />
            <StatCard
              title="Library Books"
              value={stats.libraryBooks}
              icon={BookIcon}
              color="#ff9800"
            />
            <StatCard
              title="Seminar Books"
              value={stats.seminarBooks}
              icon={BookIcon}
              color="#9c27b0"
            />
            <StatCard
              title="Total Students"
              value={stats.totalStudents}
              icon={StudentIcon}
              color="#4caf50"
            />
            <StatCard
              title="Borrowed Books"
              value={stats.borrowedBooks}
              icon={BorrowedIcon}
              color="#f44336"
            />
          </Grid>
          <Paper sx={{ mt: 4, p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Seminar Books by Subject Category
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={seminarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#1976d2" name="Seminar Books" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </>
      )}
    </Container>
  )
}

export default Dashboard