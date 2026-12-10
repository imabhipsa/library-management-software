import { Paper, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import BookForm from "../../components/books/BookForm/BookForm";
import { bookService } from "../../services/bookService";
import { bookcaseService } from "../../services/bookcaseService";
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

const AddBook = () => {
  const [bookcases, setBookcases] = useState([]);
  const [error, setError] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showSnackbar } = useSnackbarStore();

  useEffect(() => {
    const fetchBookcases = async () => {
      try {
        const data = await bookcaseService.getBookcases();
        setBookcases(data);
      } catch (err) {
        setError("Failed to fetch bookcases.");
        console.error(err);
      }
    };
    fetchBookcases();
  }, []);

  const handleSubmit = async (bookData) => {
    try {
      setIsSubmitting(true);

      // ✅ Required fields
      const requiredFields = ["accessionNumber", "name", "stockQuantity"];
      const missingFields = requiredFields.filter((field) => !bookData[field]);
      if (missingFields.length > 0) {
        showSnackbar(
          `Missing required fields: ${missingFields.join(", ")}`,
          "error"
        );
        return;
      }

      // ✅ Convert accession number & stock quantity to numbers
      const startAccession = Number(bookData.accessionNumber);
      const quantity = Number(bookData.stockQuantity);

      if (isNaN(startAccession) || startAccession <= 0) {
        showSnackbar("Invalid accession number.", "error");
        return;
      }

      if (isNaN(quantity) || quantity < 1) {
        showSnackbar("Invalid stock quantity.", "error");
        return;
      }

      // ✅ Determine the database reference based on book type
      const refName = bookData.bookType === "seminar" ? "seminar_books" : "books";

      // ✅ Build the accession range that would be created
      const accessionNumbers = Array.from({ length: quantity }, (_, i) =>
        (startAccession + i).toString()
      );

      // ✅ Block if any accession number already exists in library or seminar books
      const duplicates = await bookService.findDuplicateAccessionNumbers(
        accessionNumbers
      );
      if (duplicates.length > 0) {
        const preview = duplicates.slice(0, 5).join(", ");
        const extra =
          duplicates.length > 5 ? ` and ${duplicates.length - 5} more` : "";
        showSnackbar(
          `Accession number(s) already exist: ${preview}${extra}. Please use a different accession number.`,
          "error"
        );
        return;
      }

      // ✅ Generate multiple books
      const booksToAdd = [];
      for (let i = 0; i < quantity; i++) {
        const accessionNumber = accessionNumbers[i];

        const formattedData = {
          accessionNumber,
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
          stockQuantity: 1, // ✅ Each individual book is counted separately
          isbn: bookData.isbn.trim(),
          cost: Number(bookData.cost),
          billedNumber: bookData.billedNumber.trim(),
          billedDate: bookData.billedDate
            ? new Date(bookData.billedDate).toISOString()
            : null,
          location: bookData.location.trim(),
          language: bookData.language?.trim() || "",
          condition: bookData.condition?.trim() || "",
          bookSource: bookData.bookSource.trim(),
          subjectCategory: bookData.subjectCategory
            ? bookData.subjectCategory.trim().toLowerCase()
            : "",
          status: "available",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          available: true,
          borrowedCount: 0,
        };

        booksToAdd.push(formattedData);
      }

      // ✅ Save each book entry to the appropriate DB
      for (const book of booksToAdd) {
        await bookService.addBook(book, refName);
      }

      const bookTypeLabel = bookData.bookType === "seminar" ? "Seminar" : "Library";
      showSnackbar(
        `${quantity} ${bookTypeLabel} book(s) added successfully with accession numbers ${startAccession} - ${
          startAccession + quantity - 1
        }`,
        "success"
      );

      // Reset the form after successful submission
      setResetKey((prev) => prev + 1);

    } catch (error) {
      console.error("Error adding books:", error);
      showSnackbar(error.message || "Error adding books!", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Add New Book
      </Typography>
      <Paper sx={{ p: 3 }}>
        <BookForm
          key={resetKey}
          onSubmit={handleSubmit}
          bookcases={bookcases}
          preliminaryPages={PRELIMINARY_PAGES}
          isSubmitting={isSubmitting}
        />
      </Paper>
    </>
  );
};

export default AddBook;
