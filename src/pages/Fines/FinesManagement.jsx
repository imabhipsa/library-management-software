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
  Button,
  TablePagination,
  Chip,
} from "@mui/material";
import { differenceInDays } from "date-fns";
import { issueBookService } from "../../services/issueBookService";

const FinesManagement = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Store paid fine IDs in localStorage
  const PAID_FINES_KEY = "paidFines";

  useEffect(() => {
    fetchOverdueFines();
  }, []);

  const fetchOverdueFines = async () => {
    try {
      const issuedBooks = await issueBookService.getIssuedBooks();
      const paidFines = JSON.parse(localStorage.getItem(PAID_FINES_KEY)) || [];
      const overdueBooks = issuedBooks
        .filter(
          (issue) =>
            issue.status === "Issued" && new Date(issue.dueDate) < new Date()
        )
        .map((issue) => {
          const daysOverdue = differenceInDays(
            new Date(),
            new Date(issue.dueDate)
          );
          const fineAmount = Math.max(0, daysOverdue); // ₹1 per day

          return {
            id: issue.id,
            studentName: issue.studentName,
            rollNo: issue.rollNo || issue.rollNumber || "", // <-- use roll number property
            bookName: issue.bookName,
            dueDate: issue.dueDate,
            daysOverdue: daysOverdue,
            amount: fineAmount,
            status: paidFines.includes(issue.id) ? "Paid" : "Pending",
          };
        })
        .filter((fine) => fine.amount > 0);

      setFines(overdueBooks);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching fines:", error);
      setLoading(false);
    }
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handlePayment = (fineId) => {
    // Save paid fine to localStorage
    const paidFines = JSON.parse(localStorage.getItem(PAID_FINES_KEY)) || [];
    if (!paidFines.includes(fineId)) {
      paidFines.push(fineId);
      localStorage.setItem(PAID_FINES_KEY, JSON.stringify(paidFines));
    }

    // Update the fine status in the fines array
    setFines((prevFines) =>
      prevFines.map((fine) =>
        fine.id === fineId ? { ...fine, status: "Paid" } : fine
      )
    );
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Fines Management
      </Typography>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student Name</TableCell>
                <TableCell>Roll No / Student ID</TableCell> {/* Updated header */}
                <TableCell>Book</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Days Overdue</TableCell>
                <TableCell>Fine Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(rowsPerPage > 0
                ? fines.slice(
                    page * rowsPerPage,
                    page * rowsPerPage + rowsPerPage
                  )
                : fines
              ).map((fine) => (
                <TableRow key={fine.id}>
                  <TableCell>{fine.studentName}</TableCell>
                  <TableCell>{fine.rollNo}</TableCell>
                  <TableCell>{fine.bookName}</TableCell>
                  <TableCell>
                    {new Date(fine.dueDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{fine.daysOverdue} days</TableCell>
                  <TableCell>₹{fine.amount}</TableCell>
                  <TableCell>
                    <Chip
                      label={fine.status}
                      color={fine.status === "Paid" ? "success" : "warning"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {fine.status === "Pending" ? (
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => handlePayment(fine.id)}
                        sx={{ mr: 1 }}
                      >
                        Mark as Paid
                      </Button>
                    ) : (
                      <Chip
                        label="Fine Processed"
                        color="success"
                        size="small"
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={fines.length}
          page={page}
          onPageChange={handlePageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChange}
        />
      </Paper>
    </Container>
  );
};

export default FinesManagement;
