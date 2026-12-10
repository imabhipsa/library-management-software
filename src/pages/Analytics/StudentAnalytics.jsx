import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, CircularProgress } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { studentService } from '../../services/studentService';
import { issueBookService } from '../../services/issueBookService';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function StudentAnalytics() {
  const [loading, setLoading] = useState(true);
  const [studentStats, setStudentStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    studentsWithBooks: 0,
    branchDistribution: [],
    monthlyRegistrations: [],
    bookBorrowingTrends: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [students, issuedBooks] = await Promise.all([
          studentService.getStudents(),
          issueBookService.getIssuedBooks()
        ]);

        // Calculate branch distribution
        const branchCounts = students.reduce((acc, student) => {
          acc[student.branch] = (acc[student.branch] || 0) + 1;
          return acc;
        }, {});

        const branchData = Object.entries(branchCounts).map(([name, value]) => ({
          name: name || 'Unspecified',
          value
        }));

        // Calculate monthly registrations
        const monthlyData = students.reduce((acc, student) => {
          const month = new Date(student.createdAt).toLocaleString('default', { month: 'long' });
          acc[month] = (acc[month] || 0) + 1;
          return acc;
        }, {});

        // Calculate students with books
        const studentsWithBooksSet = new Set(issuedBooks.map(issue => issue.studentId));

        // Calculate borrowing trends (books per student)
        const borrowingCounts = issuedBooks.reduce((acc, issue) => {
          acc[issue.studentId] = (acc[issue.studentId] || 0) + 1;
          return acc;
        }, {});

        const borrowingTrends = Object.entries(borrowingCounts).map(([_, count]) => ({
          books: count,
          students: 1
        })).reduce((acc, curr) => {
          const existing = acc.find(item => item.books === curr.books);
          if (existing) {
            existing.students += curr.students;
          } else {
            acc.push(curr);
          }
          return acc;
        }, []).sort((a, b) => a.books - b.books);

        setStudentStats({
          totalStudents: students.length,
          activeStudents: students.filter(student => student.isActive).length,
          studentsWithBooks: studentsWithBooksSet.size,
          branchDistribution: branchData,
          monthlyRegistrations: Object.entries(monthlyData).map(([month, count]) => ({
            month,
            count
          })),
          bookBorrowingTrends: borrowingTrends
        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom sx={{ 
        background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
      }}>
        Student Analytics
      </Typography>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Total Students</Typography>
              <Typography variant="h3">{studentStats.totalStudents}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #4CAF50 30%, #8BC34A 90%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Active Students</Typography>
              <Typography variant="h3">{studentStats.activeStudents}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Students with Books</Typography>
              <Typography variant="h3">{studentStats.studentsWithBooks}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Monthly Student Registrations</Typography>
              <BarChart width={500} height={300} data={studentStats.monthlyRegistrations}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#FF6B6B" />
              </BarChart>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Branch Distribution</Typography>
              <PieChart width={500} height={300}>
                <Pie
                  data={studentStats.branchDistribution}
                  cx={250}
                  cy={150}
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {studentStats.branchDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Book Borrowing Trends</Typography>
              <LineChart width={1000} height={300} data={studentStats.bookBorrowingTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="books" label={{ value: 'Number of Books', position: 'bottom' }} />
                <YAxis label={{ value: 'Number of Students', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="students" stroke="#8884d8" />
              </LineChart>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
} 