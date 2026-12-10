import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, CircularProgress } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { issueBookService } from '../../services/issueBookService';

const COLORS = ['#FF6B6B', '#4CAF50', '#2196F3', '#FF9800', '#9C27B0'];

export default function FineAnalytics() {
  const [loading, setLoading] = useState(true);
  const [fineStats, setFineStats] = useState({
    totalFines: 0,
    pendingFines: 0,
    collectedFines: 0,
    monthlyFines: [],
    statusDistribution: [],
    amountRangeDistribution: [],
    dailyCollection: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const issuedBooks = await issueBookService.getIssuedBooks();
        
        // Filter books with fines
        const booksWithFines = issuedBooks.filter(book => {
          const dueDate = new Date(book.dueDate);
          const returnDate = book.returnDate ? new Date(book.returnDate) : new Date();
          return returnDate > dueDate;
        });

        // Calculate fines for each book
        const finesData = booksWithFines.map(book => {
          const dueDate = new Date(book.dueDate);
          const returnDate = book.returnDate ? new Date(book.returnDate) : new Date();
          const daysLate = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
          const amount = daysLate * (book.finePerDay || 1);
          return {
            ...book,
            amount,
            status: book.returnDate ? 'Collected' : 'Pending'
          };
        });

        // Calculate monthly fines
        const monthlyData = finesData.reduce((acc, fine) => {
          const month = new Date(fine.dueDate).toLocaleString('default', { month: 'long' });
          acc[month] = (acc[month] || 0) + fine.amount;
          return acc;
        }, {});

        // Calculate status distribution
        const statusData = finesData.reduce((acc, fine) => {
          acc[fine.status] = (acc[fine.status] || 0) + 1;
          return acc;
        }, {});

        // Calculate amount range distribution
        const amountRanges = {
          '₹0-50': 0,
          '₹51-100': 0,
          '₹101-200': 0,
          '₹201-500': 0,
          '₹500+': 0
        };

        finesData.forEach(fine => {
          if (fine.amount <= 50) amountRanges['₹0-50']++;
          else if (fine.amount <= 100) amountRanges['₹51-100']++;
          else if (fine.amount <= 200) amountRanges['₹101-200']++;
          else if (fine.amount <= 500) amountRanges['₹201-500']++;
          else amountRanges['₹500+']++;
        });

        // Calculate daily collection for the last 30 days
        const last30Days = [...Array(30)].map((_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - i);
          return date.toISOString().split('T')[0];
        }).reverse();

        const dailyCollection = last30Days.map(date => ({
          date,
          amount: finesData
            .filter(fine => fine.status === 'Collected' && fine.returnDate?.startsWith(date))
            .reduce((sum, fine) => sum + fine.amount, 0)
        }));

        setFineStats({
          totalFines: finesData.reduce((sum, fine) => sum + fine.amount, 0),
          pendingFines: finesData
            .filter(fine => fine.status === 'Pending')
            .reduce((sum, fine) => sum + fine.amount, 0),
          collectedFines: finesData
            .filter(fine => fine.status === 'Collected')
            .reduce((sum, fine) => sum + fine.amount, 0),
          monthlyFines: Object.entries(monthlyData).map(([month, amount]) => ({
            month,
            amount
          })),
          statusDistribution: Object.entries(statusData).map(([name, value]) => ({
            name,
            value
          })),
          amountRangeDistribution: Object.entries(amountRanges).map(([range, count]) => ({
            range,
            count
          })),
          dailyCollection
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
        background: 'linear-gradient(45deg, #FF9800 30%, #FF5722 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
      }}>
        Fine Analytics
      </Typography>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #FF9800 30%, #FF5722 90%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Total Fines</Typography>
              <Typography variant="h3">₹{fineStats.totalFines}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #f44336 30%, #d32f2f 90%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Pending Fines</Typography>
              <Typography variant="h3">₹{fineStats.pendingFines}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #4CAF50 30%, #388E3C 90%)', color: 'white' }}>
            <CardContent>
              <Typography variant="h6">Collected Fines</Typography>
              <Typography variant="h3">₹{fineStats.collectedFines}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Monthly Fine Collection</Typography>
              <BarChart width={500} height={300} data={fineStats.monthlyFines}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="amount" fill="#FF9800" name="Fine Amount (₹)" />
              </BarChart>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Fine Status Distribution</Typography>
              <PieChart width={500} height={300}>
                <Pie
                  data={fineStats.statusDistribution}
                  cx={250}
                  cy={150}
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {fineStats.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Fine Amount Distribution</Typography>
              <BarChart width={500} height={300} data={fineStats.amountRangeDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#9C27B0" name="Number of Fines" />
              </BarChart>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Daily Fine Collection (Last 30 Days)</Typography>
              <AreaChart width={500} height={300} data={fineStats.dailyCollection}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="amount" fill="#2196F3" stroke="#2196F3" name="Collection Amount (₹)" />
              </AreaChart>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
} 