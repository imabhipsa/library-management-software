import {
  Add as AddIcon,
  DeleteForever,
  Search as SearchIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as ViewIcon,
  Category as CategoryIcon,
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
  MenuItem,
  Grid,
  Menu,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";
import { debounce } from "lodash";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BookList from "../../components/books/BookList/BookList";
import { bookService } from "../../services/bookService";

const BooksList = () => {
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
  console.log(books);
  const [openDialog, setOpenDialog] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [allBooks, setAllBooks] = useState([]);
  const [isFiltered, setIsFiltered] = useState(false);
  const [deleteMenuAnchor, setDeleteMenuAnchor] = useState(null);
  const [viewMenuAnchor, setViewMenuAnchor] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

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
      
      // Always fetch all books and handle client-side sorting and filtering
      const allBooksData = await bookService.getAllBooks();
      let filteredBooks = allBooksData;
      
      // Apply search filter if query exists
      if (query) {
        const searchTerm = query.toLowerCase();
        filteredBooks = allBooksData.filter(book => 
          book.name?.toLowerCase().includes(searchTerm) ||
          book.accessionNumber?.toLowerCase().includes(searchTerm) ||
          book.isbn?.toLowerCase().includes(searchTerm) ||
          book.publisher?.toLowerCase().includes(searchTerm) ||
          (Array.isArray(book.authors) && 
            book.authors.some(author => author?.toLowerCase().includes(searchTerm)))
        );
      }

      // Apply category filter if selected
      if (selectedCategory) {
        const categoryKey = selectedCategory.toLowerCase().replace(/\s+/g, "_");
        filteredBooks = filteredBooks.filter(book => 
          book.subjectCategory === categoryKey
        );
      }
      
      // Always apply sorting
      const sortedBooks = sortBooks(filteredBooks, sortBy);
      
      // Apply pagination
      const startIndex = pageNum * rowsPerPage;
      const endIndex = startIndex + rowsPerPage;
      const paginatedBooks = sortedBooks.slice(startIndex, endIndex);
      
      setAllBooks(sortedBooks);
      setBooks(paginatedBooks);
      setTotalBooks(sortedBooks.length);
      setIsFiltered(true);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(
        allBooksData
          .map(book => book.subjectCategory)
          .filter(Boolean)
          .map(cat => cat.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()))
      )].sort();
      setCategories(uniqueCategories);
      
      setError(null);
    } catch (err) {
      setError("Failed to fetch books.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sortBooks = (booksArray, sortOption) => {
    const sorted = [...booksArray];
    
    switch (sortOption) {
      case "newest":
        return sorted.sort((a, b) => {
          // Use createdAt first, then updatedAt as fallback, then current timestamp
          const dateA = new Date(a.createdAt || a.updatedAt || Date.now());
          const dateB = new Date(b.createdAt || b.updatedAt || Date.now());
          return dateB.getTime() - dateA.getTime(); // Newest first (descending)
        });
      case "oldest":
        return sorted.sort((a, b) => {
          // Use createdAt first, then updatedAt as fallback, then 0 for very old
          const dateA = new Date(a.createdAt || a.updatedAt || 0);
          const dateB = new Date(b.createdAt || b.updatedAt || 0);
          return dateA.getTime() - dateB.getTime(); // Oldest first (ascending)
        });
      case "name-asc":
        return sorted.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      case "name-desc":
        return sorted.sort((a, b) => (b.name || "").localeCompare(a.name || ""));
      default:
        return sorted;
    }
  };

  useEffect(() => {
    fetchBooks(page, null);
  }, [rowsPerPage]);

  useEffect(() => {
    debouncedSearch(searchQuery);
    return () => debouncedSearch.cancel();
  }, [searchQuery, debouncedSearch]);

  // Re-fetch when sort option changes
  useEffect(() => {
    fetchBooks(0, null); // Always start from page 0 when sorting changes
  }, [sortBy]);

  // Re-fetch when category filter changes
  useEffect(() => {
    fetchBooks(0, null);
    setPage(0);
  }, [selectedCategory]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    
    // Always handle pagination from allBooks since we're always in filtered mode now
    const startIndex = newPage * rowsPerPage;
    const endIndex = startIndex + rowsPerPage
    ;
    const paginatedBooks = allBooks.slice(startIndex, endIndex);
    setBooks(paginatedBooks);
  };

  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    setRowsPerPage(newRowsPerPage);
    setPage(0);
    
    // Always re-paginate from allBooks
    const paginatedBooks = allBooks.slice(0, newRowsPerPage);
    setBooks(paginatedBooks);
  };

  const handleDeleteClick = (id) => {
    setBookToDelete(id);
    setOpenDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (bookToDelete) {
      try {
        await bookService.deleteBook(bookToDelete);
        await fetchBooks(page, lastKey); // Refresh the current page
        setSnackbar({
          open: true,
          message: "Book deleted successfully",
          severity: "success",
        });
      } catch (err) {
        setSnackbar({
          open: true,
          message: "Failed to delete book",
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

  const handleSortChange = (event) => {
    setSortBy(event.target.value);
    setPage(0); // Reset to first page when sorting changes
  };

  const handleExportAll = async () => {
    try {
      const allBooks = await bookService.getAllBooks();
      return allBooks;
    } catch (error) {
      console.error('Error fetching all books for export:', error);
      throw error;
    }
  };

  const handleDeleteMenuOpen = (event) => {
    setDeleteMenuAnchor(event.currentTarget);
  };

  const handleDeleteMenuClose = () => {
    setDeleteMenuAnchor(null);
  };

  const handleViewMenuOpen = (event) => {
    setViewMenuAnchor(event.currentTarget);
  };

  const handleViewMenuClose = () => {
    setViewMenuAnchor(null);
  };

  const handleViewByCategory = (category) => {
    setSelectedCategory(category);
    handleViewMenuClose();
  };

  const handleViewAllBooks = () => {
    setSelectedCategory("");
    handleViewMenuClose();
  };

  const handleDeleteByCategory = async (category) => {
    try {
      setLoading(true);
      
      // Use the new bulk delete method
      const deletedCount = await bookService.deleteBooksByCategory(category);
      
      if (deletedCount === 0) {
        setSnackbar({
          open: true,
          message: `No books found in category: ${category}`,
          severity: "warning",
        });
        return;
      }

      // Refresh the list
      await fetchBooks(0, null);
      setPage(0);

      setSnackbar({
        open: true,
        message: `Successfully deleted ${deletedCount} books from category: ${category}`,
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting books by category:", error);
      setSnackbar({
        open: true,
        message: `Failed to delete books from category: ${category}`,
        severity: "error",
      });
    } finally {
      setLoading(false);
      handleDeleteMenuClose();
    }
  };

  const handleDeleteAllBooks = async () => {
    try {
      await bookService.deleteAllBooks();
      await fetchBooks(0, null);
      setPage(0);
      setSnackbar({
        open: true,
        message: "All books deleted successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting all books:", error);
      setSnackbar({
        open: true,
        message: "Failed to delete all books",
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
            Books {selectedCategory && `- ${selectedCategory}`}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Total: {totalBooks} {selectedCategory ? `in ${selectedCategory}` : "books"}
          </Typography>
        </Box>
        <Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => navigate("/books/add")}
            sx={{ mr: 2 }}
          >
            Add Book
          </Button>

          <Button
            variant="outlined"
            color="primary"
            startIcon={<ViewIcon />}
            endIcon={<ExpandMoreIcon />}
            onClick={handleViewMenuOpen}
            disabled={loading}
            sx={{ mr: 2 }}
          >
            View by Category
          </Button>

          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteForever />}
            endIcon={<ExpandMoreIcon />}
            onClick={handleDeleteMenuOpen}
            disabled={loading}
          >
            Delete Books
          </Button>
          <Menu
            anchorEl={deleteMenuAnchor}
            open={Boolean(deleteMenuAnchor)}
            onClose={handleDeleteMenuClose}
            PaperProps={{
              sx: { minWidth: 200 }
            }}
          >
            <MenuItem onClick={handleDeleteAllBooks}>
              <ListItemIcon>
                <DeleteForever fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Delete All Books" />
            </MenuItem>
            
            {categories.length > 0 && (
              <>
                <Divider />
                <MenuItem disabled>
                  <ListItemText 
                    primary="Delete by Category" 
                    sx={{ fontWeight: 'bold', color: 'text.secondary' }}
                  />
                </MenuItem>
                {categories.map((category) => (
                  <MenuItem 
                    key={category}
                    onClick={() => handleDeleteByCategory(category)}
                  >
                    <ListItemIcon>
                      <DeleteForever fontSize="small" color="error" />
                    </ListItemIcon>
                    <ListItemText primary={category} />
                  </MenuItem>
                ))}
              </>
            )}
          </Menu>

          <Menu
            anchorEl={viewMenuAnchor}
            open={Boolean(viewMenuAnchor)}
            onClose={handleViewMenuClose}
            PaperProps={{
              sx: { minWidth: 200 }
            }}
          >
            <MenuItem onClick={handleViewAllBooks}>
              <ListItemIcon>
                <ViewIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText 
                primary="All Books" 
                sx={{ fontWeight: selectedCategory === "" ? 'bold' : 'normal' }}
              />
            </MenuItem>
            
            {categories.length > 0 && (
              <>
                <Divider />
                <MenuItem disabled>
                  <ListItemText 
                    primary="View by Category" 
                    sx={{ fontWeight: 'bold', color: 'text.secondary' }}
                  />
                </MenuItem>
                {categories.map((category) => (
                  <MenuItem 
                    key={category}
                    onClick={() => handleViewByCategory(category)}
                    selected={selectedCategory === category}
                  >
                    <ListItemIcon>
                      <CategoryIcon fontSize="small" color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={category}
                      sx={{ fontWeight: selectedCategory === category ? 'bold' : 'normal' }}
                    />
                  </MenuItem>
                ))}
              </>
            )}
          </Menu>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} md={8}>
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
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Sort By"
              value={sortBy}
              onChange={handleSortChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterIcon color="action" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
              <MenuItem value="name-asc">Name (A-Z)</MenuItem>
              <MenuItem value="name-desc">Name (Z-A)</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : (
          <BookList
            books={books}
            onEdit={(id) => navigate(`/books/edit/${id}`)}
            onDelete={handleDeleteClick}
            onView={(id) => navigate(`/books/details/${id}`)}
            page={page}
            rowsPerPage={rowsPerPage}
            totalBooks={totalBooks}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            loading={loading}
            showExportButton={true}
            exportFileName="library-books"
            onExportAll={handleExportAll}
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
            Are you sure you want to delete this book? This action cannot be
            undone.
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

export default BooksList;
