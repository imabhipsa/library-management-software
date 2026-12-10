import { useState, useEffect, useCallback } from "react";
import {
  Container,
  Typography,
  Button,
  Box,
  TextField,
  InputAdornment,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import StudentList from "../../components/students/StudentList";
import { studentService } from "../../services/studentService";

const StudentsList = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getStudents();
      setStudents(data);
      // Keep existing search filter applied after refresh
      const query = searchQuery.toLowerCase().trim();
      if (query) {
        const filtered = data.filter(
          (student) =>
            student.fullName?.toLowerCase().includes(query) ||
            student.email?.toLowerCase().includes(query) ||
            student.userId?.toLowerCase().includes(query) ||
            student.branch?.toLowerCase().includes(query)
        );
        setFilteredStudents(filtered);
      } else {
        setFilteredStudents(data);
      }
    } catch (err) {
      setError("Failed to fetch students.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]); // Add searchQuery as dependency

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]); // Call fetchStudents when the function itself changes (due to searchQuery dependency)

  // Handle search effect separated from fetch logic
  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      setFilteredStudents(students);
      setPage(0); // Reset page when clearing search
      return;
    }
    const filtered = students.filter(
      (student) =>
        student.fullName?.toLowerCase().includes(query) ||
        student.email?.toLowerCase().includes(query) ||
        student.userId?.toLowerCase().includes(query) ||
        student.branch?.toLowerCase().includes(query)
    );
    setFilteredStudents(filtered);
    setPage(0);
  }, [searchQuery, students]);

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleView = (studentId) => {
    navigate(`/students/${studentId}`);
  };

  const handleEdit = (student) => {
    navigate(`/students/edit/${student.id}`);
  };

  const handleDelete = async (studentId) => {
    try {
      await studentService.deleteStudent(studentId);
      // Re-fetch students after delete
      fetchStudents();
    } catch (err) {
      console.error("Failed to delete student:", err);
      setError("Failed to delete student."); // Optionally show error to user
    }
  };

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {loading && (
        <Backdrop
          sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
          open={loading}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
      )}

      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4">Students</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/students/add")}
        >
          Add Student
        </Button>
      </Box>

      <TextField
        fullWidth
        margin="normal"
        placeholder="Search by name, email, ID, branch..."
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{ mb: 3 }}
      />

      <StudentList
        students={filteredStudents}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRefresh={fetchStudents}
        page={page}
        rowsPerPage={rowsPerPage}
        totalStudents={filteredStudents.length}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
      />
    </Container>
  );
};

export default StudentsList;
