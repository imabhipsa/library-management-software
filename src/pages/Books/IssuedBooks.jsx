import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Box,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  Grid,
  Tooltip,
  Backdrop,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
} from "@mui/material";
import {
  Visibility as ViewIcon,
  CheckCircle,
  Warning as WarningIcon,
  AssignmentReturn as ReturnIcon,
  DeleteForever as DeleteForeverIcon,
} from "@mui/icons-material";
import { format, isAfter } from "date-fns";
import { issueBookService } from "../../services/issueBookService";
import useSnackbarStore from "../../store/useSnackbarStore";
import { useNavigate, Link } from "react-router-dom";

const IssuedBooks = () => {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { showSnackbar } = useSnackbarStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // State for clear all confirmation
  const [openClearAllDialog, setOpenClearAllDialog] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  console.log(issuedBooks);
  useEffect(() => {
    fetchIssuedBooks();
  }, []);

  const fetchIssuedBooks = async () => {
    try {
      setLoading(true);
      const data = await issueBookService.getIssuedBooks();
      setIssuedBooks(data);
    } catch (err) {
      setError("Failed to fetch issued books");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (issueId) => {
    try {
      setLoading(true);
      const result = await issueBookService.returnBook(issueId);

      // Show appropriate message based on fine
      if (result.fineAmount > 0) {
        showSnackbar(
          `Book returned with fine: $${result.fineAmount}. Please check fines section.`,
          "warning"
        );
      } else {
        showSnackbar("Book returned successfully", "success");
      }

      // Refresh the list
      await fetchIssuedBooks();
    } catch (error) {
      console.error("Error returning book:", error);
      showSnackbar(error.message || "Failed to return book", "error");
    } finally {
      setLoading(false);
    }
  };

  const getStatusChip = (dueDate, status) => {
    const isOverdue = isAfter(new Date(), new Date(dueDate));

    if (status === "Returned") {
      return (
        <Chip
          label="Returned"
          color="success"
          size="small"
          icon={<CheckCircle />}
          sx={{ minWidth: 85 }}
        />
      );
    }

    return isOverdue ? (
      <Chip
        label="Overdue"
        color="error"
        size="small"
        icon={<WarningIcon />}
        sx={{ minWidth: 85 }}
      />
    ) : (
      <Chip label="Issued" color="primary" size="small" sx={{ minWidth: 85 }} />
    );
  };

  // --- Clear All Handlers ---
  const handleClearAllClick = () => {
    setOpenClearAllDialog(true);
  };

  const handleClearAllCancel = () => {
    setOpenClearAllDialog(false);
  };

  const handleClearAllConfirm = async () => {
    setIsClearing(true);
    try {
      // Assuming a service method exists to delete all issue records
      await issueBookService.clearAllIssueRecords();
      showSnackbar("All issue records cleared successfully", "success");
      setOpenClearAllDialog(false);
      await fetchIssuedBooks(); // Refresh the list
    } catch (err) {
      console.error("Error clearing issue records:", err);
      showSnackbar(err.message || "Failed to clear all issue records", "error");
    } finally {
      setIsClearing(false);
    }
  };
  // --- End Clear All Handlers ---

  // Mobile view card content
  const renderMobileView = () => (
    <Grid container spacing={2}>
      {issuedBooks.map((issue) => (
        <Grid item xs={12} key={issue.id}>
          <Card
            elevation={3}
            sx={{
              backgroundColor: isAfter(new Date(), new Date(issue.dueDate))
                ? "error.lighter"
                : "inherit",
            }}
          >
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                component={Link}
                to={`/books/details/${issue.bookId}`}
                sx={{
                  color: "primary.main",
                  textDecoration: "none",
                  "&:hover": {
                    textDecoration: "underline",
                  },
                }}
              >
                {issue.bookName}
              </Typography>
              <Typography variant="body2" color="text.primary">
                <strong>Student:</strong> {issue.studentName}
              </Typography>
              {issue.studentRollNo && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Roll No:</strong> {issue.studentRollNo}
                </Typography>
              )}
              {issue.studentContactNo && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Contact:</strong> {issue.studentContactNo}
                </Typography>
              )}
              {issue.studentBranch && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Branch:</strong> {issue.studentBranch}
                </Typography>
              )}
              {issue.studentYear && (
                <Typography variant="body2" color="text.secondary">
                  <strong>Year:</strong> {issue.studentYear}
                </Typography>
              )}
              <Box sx={{ mt: 1, mb: 1 }}>
                <Typography variant="body2" component="div">
                  Issue Date: {format(new Date(issue.issueDate), "dd/MM/yyyy")}
                </Typography>
                <Typography variant="body2" component="div">
                  Due Date: {format(new Date(issue.dueDate), "dd/MM/yyyy")}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mt: 2,
                }}
              >
                {getStatusChip(issue.dueDate, issue.status)}
                <Box>
                  <Tooltip title="View Details">
                    <IconButton
                      color="primary"
                      onClick={() => navigate(`/books/details/${issue.bookId}`)}
                      size="small"
                    >
                      <ViewIcon />
                    </IconButton>
                  </Tooltip>
                  {issue.status !== "Returned" && (
                    <Tooltip title="Return Book">
                      <IconButton
                        color="success"
                        onClick={() => handleReturnBook(issue.id)}
                        size="small"
                      >
                        <ReturnIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  // Desktop view table content
  const renderDesktopView = () => (
    <TableContainer>
      <Table sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: "primary.light" }}>
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>
              Book Name
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>
              Student Details
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>
              Issue Date
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>
              Due Date
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>
              Status
            </TableCell>
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {issuedBooks.map((issue) => (
            <TableRow
              key={issue.id}
              sx={{
                backgroundColor: isAfter(new Date(), new Date(issue.dueDate))
                  ? "error.lighter"
                  : "inherit",
                "&:hover": {
                  backgroundColor: "action.hover",
                },
              }}
            >
              <TableCell>
                <Link
                  to={`/books/details/${issue.bookId}`}
                  style={{
                    color: theme.palette.primary.main,
                    textDecoration: "none",
                    "&:hover": {
                      textDecoration: "underline",
                    },
                  }}
                >
                  {issue.bookName}
                </Link>
              </TableCell>
              <TableCell>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: "medium" }}>
                    {issue.studentName}
                  </Typography>
                  {issue.studentRollNo && (
                    <Typography variant="caption" color="text.secondary">
                      Roll No: {issue.studentRollNo}
                    </Typography>
                  )}
                  {issue.studentContactNo && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Contact: {issue.studentContactNo}
                    </Typography>
                  )}
                  {issue.studentBranch && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Branch: {issue.studentBranch}
                    </Typography>
                  )}
                  {issue.studentYear && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      Year: {issue.studentYear}
                    </Typography>
                  )}
                </Box>
              </TableCell>
              <TableCell>
                {format(new Date(issue.issueDate), "dd/MM/yyyy")}
              </TableCell>
              <TableCell>
                {format(new Date(issue.dueDate), "dd/MM/yyyy")}
              </TableCell>
              <TableCell>
                {getStatusChip(issue.dueDate, issue.status)}
              </TableCell>
              <TableCell>
                <Tooltip title="View Book Details">
                  <IconButton
                    color="primary"
                    onClick={() => navigate(`/books/details/${issue.bookId}`)}
                  >
                    <ViewIcon />
                  </IconButton>
                </Tooltip>
                {issue.status !== "Returned" && (
                  <Tooltip title="Return Book">
                    <IconButton
                      color="success"
                      onClick={() => handleReturnBook(issue.id)}
                    >
                      <ReturnIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: "medium",
            color: "primary.main",
            borderBottom: "2px solid",
            borderColor: "primary.light",
            pb: 1,
            flexGrow: 1,
          }}
        >
          Issued Books
        </Typography>
        <Button
          variant="contained"
          color="error"
          startIcon={<DeleteForeverIcon />}
          onClick={handleClearAllClick}
          disabled={loading || isClearing || issuedBooks.length === 0}
          sx={{ ml: 2 }}
        >
          Clear All
        </Button>
      </Box>

      {loading && (
        <Backdrop
          sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
          open={loading}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
      )}

      <Paper
        elevation={3}
        sx={{
          mt: 3,
          borderRadius: 2,
          background: "linear-gradient(to right bottom, #ffffff, #fafafa)",
          overflow: "hidden",
        }}
      >
        {issuedBooks.length === 0 && !loading ? (
          <Typography sx={{ p: 3, textAlign: "center" }} color="text.secondary">
            No issued books found.
          </Typography>
        ) : isMobile ? (
          renderMobileView()
        ) : (
          renderDesktopView()
        )}
      </Paper>

      <Dialog
        open={openClearAllDialog}
        onClose={handleClearAllCancel}
        aria-labelledby="clear-all-dialog-title"
        aria-describedby="clear-all-dialog-description"
      >
        <DialogTitle id="clear-all-dialog-title">Confirm Clear All</DialogTitle>
        <DialogContent>
          <DialogContentText id="clear-all-dialog-description">
            Are you sure you want to permanently delete <strong>ALL</strong>{" "}
            issued book records? This action cannot be undone and will remove
            all history of book borrowing.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClearAllCancel} disabled={isClearing}>
            Cancel
          </Button>
          <Button
            onClick={handleClearAllConfirm}
            color="error"
            variant="contained"
            disabled={isClearing}
            startIcon={
              isClearing ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <DeleteForeverIcon />
              )
            }
          >
            {isClearing ? "Clearing..." : "Clear All Records"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default IssuedBooks;
