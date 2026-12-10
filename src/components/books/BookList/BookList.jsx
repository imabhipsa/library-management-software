import * as XLSX from "xlsx";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  TablePagination,
  CircularProgress,
  Box,
  Typography,
  Tooltip,
  Checkbox,
  Button,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  FileDownload as FileDownloadIcon,
} from "@mui/icons-material";
import { useState } from "react";

const BookList = ({
  books,
  onEdit,
  onDelete,
  onView,
  page,
  rowsPerPage,
  totalBooks,
  onPageChange,
  onRowsPerPageChange,
  loading,
  selectable = false,
  selected = [],
  onSelect = () => {},
  hidePagination = false,
  showExportButton = false,
  exportFileName = "books-data",
  onExportAll = null,
}) => {
  const [exportLoading, setExportLoading] = useState(false);

  const handleExport = async () => {
    try {
      setExportLoading(true);
      let booksToExport = books;
      
      // If onExportAll callback is provided, fetch all books
      if (onExportAll && typeof onExportAll === 'function') {
        booksToExport = await onExportAll();
      }
      
      const worksheetData = booksToExport.map((book) => ({
        "Accession No.": book.accessionNumber,
        "Book Name": book.name,
        Authors: Array.isArray(book.authors) ? book.authors.join(", ") : (book.authors || "N/A"),
        Place: book.place || "N/A",
        Publisher: book.publisher || "N/A",
        Edition: book.edition || "N/A",
        Year: book.year || "N/A",
        "Preliminary Pages": book.preliminaryPages || "N/A",
        "Total Pages": book.totalPages || "N/A",
        "Length (cm)": book.length || "N/A",
        "Stock Quantity": book.stockQuantity || 0,
        ISBN: book.isbn || "N/A",
        "Cost (₹)": book.cost || "N/A",
        "Bill Number": book.billedNumber || "N/A",
        "Bill Date": book.billedDate ? new Date(book.billedDate).toLocaleDateString() : "N/A",
        Location: book.location || "N/A",
        Language: book.language ? book.language.charAt(0).toUpperCase() + book.language.slice(1) : "N/A",
        Condition: book.condition ? book.condition.charAt(0).toUpperCase() + book.condition.slice(1) : "N/A",
        "Book Source": book.bookSource || "N/A",
        "Subject Category": book.subjectCategory || "N/A",
        Status: book.available ? "Available" : "Borrowed",
        "Borrowed Count": book.borrowedCount || 0,
        "Created Date": book.createdAt ? new Date(book.createdAt).toLocaleDateString() : "N/A",
        "Updated Date": book.updatedAt ? new Date(book.updatedAt).toLocaleDateString() : "N/A",
      }));

      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Books");
      XLSX.writeFile(workbook, `${exportFileName}.xlsx`);
    } catch (error) {
      console.error('Error exporting books:', error);
      // You could add a snackbar notification here if needed
    } finally {
      setExportLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!books.length) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography color="text.secondary">No books found</Typography>
      </Box>
    );
  }

  return (
    <Paper sx={{ width: "100%", overflow: "hidden" }}>
      {showExportButton && (
        <Box sx={{ p: 2, display: "flex", justifyContent: "flex-end" }}>
          <Button
            variant="contained"
            color="success"
            startIcon={exportLoading ? <CircularProgress size={20} color="inherit" /> : <FileDownloadIcon />}
            onClick={handleExport}
            disabled={exportLoading || (!books || books.length === 0)}
          >
            {exportLoading ? 'Exporting...' : (onExportAll ? 'Export All Books to Excel' : 'Export Current Page to Excel')}
          </Button>
        </Box>
      )}
      <TableContainer sx={{ maxHeight: 640 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {selectable && <TableCell padding="checkbox"></TableCell>}
              <TableCell>Accession No.</TableCell>
              <TableCell>Book Name</TableCell>
              <TableCell>Authors</TableCell>
              <TableCell>Publisher</TableCell>
              <TableCell>Edition</TableCell>
              <TableCell>ISBN</TableCell>
              <TableCell>Stock</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {books.map((book) => (
              <TableRow key={book.id} hover>
                {selectable && (
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selected.includes(book.id)}
                      onChange={() => onSelect(book.id)}
                    />
                  </TableCell>
                )}
                <TableCell>{book.accessionNumber}</TableCell>
                <TableCell>{book.name}</TableCell>
                <TableCell>{book.authors?.join(", ") || "N/A"}</TableCell>
                <TableCell>{book.publisher}</TableCell>
                <TableCell>{book.edition}</TableCell>
                <TableCell>{book.isbn}</TableCell>
                <TableCell>
                  <Typography
                    color={
                      book.stockQuantity > 0 ? "success.main" : "error.main"
                    }
                  >
                    {book.stockQuantity}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={book.available ? "Available" : "Borrowed"}
                    color={book.available ? "success" : "warning"}
                    size="small"
                  />
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="View Details">
                    <IconButton
                      onClick={() => onView(book.id)}
                      color="primary"
                      size="small"
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit Book">
                    <IconButton
                      onClick={() => onEdit(book.id)}
                      color="secondary"
                      size="small"
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Book">
                    <IconButton
                      onClick={() => onDelete(book.id)}
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

      </TableContainer>
      {!hidePagination && (
        <TablePagination
          component="div"
          count={totalBooks}
          page={page}
          onPageChange={onPageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={onRowsPerPageChange}
          rowsPerPageOptions={[25, 50, 100]}
        />
      )}
    </Paper>
  );
};

export default BookList;





