import {
  Search as SearchIcon,
  DeleteForever as DeleteForeverIcon
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputAdornment,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import { debounce } from "lodash";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BookList from "../../components/books/BookList/BookList";
import { bookService } from "../../services/bookService";

const SeminarBooksList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [totalBooks, setTotalBooks] = useState(0);
  const [lastKey, setLastKey] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((query) => {
      fetchBooks(0, null, query);
    }, 500),
    []
  );

  const fetchBooks = async (pageNum, lastKeyValue, query = searchQuery) => {
    try {
      setLoading(true);
      const {
        books: fetchedBooks,
        lastKey: newLastKey,
        totalCount,
        hasMore,
      } = await bookService.getBooks(
        pageNum + 1,
        rowsPerPage,
        lastKeyValue,
        query,
        "seminar_books"
      );

      setBooks(fetchedBooks);
      setLastKey(newLastKey);
      setTotalBooks(totalCount);
      setError(null);
    } catch (err) {
      setError("Failed to fetch seminar books.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks(page, null);
  }, [rowsPerPage]);

  useEffect(() => {
    debouncedSearch(searchQuery);
    return () => debouncedSearch.cancel();
  }, [searchQuery, debouncedSearch]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    fetchBooks(newPage, lastKey);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDeleteClick = (id) => {
    setBookToDelete(id);
    setOpenDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (bookToDelete) {
      try {
        await bookService.deleteBook(bookToDelete, "seminar_books");
        await fetchBooks(page, lastKey); // Refresh the current page
        setSnackbar({
          open: true,
          message: "Seminar book deleted successfully",
          severity: "success",
        });
      } catch (err) {
        setSnackbar({
          open: true,
          message: "Failed to delete seminar book",
          severity: "error",
        });
      } finally {
        setOpenDialog(false);
        setBookToDelete(null);
      }
    }
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setPage(0); // Reset to first page when searching
  };

  const handleDeleteAllClick = async () => {
    try {
      await bookService.deleteAllBooks("seminar_books");
      await fetchBooks(0, null);
      setPage(0);
      setSnackbar({
        open: true,
        message: "All seminar books deleted successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting all seminar books:", error);
      setSnackbar({
        open: true,
        message: "Failed to delete all seminar books",
        severity: "error",
      });
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            Seminar Books
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Total: {totalBooks}
          </Typography>
        </Box>
        <Box>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteForeverIcon />}
            onClick={handleDeleteAllClick}
            disabled={totalBooks === 0 || loading}
          >
            Delete All Books
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by book name, author, accession number, ISBN..."
          value={searchQuery}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : (
          <BookList
            books={books}
            onEdit={(id) => navigate(`/seminar-books/edit/${id}`)}
            onDelete={handleDeleteClick}
            onView={(id) => navigate(`/seminar-books/details/${id}`)}
            page={page}
            rowsPerPage={rowsPerPage}
            totalBooks={totalBooks}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            loading={loading}
            showExportButton={true}
            exportFileName="seminar-books-data"
            onExportAll={async () => {
              try {
                const allBooks = await bookService.getBooksByFilters({
                  refName: "seminar_books",
                  limit: 10000,
                });
                return allBooks;
              } catch (error) {
                console.error("Error fetching all seminar books for export:", error);
                setSnackbar({
                  open: true,
                  message: "Failed to export seminar books",
                  severity: "error",
                });
                return [];
              }
            }}
          />
        )}
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this seminar book? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>


    </>
  );
};

export default SeminarBooksList;
