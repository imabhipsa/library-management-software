import {
  Avatar,
  Box,
  Button,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Paper,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useSnackbarStore from "../../store/useSnackbarStore";
import { studentService } from "../../services/studentService";
import { branchService } from "../../services/branchService";

const BRANCHES = [
  "Computer Science",
  "Information Technology",
  "Mechanical",
  "Civil",
  "Electrical",
  "Electronics",
];

const YEARS = ["1", "2", "3", "4"];

export default function StudentForm({ onSubmit, initialData }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: initialData || {},
  });

  const { showSnackbar } = useSnackbarStore();
  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [errorBranches, setErrorBranches] = useState(null);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const data = await branchService.getBranches();
        setBranches(data);
      } catch (err) {
        setErrorBranches("Failed to fetch branches.");
        console.error(err);
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchBranches();
  }, []);

  const handleFormSubmit = async (data) => {
    try {
      if (initialData) {
        await studentService.updateStudent(initialData.id, data);
        showSnackbar("Student updated successfully!", "success");
      } else {
        await studentService.addStudent(data);
        showSnackbar("Student added successfully!", "success");
      }
      onSubmit();
    } catch (error) {
      console.error("Error saving student:", error);
      showSnackbar("Error saving student!", "error");
    }
  };

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      <Typography variant="h5" gutterBottom>
        {initialData ? "Edit Student" : "Add New Student"}
      </Typography>
      <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
        <Grid container spacing={3}>
          {/* User ID */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="User ID"
              {...register("userId", { required: "User ID is required" })}
              error={!!errors.userId}
              helperText={errors.userId?.message}
            />
          </Grid>

          {/* Name */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Full Name"
              {...register("fullName", { required: "Full name is required" })}
              error={!!errors.fullName}
              helperText={errors.fullName?.message}
            />
          </Grid>

          {/* Email */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
          </Grid>

          {/* Mobile Number */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Mobile Number"
              {...register("mobile", {
                required: "Mobile number is required",
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: "Invalid mobile number",
                },
              })}
              error={!!errors.mobile}
              helperText={errors.mobile?.message}
            />
          </Grid>

          {/* Gender */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!errors.gender}>
              <InputLabel>Gender</InputLabel>
              <Select
                label="Gender"
                defaultValue=""
                {...register("gender", { required: "Gender is required" })}
              >
                {["Male", "Female", "Other"].map((gender) => (
                  <MenuItem key={gender} value={gender}>
                    {gender}
                  </MenuItem>
                ))}
              </Select>
              {errors.gender && (
                <FormHelperText>{errors.gender.message}</FormHelperText>
              )}
            </FormControl>
          </Grid>

          {/* Branch */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!errors.branch}>
              <InputLabel>Branch</InputLabel>
              <Select
                label="Branch"
                defaultValue=""
                {...register("branch", { required: "Branch is required" })}
              >
                {loadingBranches ? (
                  <MenuItem disabled>Loading branches...</MenuItem>
                ) : errorBranches ? (
                  <MenuItem disabled>{errorBranches}</MenuItem>
                ) : (
                  branches.map((branch) => (
                    <MenuItem key={branch.id} value={branch.id}>
                      {`${branch.name} - ${branch.level}`}
                    </MenuItem>
                  ))
                )}
              </Select>
              {errors.branch && (
                <FormHelperText>{errors.branch.message}</FormHelperText>
              )}
            </FormControl>
          </Grid>

          {/* Year */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!errors.year}>
              <InputLabel>Year</InputLabel>
              <Select
                label="Year"
                defaultValue=""
                {...register("year", { required: "Year is required" })}
              >
                {YEARS.map((year) => (
                  <MenuItem key={year} value={year}>
                    Year {year}
                  </MenuItem>
                ))}
              </Select>
              {errors.year && (
                <FormHelperText>{errors.year.message}</FormHelperText>
              )}
            </FormControl>
          </Grid>

          {/* Address */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Address"
              multiline
              rows={3}
              {...register("address", { required: "Address is required" })}
              error={!!errors.address}
              helperText={errors.address?.message}
            />
          </Grid>

          {/* Submit Button */}
          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              size="large"
            >
              {initialData ? "Update Student" : "Add Student"}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
}
