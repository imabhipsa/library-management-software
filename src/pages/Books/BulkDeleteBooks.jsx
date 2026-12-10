import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Snackbar,
  Alert,
  LinearProgress,
} from "@mui/material";
import { bookService } from "../../services/bookService";
import BookList from "../../components/books/BookList/BookList";

const BulkDeleteBooks = () => {
  const [books, setBooks] = useState([]);
  const [selected, setSelected] = useState([]);
  const [category, setCategory] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [deleteProgress, setDeleteProgress] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    // Fetch all categories for filter dropdown
    bookService.getBookCategoryCount().then((data) => {
      setCategories(Object.keys(data));
    });
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    const filtered = await bookService.getBooksByFilters({
      category,
      dateFrom,
      dateTo,
      limit: 1000,
    });
    setBooks(filtered);
    setSelected([]);
    setLoading(false);
  };

  useEffect(() => {
    fetchBooks();
    // eslint-disable-next-line
  }, [category, dateFrom, dateTo]);

  const handleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === books.length) setSelected([]);
    else setSelected(books.map((b) => b.id));
  };

  const handleBulkDelete = async () => {
    setDeleting(true);
    setDeleteProgress(0);
    try {
      for (let i = 0; i < selected.length; i++) {
        await bookService.deleteBook(selected[i]);
        setDeleteProgress(Math.round(((i + 1) / selected.length) * 100));
      }
      setSnackbar({
        open: true,
        message: `Deleted ${selected.length} books`,
        severity: "success",
      });
      fetchBooks();
    } catch (e) {
      setSnackbar({
        open: true,
        message: "Bulk delete failed",
        severity: "error",
      });
    } finally {
      setDeleting(false);
      setDeleteProgress(0);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Bulk Delete Books
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
          <TextField
            select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Created After"
            type="datetime-local"
            InputLabelProps={{ shrink: true }}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <TextField
            label="Created Before"
            type="datetime-local"
            InputLabelProps={{ shrink: true }}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
          <Button variant="contained" onClick={fetchBooks} disabled={loading}>
            Apply Filters
          </Button>
        </Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={selected.length === books.length && books.length > 0}
              onChange={handleSelectAll}
            />
          }
          label="Select All"
        />
        <Button
          variant="contained"
          color="error"
          disabled={selected.length === 0 || loading || deleting}
          onClick={handleBulkDelete}
          sx={{ ml: 2 }}
        >
          Delete Selected ({selected.length})
        </Button>
        {deleting && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress variant="determinate" value={deleteProgress} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              Deleting... {deleteProgress}%
            </Typography>
          </Box>
        )}
      </Paper>
      <BookList
        books={books}
        onEdit={() => {}}
        onDelete={handleSelect}
        onView={() => {}}
        selectable
        selected={selected}
        loading={loading || deleting}
        hidePagination
      />
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default BulkDeleteBooks;
