import { database } from "../config/firebase";
import { ref, set, get, update, push, remove } from "firebase/database";
import { createMetadata, updateMetadata } from "../utils/metadata";

const ISSUE_BOOKS_REF = "issuedBooks";

export const issueBookService = {
  async issueBook(issueData) {
    const newIssueRef = push(ref(database, ISSUE_BOOKS_REF));

    // Calculate fine amount per day (e.g., $1 per day)
    const finePerDay = 1;

    await set(newIssueRef, {
      ...issueData,
      status: "Issued",
      finePerDay,
      ...createMetadata({
        action: "issue",
        type: "book",
      }),
    });

    // Update book stock
    const bookRef = ref(database, `books/${issueData.bookId}`);
    const bookSnapshot = await get(bookRef);
    const currentStock = bookSnapshot.val().stockQuantity;

    await update(bookRef, {
      stockQuantity: currentStock - 1,
    });

    return newIssueRef.key;
  },

  async returnBook(issueId) {
    try {
      // Get the issue record
      const issueSnapshot = await get(
        ref(database, `${ISSUE_BOOKS_REF}/${issueId}`)
      );
      if (!issueSnapshot.exists()) {
        throw new Error("Issue record not found");
      }

      const issueData = issueSnapshot.val();

      // Update the issue status
      await update(ref(database, `${ISSUE_BOOKS_REF}/${issueId}`), {
        status: "Returned",
        returnDate: new Date().toISOString(),
        ...updateMetadata({
          action: "return",
          type: "book",
        }),
      });

      // Update book stock
      const bookRef = ref(database, `books/${issueData.bookId}`);
      const bookSnapshot = await get(bookRef);

      if (!bookSnapshot.exists()) {
        throw new Error("Book not found");
      }

      const currentStock = bookSnapshot.val().stockQuantity;

      await update(bookRef, {
        stockQuantity: currentStock + 1,
        ...updateMetadata({
          action: "update",
          type: "book",
        }),
      });

      // Calculate fine if overdue
      const dueDate = new Date(issueData.dueDate);
      const returnDate = new Date();
      let fineAmount = 0;

      if (returnDate > dueDate) {
        const daysLate = Math.ceil(
          (returnDate - dueDate) / (1000 * 60 * 60 * 24)
        );
        fineAmount = daysLate * (issueData.finePerDay || 1); // Default to $1 per day if not set

        // Create fine record if there's a fine
        if (fineAmount > 0) {
          const fineRef = push(ref(database, "fines"));
          await set(fineRef, {
            issueId,
            bookId: issueData.bookId,
            bookName: issueData.bookName,
            studentId: issueData.studentId,
            studentName: issueData.studentName,
            dueDate: issueData.dueDate,
            returnDate: returnDate.toISOString(),
            daysLate,
            amount: fineAmount,
            status: "Pending",
            ...createMetadata({
              action: "create",
              type: "fine",
            }),
          });
        }
      }

      return {
        success: true,
        fineAmount,
        message:
          fineAmount > 0
            ? `Book returned with fine: $${fineAmount}`
            : "Book returned successfully",
      };
    } catch (error) {
      console.error("Error returning book:", error);
      throw error;
    }
  },

  async getIssuedBooks() {
    const snapshot = await get(ref(database, ISSUE_BOOKS_REF));
    if (!snapshot.exists()) return [];

    const issuedBooks = [];
    snapshot.forEach((child) => {
      issuedBooks.push({ id: child.key, ...child.val() });
    });
    return issuedBooks;
  },

  async getIssuedBooksByStudent(studentId) {
    const snapshot = await get(ref(database, ISSUE_BOOKS_REF));
    if (!snapshot.exists()) return [];

    const issuedBooks = [];
    snapshot.forEach((child) => {
      const book = child.val();
      if (book.studentId === studentId) {
        issuedBooks.push({ id: child.key, ...book });
      }
    });
    return issuedBooks;
  },

  async clearAllIssueRecords() {
    try {
      const issueBooksNodeRef = ref(database, ISSUE_BOOKS_REF);
      await remove(issueBooksNodeRef); // Use remove() to delete the entire node
      console.log("All issued book records have been deleted.");
      return {
        success: true,
        message: "All issue records cleared successfully",
      };
    } catch (error) {
      console.error("Error clearing all issue records:", error);
      throw new Error("Failed to clear all issue records");
    }
  },
};
