import { useState } from "react";
import {
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  MenuItem,
  Box,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Stack,
} from "@mui/material";
import {
  PersonAdd as PersonAddIcon,
  List as ListIcon,
} from "@mui/icons-material";
import { studentService } from "../../services/studentService";
import useSnackbarStore from "../../store/useSnackbarStore";
import { useNavigate } from "react-router-dom";

const BRANCHES = [
  "Science +2",
  "Science-UG",
  "Science-PG",
  "Commerce +2",
  "Commerce-UG",
  "Commerce-PG",
  "Arts +2",
  "Arts-UG",
  "Arts-PG",
  "BBA",
  "BCA",
];

const YEARS = [
  { value: "1", label: "First Year" },
  { value: "2", label: "Second Year" },
  { value: "3", label: "Third Year" },
  { value: "4", label: "Fourth Year" },
];

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const AddStudent = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    userId: "",
    email: "",
    phone: "",
    gender: "",
    branch: "",
    year: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const { showSnackbar } = useSnackbarStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const requiredFields = [
      "fullName",
      "userId",
      "email",
      "phone",
      "gender",
      "branch",
      "year",
    ];
    const missingFields = requiredFields.filter((field) => !formData[field]);

    if (missingFields.length > 0) {
      showSnackbar(
        `Please fill in all required fields: ${missingFields.join(", ")}`,
        "error"
      );
      return;
    }

    try {
      setLoading(true);
      await studentService.addStudent({
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: "active",
      });
      showSnackbar("Student added successfully!", "success");

      // Reset form after successful submission
      setFormData({
        fullName: "",
        userId: "",
        email: "",
        phone: "",
        gender: "",
        branch: "",
        year: "",
        address: "",
      });
    } catch (error) {
      console.error("Error adding student:", error);
      showSnackbar(error.message || "Failed to add student", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            color: "primary.main",
            fontWeight: "medium",
          }}
        >
          Add New Student
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<ListIcon />}
          onClick={() => navigate("/students")}
          sx={{
            background: "linear-gradient(45deg, #9c27b0 30%, #d81b60 90%)",
            "&:hover": {
              background: "linear-gradient(45deg, #8e24aa 30%, #c2185b 90%)",
            },
          }}
        >
          View Students
        </Button>
      </Box>

      <Paper
        sx={{
          p: 3,
          background: "linear-gradient(to right bottom, #ffffff, #fafafa)",
          borderRadius: 2,
        }}
      >
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Roll No"
                name="userId"
                value={formData.userId}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl component="fieldset" required>
                <FormLabel component="legend">Gender</FormLabel>
                <RadioGroup
                  row
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  {GENDERS.map((gender) => (
                    <FormControlLabel
                      key={gender.value}
                      value={gender.value}
                      control={<Radio />}
                      label={gender.label}
                    />
                  ))}
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                required
                fullWidth
                label="Branch"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                helperText="Please select student's branch"
              >
                {BRANCHES.map((branch) => (
                  <MenuItem key={branch} value={branch}>
                    {branch}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                required
                fullWidth
                label="Year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                helperText="Please select student's year"
              >
                {YEARS.map((year) => (
                  <MenuItem key={year.value} value={year.value}>
                    {year.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                name="address"
                multiline
                rows={3}
                value={formData.address}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" spacing={2}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  startIcon={<PersonAddIcon />}
                  sx={{
                    py: 1.5,
                    background:
                      "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
                    "&:hover": {
                      background:
                        "linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)",
                    },
                  }}
                >
                  {loading ? "Adding Student..." : "Add Student"}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Container>
  );
};

export default AddStudent;
