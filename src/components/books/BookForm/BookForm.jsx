import {
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  IconButton,
  InputAdornment,
  Autocomplete,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Save as SaveIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
/**
 * BookForm Component
 *
 * This component renders a form for adding or editing book details.
 *
 * Props:
 * - onSubmit: Function to handle form submission.
 * - preliminaryPages: Array of preliminary pages options.
 * - initialData: Object containing initial data for the form.
 *
 * State:
 * - formData: Object containing form fields and their values.
 *
 * Methods:
 * - handleChange: Updates formData state when a form field changes.
 * - handleAuthorChange: Updates the authors array in formData state.
 * - addAuthorField: Adds a new author field to the form.
 * - removeAuthorField: Removes an author field from the form.
 *
 * Usage:
 * <BookForm onSubmit={handleSubmit} preliminaryPages={PRELIMINARY_PAGES} initialData={initialData} />
 */

const subjectOptions = [
  { group: "Science", label: "Physics (PHS)", value: "physics" },
  { group: "Science", label: "Chemistry (CHS)", value: "chemistry" },
  { group: "Science", label: "Mathematics (Math)", value: "mathematics" },
  { group: "Science", label: "Geology (GEO)", value: "geology" },
  { group: "Science", label: "Zoology (Z)", value: "zoology" },
  { group: "Science", label: "Botany (B)", value: "botany" },
  { group: "Arts", label: "Economics (ECO)", value: "economics" },
  { group: "Arts", label: "Education (Edu)", value: "education" },
  { group: "Arts", label: "Political Science (PSC)", value: "political_science" },
  { group: "Arts", label: "Psychology (PSY)", value: "psychology" },
  { group: "Arts", label: "History (HIS)", value: "history" },
  { group: "Arts", label: "Logic (Log)", value: "logic" },
  { group: "Arts", label: "Sanskrit (Sans)", value: "sanskrit" },
  { group: "Languages", label: "English Criticism (EC)", value: "english_criticism" },
  { group: "Languages", label: "English Drama (ED)", value: "english_drama" },
  { group: "Languages", label: "English Poetry (EP)", value: "english_poetry" },
  { group: "Languages", label: "English Prose (EPR)", value: "english_prose" },
  { group: "Languages", label: "English Novel (EN)", value: "english_novel" },
  { group: "Languages", label: "English Story (ES)", value: "english_story" },
  { group: "Languages", label: "English Mythology (EM)", value: "english_mythology" },
  { group: "Languages", label: "Odia Criticism (OC)", value: "odia_criticism" },
  { group: "Languages", label: "Odia Drama (OD)", value: "odia_drama" },
  { group: "Languages", label: "Odia Poetry (OP)", value: "odia_poetry" },
  { group: "Languages", label: "Odia Prose (OPR)", value: "odia_prose" },
  { group: "Languages", label: "Odia Novel (ON)", value: "odia_novel" },
  { group: "Languages", label: "Odia Story (OS)", value: "odia_story" },
  { group: "Languages", label: "Odia Mythology (OM)", value: "odia_mythology" },
  { group: "Commerce", label: "Commerce (Com)", value: "commerce" },
];

const defaultFormData = {
  accessionNumber: "",
  name: "",
  authors: [""],
  place: "",
  publisher: "",
  edition: "",
  year: new Date().getFullYear(),
  preliminaryPages: "",
  classificationNumber: "",
  volume: "",
  totalPages: "",
  length: "",
  stockQuantity: 1,
  isbn: "",
  cost: "",
  billedNumber: "",
  billedDate: "",
  location: "",
  language: "",
  condition: "",
  subjectCategory: "",
  bookSource: "",
  bookType: "library",
};

const BookForm = ({ onSubmit, initialData, preliminaryPages, isSubmitting = false }) => {
  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    if (initialData) {
      console.log(
        "BookForm initialData.subjectCategory:",
        initialData.subjectCategory
      );
      // Ensure all fields including new ones are properly set
      setFormData({
        ...defaultFormData,
        ...initialData,
        authors: initialData.authors && initialData.authors.length > 0 
          ? [...initialData.authors] 
          : [""],
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAuthorChange = (index, value) => {
    const newAuthors = [...formData.authors];
    newAuthors[index] = value;
    setFormData((prev) => ({
      ...prev,
      authors: newAuthors,
    }));
  };

  const addAuthorField = () => {
    setFormData((prev) => ({
      ...prev,
      authors: [...prev.authors, ""],
    }));
  };

  const removeAuthorField = (index) => {
    if (formData.authors.length > 1) {
      const newAuthors = formData.authors.filter((_, i) => i !== index);
      setFormData((prev) => ({
        ...prev,
        authors: newAuthors,
      }));
    }
  };

  const handlePreliminaryPageChange = (_, newValue) => {
    setFormData((prev) => ({
      ...prev,
      preliminaryPages: newValue,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleReset = (e) => {
    e.preventDefault();
    setFormData(initialData ? initialData : defaultFormData);
  };

  // Move subject category after book name and add book source after bill date
  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      onReset={handleReset}
      noValidate
    >
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            type="number"
            label="Accession Number"
            name="accessionNumber"
            value={formData.accessionNumber}
            onChange={handleChange}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Book Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
        </Grid>

        {/* Book Type */}
        <Grid item xs={12} sm={6}>
          <TextField
            required
            fullWidth
            select
            label="Book Type"
            name="bookType"
            value={formData.bookType}
            onChange={handleChange}
          >
            <MenuItem value="library">Library Book</MenuItem>
            <MenuItem value="seminar">Seminar Book</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Stock Quantity"
            name="stockQuantity"
            type="number"
            value={formData.stockQuantity}
            onChange={handleChange}
          />
        </Grid>

        {/* Authors section remains here */}
        {formData.authors.map((author, index) => (
          <Grid item xs={12} key={index}>
            <TextField
              
              fullWidth
              label={`Author ${index + 1}`}
              value={author}
              onChange={(e) => handleAuthorChange(index, e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => removeAuthorField(index)}
                      disabled={formData.authors.length === 1}
                    >
                      <RemoveIcon />
                    </IconButton>
                    <IconButton onClick={addAuthorField}>
                      <AddIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        ))}

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Place"
            name="place"
            value={formData.place}
            onChange={handleChange}
          />
        </Grid>
        {/* Publisher */}
        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Publisher"
            name="publisher"
            value={formData.publisher}
            onChange={handleChange}
          />
        </Grid>
        {/* Edition */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            
            fullWidth
            label="Edition"
            name="edition"
            value={formData.edition}
            onChange={handleChange}
            helperText="e.g., 1st, 2nd, 3rd, etc."
          />
        </Grid>
        {/* Year */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            
            fullWidth
            label="Year"
            name="year"
            type="number"
            value={formData.year}
            onChange={handleChange}
          />
        </Grid>

        {/* Book Condition */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            fullWidth
            select
            label="Book Condition"
            name="condition"
            value={formData.condition}
            onChange={handleChange}
          >
            <MenuItem value="good">Good</MenuItem>
            <MenuItem value="damaged">Damaged</MenuItem>
            <MenuItem value="lost">Lost</MenuItem>
            <MenuItem value="paid">Money Paid</MenuItem>
          </TextField>
        </Grid>
        {/* Subject Category  */}
        <Grid item xs={12} sm={6} md={8}>
          <Autocomplete
            fullWidth
            freeSolo
            options={subjectOptions}
            groupBy={(option) => option.group}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.label
            }
            value={
              subjectOptions.find(
                (opt) =>
                  opt.value.toLowerCase() ===
                  (formData.subjectCategory || "").toLowerCase()
              ) || (formData.subjectCategory ? formData.subjectCategory : null)
            }
            onChange={(_, newValue) => {
              setFormData((prev) => ({
                ...prev,
                subjectCategory:
                  typeof newValue === "string"
                    ? newValue
                    : newValue
                    ? newValue.value
                    : "",
              }));
            }}
            renderInput={(params) => (
              <TextField {...params} label="Subject Category"  />
            )}
          />
        </Grid>
        {/* Language */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            fullWidth
            select
            label="Language"
            name="language"
            value={formData.language}
            onChange={handleChange}
          >
            <MenuItem value="english">English</MenuItem>
            <MenuItem value="odia">Odia</MenuItem>
            <MenuItem value="others">Others</MenuItem>
          </TextField>
        </Grid>

        {/* Preliminary Pages */}
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Preliminary Pages"
            name="preliminaryPages"
            value={formData.preliminaryPages}
            onChange={handleChange}
          />
        </Grid>
        
        {/* Classification Number */}
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Classification Number"
            name="classificationNumber"
            value={formData.classificationNumber || ""}
            onChange={handleChange}
          />
        </Grid>
        
        {/* Volume */}
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="Volume"
            name="volume"
            value={formData.volume || ""}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <TextField
            
            fullWidth
            label="Total Pages"
            name="totalPages"
            type="number"
            value={formData.totalPages}
            onChange={handleChange}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            
            fullWidth
            label="Length (cm)"
            name="length"
            type="number"
            value={formData.length}
            onChange={handleChange}
          />
        </Grid>


        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="ISBN"
            name="isbn"
            value={formData.isbn}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Cost"
            name="cost"
            type="number"
            value={formData.cost}
            onChange={handleChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">₹</InputAdornment>
              ),
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Bill Number"
            name="billedNumber"
            value={formData.billedNumber}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Bill Date"
            name="billedDate"
            type="date"
            value={formData.billedDate}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
          />
        </Grid>

        {/* Add Book Source here */}
        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Book Source"
            name="bookSource"
            value={formData.bookSource}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            
            fullWidth
            label="Location"
            name="location"
            value={formData.location}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12}>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              justifyContent: "flex-end",
              width: "100%",
            }}
          >
            <Button
              type="reset"
              variant="contained"
              color="error"
              size="large"
              disabled={isSubmitting}
              sx={{ minWidth: "120px" }}
            >
              Reset
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={isSubmitting}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <SaveIcon />
                )
              }
              sx={{
                minWidth: "120px",
                background: "linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)",
              }}
            >
              {isSubmitting
                ? initialData
                  ? "Updating..."
                  : "Adding..."
                : initialData
                ? "Update Book"
                : "Add Book"}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BookForm;
