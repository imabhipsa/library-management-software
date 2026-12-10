import {
  Container,
  Typography,
  Paper,
  Button,
  Box,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Alert,
  AlertTitle,
  Divider,
  Stack,
  Link,
} from "@mui/material";
import { useState } from "react";
import { bookService } from "../../services/bookService";
import useSnackbarStore from "../../store/useSnackbarStore";
import Papa from "papaparse";
import { CloudUpload as CloudUploadIcon } from "@mui/icons-material";
import { format, parse } from "date-fns";
import { isValid } from "date-fns";

const UploadBooks = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState(null);
  const { showSnackbar } = useSnackbarStore();
  const [selectedFile, setSelectedFile] = useState(null);
  const [seminarBook, setSeminarBook] = useState(false);

  const validateBook = (book, rowIndex) => {
    const errors = [];
    
    // Required field validations
    if (!book.name || book.name.trim() === "") {
      errors.push("Book name is required");
    }
    if (!book.accessionNumber || book.accessionNumber.trim() === "") {
      errors.push("Accession number is required");
    }
    
    // Data type validations
    if (book.year && (isNaN(book.year) || book.year < 1000 || book.year > new Date().getFullYear() + 10)) {
      errors.push(`Invalid year: ${book.year}`);
    }
    if (book.totalPages && (isNaN(book.totalPages) || book.totalPages < 0)) {
      errors.push(`Invalid total pages: ${book.totalPages}`);
    }
    if (book.length && (isNaN(book.length) || book.length < 0)) {
      errors.push(`Invalid length: ${book.length}`);
    }
    if (book.cost && (isNaN(book.cost) || book.cost < 0)) {
      errors.push(`Invalid cost: ${book.cost}`);
    }
    if (book.stockQuantity && (isNaN(book.stockQuantity) || book.stockQuantity < 1)) {
      errors.push(`Invalid stock quantity: ${book.stockQuantity}`);
    }
    
    return errors;
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type !== "text/csv") {
      showSnackbar("Please select a CSV file", "error");
      return;
    }
    setSelectedFile(file);



    
    setSummary(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      showSnackbar("Please select a file first", "error");
      return;
    }

    setUploading(true);
    setProgress(0);
    setSummary(null);

    try {
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          try {
            console.log("Parsed CSV results:", results.data);

            const books = results.data.map((row) => {
              let billedDate = null;
              try {
                if (row["BILLED_DATE"] && row["BILLED_DATE"].trim() !== "") {
                  // Try multiple date formats
                  const dateString = row["BILLED_DATE"].trim();
                  let parsedDate;
                  
                  // Try dd-MM-yyyy format first
                  parsedDate = parse(dateString, "dd-MM-yyyy", new Date());
                  if (!isValid(parsedDate)) {
                    // Try dd/MM/yyyy format
                    parsedDate = parse(dateString, "dd/MM/yyyy", new Date());
                  }
                  if (!isValid(parsedDate)) {
                    // Try yyyy-MM-dd format
                    parsedDate = parse(dateString, "yyyy-MM-dd", new Date());
                  }
                  if (!isValid(parsedDate)) {
                    // Try MM/dd/yyyy format
                    parsedDate = parse(dateString, "MM/dd/yyyy", new Date());
                  }
                  
                  billedDate = isValid(parsedDate) ? parsedDate.toISOString() : null;
                  
                  if (!billedDate) {
                    console.warn(`Invalid date format for BILLED_DATE: ${dateString}`);
                  }
                }
              } catch (error) {
                console.error("Date parsing error:", error, "for date:", row["BILLED_DATE"]);
                billedDate = null;
              }

              // Determine book type from CSV data
              const bookTypeFromCSV = row["BOOK_TYPE"]?.toLowerCase().trim();
              const detectedBookType = bookTypeFromCSV === "seminar" ? "seminar" : "library";

              return {
                accessionNumber: row["ACCESSION_NUMBER"]?.toString() || "",
                name: row["BOOK_NAME"] || "",
                authors: [
                  row["AUTHOR_1"],
                  row["AUTHOR_2"],
                  row["AUTHOR_3"],
                ].filter(Boolean),
                place: row["PLACE"] || "",
                publisher: row["PUBLISHER"] || "",
                edition: row["EDITION"] || "",
                year: (() => {
                  const yearValue = row["YEAR"];
                  if (!yearValue) return new Date().getFullYear();
                  
                  const cleanValue = yearValue.toString().replace(/[^\d]/g, '');
                  const parsed = parseInt(cleanValue);
                  
                  return (parsed && parsed > 1000 && parsed <= new Date().getFullYear() + 10) 
                    ? parsed 
                    : new Date().getFullYear();
                })(),
                preliminaryPages: row["PRELIMINARY_PAGES"] || "",
                classificationNumber: row["CLASSIFICATION_NUMBER"] || "",
                volume: row["VOLUME"] || "",
                totalPages: (() => {
                  const pagesValue = row["TOTAL_PAGES"];
                  if (!pagesValue) return 0;
                  
                  // Clean the value - remove any non-numeric characters except decimal point
                  const cleanValue = pagesValue.toString().replace(/[^\d]/g, '');
                  const parsed = parseInt(cleanValue) || 0;
                  
                  // Log if there's a mismatch to help debug
                  if (pagesValue !== cleanValue && cleanValue) {
                    console.log(`Total pages cleaned: "${pagesValue}" -> "${cleanValue}" -> ${parsed}`);
                  }
                  
                  return parsed;
                })(),
                length: (() => {
                  const lengthValue = row["LENGTH"];
                  if (!lengthValue) return 0;
                  
                  const cleanValue = lengthValue.toString().replace(/[^\d.]/g, '');
                  return parseFloat(cleanValue) || 0;
                })(),
                stockQuantity: (() => {
                  const stockValue = row["STOCK_QUANTITY"];
                  if (!stockValue) return 1;
                  
                  const cleanValue = stockValue.toString().replace(/[^\d]/g, '');
                  const parsed = parseInt(cleanValue);
                  return parsed > 0 ? parsed : 1;
                })(),
                isbn: row["ISBN"] || "",
                cost: (() => {
                  const costValue = row["COST"];
                  if (!costValue) return 0;
                  
                  const cleanValue = costValue.toString().replace(/[^\d.]/g, '');
                  return parseFloat(cleanValue) || 0;
                })(),
                billedNumber: row["BILLED_NUMBER"] || "",
                billedDate: billedDate,
                location: row["LOCATION"]?.replace(",", "") || "",
                language: row["LANGUAGE"]?.toLowerCase() || "",
                condition: row["CONDITION"]?.toLowerCase() || "",
                bookSource: row["BOOK_SOURCE"] || "",
                subjectCategory: row["SUBJECT_CATEGORY"]?.toLowerCase() || "",
                bookType: detectedBookType, // Add book type to the data
                status: "available",
                available: true,
                borrowedCount: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              };
            });

            console.log("Processed books:", books);
            console.log(`Total rows processed: ${books.length}`);

            if (books.length === 0) {
              throw new Error("No valid books found in CSV");
            }

            // Log some statistics about the data
            const emptyNames = books.filter(book => !book.name || book.name.trim() === "").length;
            const emptyAccessions = books.filter(book => !book.accessionNumber || book.accessionNumber.trim() === "").length;
            const invalidPages = books.filter(book => book.totalPages === 0 || !book.totalPages).length;
            console.log(`Books with empty names: ${emptyNames}`);
            console.log(`Books with empty accession numbers: ${emptyAccessions}`);
            console.log(`Books with invalid/zero total pages: ${invalidPages}`);
            
            // Sample a few books to check data
            if (books.length > 0) {
              console.log("Sample book data (first book):", {
                name: books[0].name,
                totalPages: books[0].totalPages,
                year: books[0].year,
                cost: books[0].cost
              });
            }

            let successful = 0;
            let failed = 0;
            let libraryBooksCount = 0;
            let seminarBooksCount = 0;
            const errors = [];

            for (let i = 0; i < books.length; i++) {
              try {
                const validationErrors = validateBook(books[i], i + 2); // +2 because CSV has header row and is 1-indexed
                if (validationErrors.length > 0) {
                  throw new Error(
                    `Row ${i + 2}: ${validationErrors.join(", ")}`
                  );
                }

                // Check for duplicate accession numbers in the current batch
                const duplicateIndex = books.findIndex((book, index) => 
                  index !== i && book.accessionNumber === books[i].accessionNumber
                );
                if (duplicateIndex !== -1) {
                  throw new Error(
                    `Row ${i + 2}: Duplicate accession number found at row ${duplicateIndex + 2}`
                  );
                }

                // Determine database reference based on book type from CSV
                const currentBook = books[i];
                const refName = currentBook.bookType === "seminar" ? "seminar_books" : "books";
                
                await bookService.addBook(currentBook, refName);
                successful++;
                
                // Count by type
                if (currentBook.bookType === "seminar") {
                  seminarBooksCount++;
                } else {
                  libraryBooksCount++;
                }
              } catch (error) {
                failed++;
                const bookIdentifier = books[i]?.accessionNumber || `Row ${i + 2}`;
                errors.push(`${bookIdentifier}: ${error.message}`);
                console.error(`Upload error for book ${bookIdentifier}:`, error);
              }
              setProgress(((i + 1) / books.length) * 100);
            }

            setSummary({
              total: books.length,
              successful,
              failed,
              libraryBooksCount,
              seminarBooksCount,
              errors,
            });

            showSnackbar(
              `Uploaded ${successful} books successfully (${libraryBooksCount} library, ${seminarBooksCount} seminar)${
                failed > 0 ? `, ${failed} failed` : ""
              }`,
              failed > 0 ? "warning" : "success"
            );
            setUploading(false);
          } catch (error) {
            console.error("CSV processing error:", error);
            showSnackbar(error.message, "error");
            setUploading(false);
          }
        },
        error: (error) => {
          console.error("Error parsing CSV:", error);
          showSnackbar("Error parsing CSV file", "error");
          setUploading(false);
        },
      });
    } catch (error) {
      console.error("Error uploading books:", error);
      showSnackbar("Error uploading books", "error");
      setUploading(false);
    }
  };

  const createSampleCSVData = () => {
    const today = format(new Date(), "dd-MM-yyyy");

    // Header row
    const headers = [
      "ACCESSION_NUMBER",
      "BOOK_NAME",
      "AUTHOR_1",
      "AUTHOR_2",
      "AUTHOR_3",
      "PLACE",
      "PUBLISHER",
      "EDITION",
      "YEAR",
      "PRELIMINARY_PAGES",
      "CLASSIFICATION_NUMBER",
      "VOLUME",
      "TOTAL_PAGES",
      "LENGTH",
      "STOCK_QUANTITY",
      "ISBN",
      "COST",
      "BILLED_DATE",
      "BILLED_NUMBER",
      "LOCATION",
      "LANGUAGE",
      "CONDITION",
      "BOOK_SOURCE",
      "SUBJECT_CATEGORY",
      "BOOK_TYPE",
    ];

    // Sample data rows with mix of complete and partial data
    const sampleData = [
      [
        "BK0146161",
        "Clean Code: A Handbook of Agile Software",
        "Robert C. Martin",
        "Martin Fowler",
        "",
        "BOSTON",
        "Pearson Education",
        "1ST",
        "2023",
        "XVI",
        "004.21",
        "Vol-1",
        "464",
        "23 CM",
        "2",
        "978-0132350884",
        "599",
        today,
        "BILL/2024/BK0146161",
        "R-01,S-1",
        "english",
        "good",
        "BBSR",
        "computer_science",
        "library",
      ],
      [
        "SB0146162",
        "Advanced Mathematics for Engineers",
        "Dr. Smith",
        "",
        "",
        "NEW YORK",
        "Academic Press",
        "2ND",
        "2022",
        "XII",
        "510.15",
        "Vol-2",
        "320",
        "25 CM",
        "1",
        "978-0123456789",
        "750",
        today,
        "BILL/2024/SB0146162",
        "R-02,S-3",
        "english",
        "good",
        "DELHI",
        "mathematics",
        "seminar",
      ],
    ];

    return [headers, ...sampleData];
  };

  const handleDownloadTemplate = () => {
    const csvData = createSampleCSVData();
    const csvContent = csvData.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", "books_upload_template.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={3}>
          {/* Header */}
          <Box>
            <Typography variant="h4" gutterBottom>
              Upload Books
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Upload your books data using a CSV file. Make sure your file
              follows the required format.
            </Typography>
          </Box>

          <Divider />

          {/* File Upload Section */}
          <Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              <AlertTitle>CSV Format Requirements</AlertTitle>
              <Typography variant="body2">
                <strong>Required Fields:</strong>
                <br />
                • BOOK_NAME (e.g., "Clean Code: A Handbook of Agile Software")
                <br />
                • ACCESSION_NUMBER (e.g., "BK0146161")
                <br />
                • PUBLISHER (e.g., "Pearson Education")
                <br />
                • EDITION (e.g., "1ST")
                <br />
                • YEAR (e.g., "2023")
                <br />
                • TOTAL_PAGES (e.g., "464")
                <br />
                • LENGTH (e.g., "23 CM")
                <br />
                • STOCK_QUANTITY (defaults to 1 if not provided)
                <br />
                • ISBN (e.g., "978-0132350884")
                <br />
                • COST (e.g., "599")
                <br />
                • BILLED_NUMBER (e.g., "BILL/2024/BK0146161")
                <br />
                • BILLED_DATE (DD-MM-YYYY format, e.g., "15-02-2024")
                <br />
                • LOCATION (e.g., "R-01,S-1")
                <br />
                • LANGUAGE (e.g., "english", "odia", "others")
                <br />
                • CONDITION (e.g., "good", "damaged", "lost", "paid")
                <br />
                • BOOK_SOURCE (e.g., "BBSR")
                <br />
                • SUBJECT_CATEGORY (e.g., "computer_science", "mathematics",
                "physics")
                <br />
                • BOOK_TYPE (e.g., "library" or "seminar" - determines which database the book goes to)
                <br />
                <br />
                <strong>Optional Fields:</strong>
                <br />
                • AUTHOR_1, AUTHOR_2, AUTHOR_3 (e.g., "Robert C. Martin")
                <br />
                • PLACE (e.g., "BOSTON")
                <br />
                • PRELIMINARY_PAGES (e.g., "XVI")
                <br />
                • CLASSIFICATION_NUMBER (e.g., "004.21")
                <br />
                • VOLUME (e.g., "Vol-1")
                <br />
                <br />
                <strong>Note:</strong> Books will be automatically routed to Library Books or Seminar Books based on the BOOK_TYPE column. If BOOK_TYPE is "seminar", the book goes to Seminar Books; otherwise, it goes to Library Books.
              </Typography>
              <Link
                component="button"
                onClick={handleDownloadTemplate}
                underline="hover"
                sx={{
                  mt: 1,
                  display: "block",
                  color: "primary.main",
                  cursor: "pointer",
                }}
              >
                Download sample CSV template
              </Link>
            </Alert>

            <Stack direction="row" spacing={2} alignItems="center">
              <Button
                variant="contained"
                component="label"
                startIcon={<CloudUploadIcon />}
                disabled={uploading}
              >
                Select CSV File
                <input
                  type="file"
                  accept=".csv"
                  hidden
                  onChange={handleFileSelect}
                />
              </Button>
              <Box>
                <label>
                  <input
                    type="checkbox"
                    checked={seminarBook}
                    onChange={(e) => setSeminarBook(e.target.checked)}
                    disabled={uploading}
                    style={{ marginRight: 8 }}
                  />
                  Seminar Book
                </label>
              </Box>
              {selectedFile && (
                <>
                  <Typography variant="body2" color="text.secondary">
                    {selectedFile.name}
                  </Typography>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpload}
                    disabled={uploading}
                  >
                    Upload
                  </Button>
                </>
              )}
            </Stack>
          </Box>

          {/* Progress Section */}
          {uploading && (
            <Box>
              <LinearProgress variant="determinate" value={progress} />
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                sx={{ mt: 1 }}
              >
                {Math.round(progress)}% Complete
              </Typography>
            </Box>
          )}

          {/* Summary Section */}
          {summary && (
            <Box>
              <Alert
                severity={summary.failed > 0 ? "warning" : "success"}
                sx={{ mb: 2 }}
              >
                <AlertTitle>Upload Summary</AlertTitle>
                <Typography variant="body2">
                  Total Books: {summary.total}
                  <br />
                  Successfully Uploaded: {summary.successful}
                  <br />
                  • Library Books: {summary.libraryBooksCount || 0}
                  <br />
                  • Seminar Books: {summary.seminarBooksCount || 0}
                  <br />
                  Failed: {summary.failed}
                </Typography>
              </Alert>

              {summary.errors.length > 0 && (
                <Paper variant="outlined" sx={{ mt: 2, p: 2, maxHeight: 300, overflow: 'auto' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Error Details ({summary.errors.length} errors):
                  </Typography>
                  <List dense>
                    {summary.errors.slice(0, 50).map((error, index) => (
                      <ListItem key={index}>
                        <ListItemText
                          primary={error}
                          sx={{
                            "& .MuiListItemText-primary": {
                              fontSize: "0.875rem",
                              color: error.includes("Duplicate") ? "error.main" : "text.primary",
                            },
                          }}
                        />
                      </ListItem>
                    ))}
                    {summary.errors.length > 50 && (
                      <ListItem>
                        <ListItemText
                          primary={`... and ${summary.errors.length - 50} more errors`}
                          sx={{
                            "& .MuiListItemText-primary": {
                              fontSize: "0.875rem",
                              fontStyle: "italic",
                              color: "text.secondary",
                            },
                          }}
                        />
                      </ListItem>
                    )}
                  </List>
                </Paper>
              )}
            </Box>
          )}
        </Stack>
      </Paper>
    </Container>
  );
};

export default UploadBooks;
