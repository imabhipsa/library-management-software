import { Delete, Edit, Visibility } from "@mui/icons-material";
import {
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress,
  Box,
  Avatar,
  Stack,
  Switch,
  Tooltip,
} from "@mui/material";
import { useState } from "react";
import { studentService } from "../../services/studentService";

// Add these color constants at the top of the file
const BRANCH_COLORS = {
  "Computer Science": "#3f51b5",
  "Information Technology": "#2196f3",
  Mechanical: "#009688",
  Civil: "#ff5722",
  Electrical: "#673ab7",
  Electronics: "#e91e63",
  default: "#1976d2",
};

const YEAR_COLORS = {
  1: "#2e7d32",
  2: "#1976d2",
  3: "#7b1fa2",
  4: "#c62828",
  default: "#0288d1",
};

const StudentList = ({
  students,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  page,
  rowsPerPage,
  totalStudents,
  onPageChange,
  onRowsPerPageChange,
  onRefresh,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = (student) => {
    setStudentToDelete(student);
    setOpenDialog(true);
  };

  const handleDeleteCancel = () => {
    setStudentToDelete(null);
    setOpenDialog(false);
  };

  const handleDeleteConfirm = async () => {
    if (studentToDelete) {
      try {
        setIsDeleting(true);
        await studentService.deleteStudent(studentToDelete.id);
        onDelete(studentToDelete.id);
        setOpenDialog(false);
        // Refresh the student list
        if (onRefresh) {
          onRefresh();
        }
      } catch (error) {
        console.error("Error deleting student:", error);
      } finally {
        setIsDeleting(false);
        setStudentToDelete(null);
      }
    }
  };

  const handleStatusChange = async (student) => {
    try {
      const newStatus = !student.isActive;
      // Show confirmation only when deactivating a student
      if (student.isActive) {
        const confirmDeactivate = window.confirm(
          `Are you sure you want to mark ${student.fullName} as inactive? This will prevent them from borrowing books.`
        );
        if (!confirmDeactivate) return;
      }

      await studentService.updateStudentStatus(student.id, newStatus);
      if (onStatusChange) {
        onStatusChange(student.id, newStatus);
      }
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("Error updating student status:", error);
    }
  };

  const getBranchColor = (branch) =>
    BRANCH_COLORS[branch] || BRANCH_COLORS.default;
  const getYearColor = (year) => YEAR_COLORS[year] || YEAR_COLORS.default;

  return (
    <>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Mobile Number</TableCell>
                <TableCell>Branch</TableCell>
                <TableCell>Year</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student) => (
                <TableRow
                  key={student.id}
                  sx={{
                    bgcolor: !student.isActive ? "action.hover" : "inherit",
                    opacity: !student.isActive ? 0.8 : 1,
                  }}
                >
                  <TableCell>{student.userId}</TableCell>
                  <TableCell>{student.fullName}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.phone || "N/A"}</TableCell>
                  <TableCell>
                    <Chip
                      label={student.branch || "N/A"}
                      size="small"
                      sx={{
                        fontWeight: 500,
                        background: `linear-gradient(45deg, ${getBranchColor(
                          student.branch
                        )} 30%, ${getBranchColor(student.branch)}99 90%)`,
                        color: "white",
                        "&:hover": {
                          background: `linear-gradient(45deg, ${getBranchColor(
                            student.branch
                          )}99 30%, ${getBranchColor(student.branch)} 90%)`,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={student.year ? `Year ${student.year}` : "N/A"}
                      size="small"
                      sx={{
                        fontWeight: 500,
                        background: `linear-gradient(45deg, ${getYearColor(
                          student.year
                        )} 30%, ${getYearColor(student.year)}99 90%)`,
                        color: "white",
                        "&:hover": {
                          background: `linear-gradient(45deg, ${getYearColor(
                            student.year
                          )}99 30%, ${getYearColor(student.year)} 90%)`,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell>{student.gender}</TableCell>
                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1,
                      }}
                    >
                      <Tooltip
                        title={
                          student.isActive
                            ? "Mark as Inactive"
                            : "Reactivate Student"
                        }
                      >
                        <Switch
                          checked={student.isActive}
                          onChange={() => handleStatusChange(student)}
                          color="success"
                        />
                      </Tooltip>
                      <Chip
                        label={student.isActive ? "Active" : "Inactive"}
                        color={student.isActive ? "success" : "default"}
                        variant={student.isActive ? "filled" : "outlined"}
                        size="small"
                        sx={{
                          minWidth: 75,
                          ...(student.isActive
                            ? {
                                backgroundColor: "success.main",
                                color: "white",
                                "&:hover": {
                                  backgroundColor: "success.dark",
                                },
                              }
                            : {
                                borderColor: "text.disabled",
                                color: "text.secondary",
                              }),
                        }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => onView(student.id)}
                      color="primary"
                    >
                      <Visibility />
                    </IconButton>
                    <IconButton onClick={() => onEdit(student)} color="info">
                      <Edit />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteClick(student)}
                      color="error"
                      disabled={
                        isDeleting && studentToDelete?.id === student.id
                      }
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={totalStudents}
          page={page}
          onPageChange={onPageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={onRowsPerPageChange}
        />
      </Paper>

      {/* Enhanced Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleDeleteCancel}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          elevation: 0,
          sx: {
            borderRadius: 2,
            border: "1px solid #e0e0e0",
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: "error.main",
            color: "white",
            py: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Delete /> Delete Student Confirmation
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {studentToDelete && (
            <Box sx={{ py: 2 }}>
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                sx={{ mb: 3 }}
              >
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    bgcolor: "error.light",
                    fontSize: "1.5rem",
                  }}
                >
                  {studentToDelete.fullName?.charAt(0) || "?"}
                </Avatar>
                <Box>
                  <Typography variant="h6" component="div">
                    {studentToDelete.fullName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {studentToDelete.email}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Chip
                      label={studentToDelete.branch || "N/A"}
                      size="small"
                      sx={{
                        fontWeight: 500,
                        background: `linear-gradient(45deg, ${getBranchColor(
                          studentToDelete.branch
                        )} 30%, ${getBranchColor(
                          studentToDelete.branch
                        )}99 90%)`,
                        color: "white",
                      }}
                    />
                    <Chip
                      label={
                        studentToDelete.year
                          ? `Year ${studentToDelete.year}`
                          : "N/A"
                      }
                      size="small"
                      sx={{
                        fontWeight: 500,
                        background: `linear-gradient(45deg, ${getYearColor(
                          studentToDelete.year
                        )} 30%, ${getYearColor(studentToDelete.year)}99 90%)`,
                        color: "white",
                      }}
                    />
                  </Stack>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    ID: {studentToDelete.userId}
                  </Typography>
                </Box>
              </Stack>
              <Typography variant="body1" color="error" sx={{ mb: 2 }}>
                Warning: This action cannot be undone. All data associated with
                this student will be permanently deleted.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please confirm that you want to delete this student's record
                from the system.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, bgcolor: "grey.50" }}>
          <Button
            onClick={handleDeleteCancel}
            variant="outlined"
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={isDeleting}
            startIcon={
              isDeleting ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <Delete />
              )
            }
          >
            {isDeleting ? "Deleting..." : "Delete Student"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default StudentList;
