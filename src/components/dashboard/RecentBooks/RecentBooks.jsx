import {
  Paper,
  Typography,
  List,
  ListItem,
  Box,
  Divider,
  Chip,
  Grid,
  Button,
  CircularProgress,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ref,
  query,
  orderByChild,
  limitToLast,
  onValue,
  off,
} from "firebase/database";
import { database } from "../../../config/firebase";
import { formatDistanceToNow } from "date-fns";

const RecentBooks = () => {
  const [recentBooks, setRecentBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const booksRef = ref(database, "books");
    const recentBooksQuery = query(
      booksRef,
      orderByChild("createdAt"),
      limitToLast(2)
    );

    // Use onValue instead of get for real-time updates
    const unsubscribe = onValue(
      recentBooksQuery,
      (snapshot) => {
        try {
          if (snapshot.exists()) {
            const books = [];
            snapshot.forEach((childSnapshot) => {
              books.push({
                id: childSnapshot.key,
                ...childSnapshot.val(),
              });
            });
            setRecentBooks(books.reverse());
          } else {
            setRecentBooks([]);
          }
        } catch (err) {
          console.error("Error processing books data:", err);
          setError("Failed to load recent books");
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error("Error fetching recent books:", error);
        setError("Failed to load recent books");
        setLoading(false);
      }
    );

    // Cleanup subscription
    return () => {
      off(recentBooksQuery);
    };
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: 200,
          }}
        >
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return (
        <Box sx={{ textAlign: "center", py: 3 }}>
          <Typography color="error" gutterBottom>
            {error}
          </Typography>
          <Button
            variant="outlined"
            color="primary"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </Box>
      );
    }

    if (recentBooks.length === 0) {
      return (
        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          sx={{ py: 3 }}
        >
          No books found
        </Typography>
      );
    }

    return (
      <List sx={{ flex: 1 }}>
        {recentBooks.map((book, index) => (
          <Box key={book.id}>
            <ListItem
              sx={{
                flexDirection: "column",
                alignItems: "flex-start",
                py: 2,
              }}
            >
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle1"
                    color="primary"
                    sx={{ fontWeight: "medium" }}
                  >
                    {book.name || "Untitled Book"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Authors:</strong>{" "}
                    {Array.isArray(book.authors) 
                      ? book.authors.filter(Boolean).join(", ") 
                      : book.author || "N/A"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Publisher:</strong> {book.publisher || "N/A"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Edition:</strong>{" "}
                    {book.edition ? `${book.edition} (${book.year || "N/A"})` : "N/A"}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Location:</strong> {book.location || "N/A"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>ISBN:</strong> {book.isbn || "N/A"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Added:</strong>{" "}
                    {book.createdAt
                      ? formatDistanceToNow(new Date(book.createdAt), {
                          addSuffix: true,
                        })
                      : "Recently"}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                    <Chip
                      size="small"
                      label={`Stock: ${book.stockQuantity || 0}`}
                      color={book.stockQuantity > 0 ? "success" : "error"}
                    />
                    <Chip
                      size="small"
                      label={`Pages: ${book.totalPages || "N/A"}`}
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      size="small"
                      label={`₹${book.cost || 0}`}
                      color="secondary"
                      variant="outlined"
                    />
                  </Box>
                </Grid>
              </Grid>
            </ListItem>
            {index < recentBooks.length - 1 && <Divider />}
          </Box>
        ))}
      </List>
    );
  };

  return (
    <Paper
      sx={{
        p: 2,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 240,
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography component="h2" variant="h6" color="primary" gutterBottom>
          Recently Added Books
        </Typography>
        <Button
          component={RouterLink}
          to="/books"
          color="primary"
          size="small"
          variant="outlined"
        >
          View All Books
        </Button>
      </Box>
      {renderContent()}
    </Paper>
  );
};

export default RecentBooks;
