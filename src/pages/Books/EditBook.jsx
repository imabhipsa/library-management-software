import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Paper,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import BookForm from "../../components/books/BookForm/BookForm";
import { bookService } from "../../services/bookService";
import useSnackbarStore from "../../store/useSnackbarStore";

const PRELIMINARY_PAGES = [
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
  "XIII",
  "XIV",
  "XV",
  "XVI",
  "XVII",
  "XVIII",
  "XIX",
  "XX",
];

const EditBook = ({ refName: propRefName }) => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { showSnackbar } = useSnackbarStore();

  // Determine refName from prop or route
  let refName = propRefName;
  if (!refName) {
    refName = location.pathname.startsWith("/seminar-books")
      ? "seminar_books"
      : "books";
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const bookData = await bookService.getBookById(id, refName);
        console.log("Fetched bookData:", bookData);

        if (!bookData) {
          setError("Book not found");
          return;
        }

        const formattedBookData = {
          accessionNumber: bookData.accessionNumber || "",
          name: bookData.name || "",
          authors: Array.isArray(bookData.authors)
            ? bookData.authors
            : typeof bookData.authors === "string"
            ? bookData.authors.split(",").map((a) => a.trim())
            : bookData.author
            ? [bookData.author]
            : [""],
          place: bookData.place || "",
          publisher: bookData.publisher || "",
          edition: bookData.edition || "",
          year: bookData.year || new Date().getFullYear(),
          preliminaryPages: bookData.preliminaryPages || "",
          classificationNumber: bookData.classificationNumber || "",
          volume: bookData.volume || "",
          totalPages: bookData.totalPages?.toString() || "",
          length: bookData.length?.toString() || "",
          stockQuantity: bookData.stockQuantity?.toString() || "1",
          isbn: bookData.isbn || "",
          cost: bookData.cost?.toString() || "",
          billedNumber: bookData.billedNumber || "",
          billedDate: bookData.billedDate
            ? new Date(bookData.billedDate).toISOString().split("T")[0]
            : "",
          language: bookData.language || "english",
          condition: bookData.condition || "good",
          location: bookData.location || "",
          bookSource: bookData.bookSource || "",
          subjectCategory: bookData.subjectCategory || "",
        };
        console.log("Formatted for form:", formattedBookData);

        setBook(formattedBookData);
      } catch (err) {
        console.error("Error in fetchData:", err);
        setError("Failed to fetch book details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, refName]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (bookData) => {
    try {
      setIsSubmitting(true);

      // Only require 'name' and 'accessionNumber'
      if (!bookData.name || !bookData.accessionNumber) {
        showSnackbar(
          `Missing required fields: ${[
            !bookData.name ? "name" : null,
            !bookData.accessionNumber ? "accessionNumber" : null,
          ]
            .filter(Boolean)
            .join(", ")}`,
          "error"
        );
        return;
      }

      // Format the data for database storage
      const formattedData = {
        accessionNumber: bookData.accessionNumber.trim(),
        name: bookData.name.trim(),
        authors: bookData.authors
          .map((author) => author.trim())
          .filter(Boolean),
        place: bookData.place.trim(),
        publisher: bookData.publisher.trim(),
        edition: bookData.edition.trim(),
        year: Number(bookData.year),
        preliminaryPages: bookData.preliminaryPages || null,
        classificationNumber: bookData.classificationNumber || "",
        volume: bookData.volume || "",
        totalPages: Number(bookData.totalPages),
        length: Number(bookData.length),
        stockQuantity: Number(bookData.stockQuantity),
        isbn: bookData.isbn.trim(),
        cost: Number(bookData.cost),
        billedNumber: bookData.billedNumber.trim(),
        billedDate: new Date(bookData.billedDate).toISOString(),
        location: bookData.location.trim(),
        language: bookData.language.trim(),
        condition: bookData.condition.trim(),
        bookSource: bookData.bookSource.trim(),
        subjectCategory: bookData.subjectCategory
          ? bookData.subjectCategory.trim().toLowerCase()
          : "",
        updatedAt: new Date().toISOString(),
      };

      // Additional validations
      if (!formattedData.edition) {
        showSnackbar("Edition is required", "error");
        return;
      }

      if (formattedData.year > new Date().getFullYear()) {
        showSnackbar("Publication year cannot be in the future", "error");
        return;
      }

      if (formattedData.stockQuantity < 1) {
        showSnackbar("Stock quantity must be at least 1", "error");
        return;
      }

      if (formattedData.cost < 0) {
        showSnackbar("Cost cannot be negative", "error");
        return;
      }

      // Block changing to an accession number already used by any other book
      // (library or seminar)
      const duplicates = await bookService.findDuplicateAccessionNumbers(
        [formattedData.accessionNumber],
        refName,
        id
      );
      if (duplicates.length > 0) {
        showSnackbar(
          `Accession number ${duplicates[0]} already exists. Please use a different accession number.`,
          "error"
        );
        return;
      }

      // Update the book
      await bookService.updateBook(id, formattedData, refName);
      showSnackbar("Book updated successfully", "success");
      if (refName === "seminar_books") {
        navigate("/seminar-books");
      } else {
        navigate("/books");
      }
    } catch (error) {
      console.error("Error updating book:", error);
      showSnackbar(error.message || "Failed to update book", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="200px"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert
          severity="error"
          sx={{
            mb: 2,
            boxShadow: 1,
            borderRadius: 1,
          }}
        >
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          fontWeight: "medium",
          color: "primary.main",
          borderBottom: "2px solid",
          borderColor: "primary.light",
          pb: 1,
        }}
      >
        Edit Book
      </Typography>

      <Paper
        elevation={3}
        sx={{
          p: 3,
          mt: 3,
          borderRadius: 2,
          background: "linear-gradient(to right bottom, #ffffff, #fafafa)",
        }}
      >
        <BookForm
          onSubmit={handleSubmit}
          initialData={book}
          preliminaryPages={PRELIMINARY_PAGES}
          isSubmitting={isSubmitting}
        />
      </Paper>
    </>
  );
};

export default EditBook;
