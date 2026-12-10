import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, CircularProgress } from '@mui/material';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer 
} from 'recharts';
import { bookService } from '../../services/bookService';
import { issueBookService } from '../../services/issueBookService';
// Import icons
import {
  MenuBook as BookIcon,
  Book as AvailableIcon,
  BookmarkAdded as IssuedIcon,
  Category as CategoryIcon,
  Language as LanguageIcon,
  DateRange as YearIcon
} from '@mui/icons-material';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function BookAnalytics() {
  const [loading, setLoading] = useState(true);
  const [bookStats, setBookStats] = useState({
    totalBooks: 0,
    issuedBooks: 0,
    availableBooks: 0,
    publisherDistribution: [],
    monthlyIssues: [],
    yearWiseDistribution: [],
    categoryDistribution: [],
    languageDistribution: [],
    stockTrends: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [booksResponse, issuedBooks] = await Promise.all([
          bookService.getBooks(1, 1000), // Fetch with larger limit
          issueBookService.getIssuedBooks()
        ]);

        const books = booksResponse.books;

        // Calculate publisher distribution
        const publisherCounts = books.reduce((acc, book) => {
          acc[book.publisher] = (acc[book.publisher] || 0) + (book.stockQuantity || 1);
          return acc;
        }, {});

        // Calculate year-wise distribution
        const yearCounts = books.reduce((acc, book) => {
          const year = book.year || 'Unknown';
          acc[year] = (acc[year] || 0) + (book.stockQuantity || 1);
          return acc;
        }, {});

        // Calculate category distribution
        const categoryCounts = books.reduce((acc, book) => {
          const category = book.category || 'Uncategorized';
          acc[category] = (acc[category] || 0) + (book.stockQuantity || 1);
          return acc;
        }, {});

        // Calculate language distribution
        const languageCounts = books.reduce((acc, book) => {
          const language = book.language || 'Unknown';
          acc[language] = (acc[language] || 0) + (book.stockQuantity || 1);
          return acc;
        }, {});

        // Calculate monthly issues
        const monthlyData = issuedBooks.reduce((acc, issue) => {
          const month = new Date(issue.createdAt).toLocaleString('default', { month: 'long' });
          acc[month] = (acc[month] || 0) + 1;
          return acc;
        }, {});

        // Calculate total stock and availability
        const totalStock = books.reduce((sum, book) => sum + (book.stockQuantity || 1), 0);
        const issuedCount = issuedBooks.length;

        setBookStats({
          totalBooks: totalStock,
          issuedBooks: issuedCount,
          availableBooks: totalStock - issuedCount,
          publisherDistribution: Object.entries(publisherCounts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value),
          yearWiseDistribution: Object.entries(yearCounts)
            .map(([year, count]) => ({ year, count }))
            .sort((a, b) => a.year - b.year),
          categoryDistribution: Object.entries(categoryCounts)
            .map(([name, value]) => ({ name, value })),
          languageDistribution: Object.entries(languageCounts)
            .map(([name, value]) => ({ name, value })),
          monthlyIssues: Object.entries(monthlyData)
            .map(([month, count]) => ({ month, count }))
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
        background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        gap: 1
      }}>
        <BookIcon /> Book Analytics
      </Typography>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', color: 'white' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <BookIcon sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h6">Total Books</Typography>
                <Typography variant="h3">{bookStats.totalBooks}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #4CAF50 30%, #8BC34A 90%)', color: 'white' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AvailableIcon sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h6">Available Books</Typography>
                <Typography variant="h3">{bookStats.availableBooks}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ background: 'linear-gradient(45deg, #FF9800 30%, #FFC107 90%)', color: 'white' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IssuedIcon sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h6">Issued Books</Typography>
                <Typography variant="h3">{bookStats.issuedBooks}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <YearIcon /> Monthly Book Issues
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={bookStats.monthlyIssues}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" name="Issues" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CategoryIcon /> Category Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={bookStats.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {bookStats.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LanguageIcon /> Publisher Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart 
                  data={bookStats.publisherDistribution}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 250, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={200}
                    tick={{ fontSize: 12, width: 200, wordWrap: 'break-word' }}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar 
                    dataKey="value" 
                    fill="#8884d8" 
                    name="Number of Books"
                    background={{ fill: '#eee' }}
                  >
                    {bookStats.publisherDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <YearIcon /> Year-wise Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={bookStats.yearWiseDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#8884d8" 
                    name="Books Published"
                    strokeWidth={2}
                    dot={{ fill: '#8884d8', r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
} 