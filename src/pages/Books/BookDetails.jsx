import {
  MenuBook as BookIcon,
  Category as CategoryIcon,
  CheckCircle as CheckIcon,
  Edit as EditIcon,
  History as HistoryIcon,
  Info as InfoIcon,
  LocationOn as LocationIcon,
  Person as PersonIcon,
  PersonOutline as StudentIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import {
  Alert,
  Avatar,
  Backdrop,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from "@mui/material";
import { format, isAfter } from "date-fns";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { bookService } from "../../services/bookService";
import { issueBookService } from "../../services/issueBookService";

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const BookDetails = ({ refName: propRefName }) => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [issueHistory, setIssueHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  // Determine refName from prop or route
  let refName = propRefName;
  if (!refName) {
    refName = location.pathname.startsWith("/seminar-books")
      ? "seminar_books"
      : "books";
  }

  useEffect(() => {
    fetchBookData();
  }, [id]);

  const fetchBookData = async () => {
    setLoading(true);
    setError(null);
    setBook(null);
    setIssueHistory([]);
    try {
      const [bookData, issuedBooks] = await Promise.all([
        bookService.getBookById(id, refName),
        issueBookService.getIssuedBooks(),
      ]);

      if (!bookData) {
        setError("Book not found");
        return;
      }

      // Filter issue history for this book
      const bookHistory = issuedBooks.filter((issue) => issue.bookId === id);

      setBook(bookData);
      setIssueHistory(bookHistory);
    } catch (err) {
      setError("Failed to fetch book details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusChip = (dueDate, status) => {
    if (status === "Returned") {
      return (
        <Chip
          label="Returned"
          color="success"
          size="small"
          icon={<CheckIcon />}
        />
      );
    }

    const isOverdue = isAfter(new Date(), new Date(dueDate));
    return isOverdue ? (
      <Chip label="Overdue" color="error" size="small" icon={<WarningIcon />} />
    ) : (
      <Chip label="Issued" color="primary" size="small" icon={<BookIcon />} />
    );
  };

  if (loading) {
    return (
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!book) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="warning">
          Book details could not be loaded or the book was not found.
        </Alert>
      </Container>
    );
  }

  const currentlyIssued = issueHistory.find(
    (issue) => issue.status === "Issued"
  );

  return (
    <>
      {/* Book Details Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" gutterBottom>
          Book Details
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<EditIcon />}
          onClick={() => {
            if (refName === "seminar_books") {
              navigate(`/seminar-books/edit/${id}`);
            } else {
              navigate(`/books/edit/${id}`);
            }
          }}
        >
          Edit Book
        </Button>
      </Box>

      <Paper
        elevation={3}
        sx={{
          p: 4,
          mb: 4,
          borderRadius: 3,
          background: "linear-gradient(145deg, #ffffff, #f5f5f5)",
          boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
        }}
      >
        <Grid container spacing={4}>
          <Grid item xs={12} md={3}>
            <Box
              sx={{
                width: "100%",
                height: 200,
                bgcolor: "primary.main",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 3,
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.2)",
                },
                position: "relative",
                overflow: "hidden",
              }}
            >
              <BookIcon
                sx={{
                  fontSize: 80,
                  color: "white",
                  opacity: 0.9,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  color: "white",
                  mt: 2,
                  textAlign: "center",
                  px: 1,
                  fontWeight: 500,
                }}
              >
                {book.subjectCategory
                  ?.replace("_", " ")
                  .replace(/\b\w/g, (l) => l.toUpperCase())}
              </Typography>
            </Box>
            <Box sx={{ mt: 2 }}>
              <Chip
                label={book.available ? "Available" : "Currently Borrowed"}
                color={book.available ? "success" : "warning"}
                sx={{
                  width: "100%",
                  py: 1.5,
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
              />
            </Box>

            {/* Quick Stats Cards */}
            <Box sx={{ mt: 3 }}>
              <Paper
                sx={{
                  p: 2,
                  mb: 2,
                  borderRadius: 2,
                  background: "linear-gradient(145deg, #f5f5f5, #ffffff)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  Times Borrowed
                </Typography>
                <Typography variant="h4" color="primary.main" sx={{ mt: 1 }}>
                  {book.borrowedCount || 0}
                </Typography>
              </Paper>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 2,
                  background: "linear-gradient(145deg, #f5f5f5, #ffffff)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                }}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  Stock Quantity
                </Typography>
                <Typography variant="h4" color="primary.main" sx={{ mt: 1 }}>
                  {book.stockQuantity || 0}
                </Typography>
              </Paper>
            </Box>
          </Grid>

          <Grid item xs={12} md={9}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 2,
                  mb: 3,
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 600,
                      color: "primary.main",
                      mb: 1,
                    }}
                  >
                    {book.name}
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 500,
                      mb: 2,
                    }}
                  >
                    by{" "}
                    {Array.isArray(book.authors)
                      ? book.authors.join(", ")
                      : book.authors || "Unknown Author"}
                  </Typography>
                </Box>
                <Chip
                  label={`ACC: ${book.accessionNumber}`}
                  color="primary"
                  sx={{
                    px: 2,
                    height: 32,
                    borderRadius: 2,
                    bgcolor: "primary.light",
                    color: "primary.dark",
                    fontWeight: 600,
                  }}
                />
              </Box>

              {/* Details Grid with Cards */}
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 2.5,
                      height: "100%",
                      borderRadius: 2,
                      background: "linear-gradient(145deg, #ffffff, #fafafa)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        mb: 2,
                        fontWeight: 600,
                        color: "primary.main",
                      }}
                    >
                      Book Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Publisher
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.publisher || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Edition
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.edition || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Publication Year
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.year || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Language
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.language?.charAt(0).toUpperCase() +
                            book.language?.slice(1) || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Subject Category
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.subjectCategory?.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()) || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Book Type
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.bookType === "seminar" ? "Seminar Book" : "Library Book"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          ISBN
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.isbn || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Condition
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.condition?.charAt(0).toUpperCase() +
                            book.condition?.slice(1) || "N/A"}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper
                    sx={{
                      p: 2.5,
                      height: "100%",
                      borderRadius: 2,
                      background: "linear-gradient(145deg, #ffffff, #fafafa)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        mb: 2,
                        fontWeight: 600,
                        color: "primary.main",
                      }}
                    >
                      Physical Details
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Preliminary Pages
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.preliminaryPages || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Total Pages
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.totalPages || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Length (cm)
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.length ? `${book.length} cm` : "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Classification Number
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.classificationNumber || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Volume
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.volume || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Location
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.location || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Place
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.place || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Book Source
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.bookSource || "N/A"}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Paper
                    sx={{
                      p: 2.5,
                      borderRadius: 2,
                      background: "linear-gradient(145deg, #ffffff, #fafafa)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        mb: 2,
                        fontWeight: 600,
                        color: "primary.main",
                      }}
                    >
                      Purchase Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={3}>
                        <Typography variant="body2" color="text.secondary">
                          Cost
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.cost ? `₹${book.cost}` : "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={3}>
                        <Typography variant="body2" color="text.secondary">
                          Bill Number
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.billedNumber || "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={3}>
                        <Typography variant="body2" color="text.secondary">
                          Bill Date
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.billedDate
                            ? (() => {
                                try {
                                  return format(new Date(book.billedDate), "dd/MM/yyyy");
                                } catch (e) {
                                  return "Invalid Date";
                                }
                              })()
                            : "N/A"}
                        </Typography>
                      </Grid>
                      <Grid item xs={3}>
                        <Typography variant="body2" color="text.secondary">
                          Added On
                        </Typography>
                        <Typography variant="body1" sx={{ mt: 0.5 }}>
                          {book.createdAt
                            ? (() => {
                                try {
                                  return format(new Date(book.createdAt), "dd/MM/yyyy");
                                } catch (e) {
                                  return "Invalid Date";
                                }
                              })()
                            : "N/A"}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              </Grid>

              {/* Currently Issued Section */}
              {currentlyIssued && (
                <Paper
                  sx={{
                    mt: 3,
                    p: 2.5,
                    borderRadius: 2,
                    background: "linear-gradient(145deg, #e3f2fd, #bbdefb)",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      mb: 2,
                      fontWeight: 600,
                      color: "primary.dark",
                    }}
                  >
                    Currently Issued To
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: "primary.main",
                        width: 48,
                        height: 48,
                      }}
                    >
                      <StudentIcon />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6">
                        {currentlyIssued.studentName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Due:{" "}
                        {format(
                          new Date(currentlyIssued.dueDate),
                          "dd MMMM yyyy"
                        )}
                      </Typography>
                    </Box>
                    {getStatusChip(
                      currentlyIssued.dueDate,
                      currentlyIssued.status
                    )}
                  </Box>
                </Paper>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Issue History Section */}
      <Paper
        elevation={3}
        sx={{
          borderRadius: 3,
          background: "linear-gradient(145deg, #ffffff, #f5f5f5)",
          overflow: "hidden",
          boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
          mt: 4,
        }}
      >
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "primary.main",
            "& .MuiTab-root": {
              color: "white",
              opacity: 0.7,
              "&.Mui-selected": {
                color: "white",
                opacity: 1,
              },
            },
          }}
        >
          <Tab
            label="Issue History"
            icon={<HistoryIcon />}
            iconPosition="start"
          />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <List>
            {issueHistory.map((issue) => (
              <ListItem
                key={issue.id}
                sx={{
                  mb: 2,
                  bgcolor: "background.paper",
                  borderRadius: 1,
                  boxShadow: 1,
                }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: "secondary.main" }}>
                    <PersonIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="subtitle1">
                        {issue.studentName}
                      </Typography>
                      {getStatusChip(issue.dueDate, issue.status)}
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography variant="body2" component="span">
                        Issued:{" "}
                        {format(new Date(issue.issueDate), "dd/MM/yyyy")}
                      </Typography>
                      <br />
                      <Typography variant="body2" component="span">
                        Due: {format(new Date(issue.dueDate), "dd/MM/yyyy")}
                      </Typography>
                      {issue.returnDate && (
                        <>
                          <br />
                          <Typography variant="body2" component="span">
                            Returned:{" "}
                            {format(new Date(issue.returnDate), "dd/MM/yyyy")}
                          </Typography>
                        </>
                      )}
                    </>
                  }
                />
                <Tooltip title="View Student Details">
                  <IconButton
                    edge="end"
                    onClick={() => navigate(`/students/${issue.studentId}`)}
                  >
                    <PersonIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            ))}
            {issueHistory.length === 0 && (
              <Typography variant="body1" color="textSecondary" align="center">
                No issue history available
              </Typography>
            )}
          </List>
        </TabPanel>
      </Paper>
    </>
  );
};

export default BookDetails;
