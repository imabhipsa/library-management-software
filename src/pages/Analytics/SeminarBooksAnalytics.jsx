import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  Divider,
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  ComposedChart,
  ScatterChart,
  Scatter,
} from "recharts";
import {
  MenuBook as BookIcon,
  TrendingUp as TrendingUpIcon,
  Category as CategoryIcon,
  Assessment as AssessmentIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import { bookService } from "../../services/bookService";

// Color palette for charts
const COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7300",
  "#ff0000",
  "#00ff00",
  "#0000ff",
  "#ff00ff",
  "#00ffff",
  "#ffff00",
];

const CONDITION_COLORS = {
  Excellent: "#4caf50",
  Good: "#8bc34a",
  Fair: "#ff9800",
  Poor: "#f44336",
  Unknown: "#9e9e9e",
};

export default function SeminarBooksAnalytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analyticsData, setAnalyticsData] = useState({
    totalBooks: 0,
    conditionData: [],
    categoryData: [],
    categoryConditionMatrix: [],
    monthlyTrend: [],
    publisherData: [],
    yearData: [],
    topAuthors: [],
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all seminar books
      const allBooks = await bookService.getBooksByFilters({
        refName: "seminar_books",
        limit: 10000,
      });

      if (!allBooks.length) {
        setAnalyticsData({
          totalBooks: 0,
          conditionData: [],
          categoryData: [],
          categoryConditionMatrix: [],
          monthlyTrend: [],
          publisherData: [],
          yearData: [],
          topAuthors: [],
        });
        return;
      }

      // Process data for different charts
      const processedData = processAnalyticsData(allBooks);
      setAnalyticsData(processedData);
    } catch (err) {
      console.error("Error fetching analytics data:", err);
      setError("Failed to load analytics data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const processAnalyticsData = (books) => {
    // Condition distribution
    const conditionCounts = {};
    const categoryCounts = {};
    const publisherCounts = {};
    const yearCounts = {};
    const authorCounts = {};
    const monthlyCounts = {};

    books.forEach((book) => {
      // Condition data
      const condition = book.condition || "Unknown";
      conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;

      // Category data
      const category = book.subjectCategory || "Uncategorized";
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;

      // Publisher data
      const publisher = book.publisher || "Unknown";
      publisherCounts[publisher] = (publisherCounts[publisher] || 0) + 1;

      // Year data
      const year = book.publicationYear || "Unknown";
      yearCounts[year] = (yearCounts[year] || 0) + 1;

      // Author data
      if (book.authors) {
        const authors = Array.isArray(book.authors)
          ? book.authors
          : book.authors.split(", ");

        authors.forEach((author) => {
          const cleanAuthor = author.trim();
          if (cleanAuthor) {
            authorCounts[cleanAuthor] = (authorCounts[cleanAuthor] || 0) + 1;
          }
        });
      }

      // Monthly trend data
      if (book.createdAt) {
        const date = new Date(book.createdAt);
        const monthKey = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`;
        monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
      }
    });

    // Convert to chart data formats
    const conditionData = Object.entries(conditionCounts).map(
      ([name, value]) => ({
        name,
        value,
        fill: CONDITION_COLORS[name] || "#9e9e9e",
      })
    );

    const categoryData = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, value]) => ({
        name: name.length > 20 ? name.substring(0, 20) + "..." : name,
        value,
        fullName: name,
      }));

    const publisherData = Object.entries(publisherCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, value]) => ({
        name: name.length > 15 ? name.substring(0, 15) + "..." : name,
        value,
        fullName: name,
      }));

    const yearData = Object.entries(yearCounts)
      .filter(([year]) => year !== "Unknown")
      .sort((a, b) => a[0] - b[0])
      .map(([name, value]) => ({
        name,
        value,
      }));

    const topAuthors = Object.entries(authorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, value]) => ({
        name: name.length > 20 ? name.substring(0, 20) + "..." : name,
        value,
        fullName: name,
      }));

    const monthlyTrend = Object.entries(monthlyCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, value]) => ({
        name,
        value,
      }));

    // Category-Condition Matrix
    const categoryConditionMatrix = [];
    const allConditions = new Set();
    const allCategories = new Set();

    books.forEach((book) => {
      const category = book.subjectCategory || "Uncategorized";
      const condition = book.condition || "Unknown";
      allCategories.add(category);
      allConditions.add(condition);
    });

    Array.from(allCategories).forEach((category) => {
      const row = { category };
      Array.from(allConditions).forEach((condition) => {
        const count = books.filter(
          (book) =>
            (book.subjectCategory || "Uncategorized") === category &&
            (book.condition || "Unknown") === condition
        ).length;
        row[condition] = count;
      });
      categoryConditionMatrix.push(row);
    });

    return {
      totalBooks: books.length,
      conditionData,
      categoryData,
      categoryConditionMatrix,
      monthlyTrend,
      publisherData,
      yearData,
      topAuthors,
    };
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper
          sx={{
            p: 2,
            border: "1px solid #ccc",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography
              key={index}
              variant="body2"
              style={{ color: entry.color }}
            >
              {entry.name}: {entry.value}
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          mb: 4,
        }}
      >
        <BookIcon sx={{ fontSize: 40, color: "primary.main" }} />
        <Box>
          <Typography
            variant="h4"
            sx={{
              background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: "bold",
            }}
          >
            Seminar Books Analytics
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Comprehensive insights into your seminar book collection
          </Typography>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Total Books
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analyticsData.totalBooks}
                  </Typography>
                </Box>
                <BookIcon sx={{ fontSize: 40, color: "primary.main" }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Categories
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analyticsData.categoryData.length}
                  </Typography>
                </Box>
                <CategoryIcon sx={{ fontSize: 40, color: "success.main" }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Publishers
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analyticsData.publisherData.length}
                  </Typography>
                </Box>
                <AssessmentIcon sx={{ fontSize: 40, color: "warning.main" }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Years Range
                  </Typography>
                  <Typography variant="h4" component="div">
                    {analyticsData.yearData.length}
                  </Typography>
                </Box>
                <CalendarIcon sx={{ fontSize: 40, color: "info.main" }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3}>
        {/* Condition Distribution - Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Book Condition Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData.conditionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {analyticsData.conditionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Category Distribution - Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Categories
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Trend - Line Chart */}
        <Grid item xs={12}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Addition Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analyticsData.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#8884d8"
                    strokeWidth={3}
                    dot={{ fill: "#8884d8", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Publisher Distribution - Horizontal Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Publishers
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={analyticsData.publisherData}
                  layout="horizontal"
                  margin={{ left: 100 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Publication Year Distribution - Area Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Publication Year Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analyticsData.yearData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#ffc658"
                    fill="#ffc658"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Authors - Composed Chart */}
        <Grid item xs={12}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Authors
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={analyticsData.topAuthors}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#8884d8" />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#ff7300"
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Category-Condition Matrix - Heatmap Style */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Category vs Condition Matrix
              </Typography>
              <Box sx={{ overflowX: "auto" }}>
                <Box sx={{ minWidth: 600 }}>
                  <Grid container spacing={1}>
                    {/* Header */}
                    <Grid item xs={3}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        Category
                      </Typography>
                    </Grid>
                    {analyticsData.categoryConditionMatrix.length > 0 &&
                      Object.keys(analyticsData.categoryConditionMatrix[0])
                        .filter((key) => key !== "category")
                        .map((condition) => (
                          <Grid item xs={1.5} key={condition}>
                            <Typography
                              variant="subtitle2"
                              fontWeight="bold"
                              textAlign="center"
                            >
                              {condition}
                            </Typography>
                          </Grid>
                        ))}

                    {/* Data Rows */}
                    {analyticsData.categoryConditionMatrix.map((row, index) => (
                      <Grid container item spacing={1} key={index}>
                        <Grid item xs={3}>
                          <Typography variant="body2" noWrap>
                            {row.category}
                          </Typography>
                        </Grid>
                        {Object.keys(row)
                          .filter((key) => key !== "category")
                          .map((condition) => (
                            <Grid item xs={1.5} key={condition}>
                              <Chip
                                label={row[condition]}
                                size="small"
                                sx={{
                                  backgroundColor:
                                    row[condition] > 0
                                      ? CONDITION_COLORS[condition] || "#9e9e9e"
                                      : "#f5f5f5",
                                  color:
                                    row[condition] > 0
                                      ? "white"
                                      : "text.secondary",
                                  width: "100%",
                                }}
                              />
                            </Grid>
                          ))}
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
