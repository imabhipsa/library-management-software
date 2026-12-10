import {
  get,
  limitToFirst,
  orderByKey,
  orderByChild,
  push,
  query,
  ref,
  remove,
  set,
  startAfter,
  update,
} from "firebase/database";
import { database } from "../config/firebase";
import { createMetadata, updateMetadata } from "../utils/metadata";

const BOOKS_REF = "books";
const DEFAULT_PAGE_SIZE = 50;

export const bookService = {
  async getBooks(
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
    lastKey = null,
    searchQuery = "",
    refName = BOOKS_REF
  ) {
    try {
      let booksQuery;
      let snapshot;

      // If there's a search query
      if (searchQuery.trim()) {
        // Get all books and filter client-side if search is active
        snapshot = await get(ref(database, refName));

        if (snapshot.exists()) {
          const books = [];
          snapshot.forEach((child) => {
            const book = { id: child.key, ...child.val() };
            const searchTerm = searchQuery.toLowerCase();

            // Client-side filtering for multiple fields
            if (
              book.name?.toLowerCase().includes(searchTerm) ||
              book.accessionNumber?.toLowerCase().includes(searchTerm) ||
              book.isbn?.toLowerCase().includes(searchTerm) ||
              book.publisher?.toLowerCase().includes(searchTerm) ||
              (Array.isArray(book.authors) &&
                book.authors.some((author) =>
                  author?.toLowerCase().includes(searchTerm)
                ))
            ) {
              books.push(book);
            }
          });

          // Handle pagination for search results
          const start = (page - 1) * pageSize;
          const end = start + pageSize;
          const paginatedBooks = books.slice(start, end);

          return {
            books: paginatedBooks,
            lastKey: null, // Not needed for search results
            totalCount: books.length,
            hasMore: books.length > end,
          };
        }
      }

      // If no search query or no search results, use regular pagination
      booksQuery = lastKey
        ? query(
            ref(database, refName),
            orderByKey(),
            startAfter(lastKey),
            limitToFirst(pageSize)
          )
        : query(ref(database, refName), orderByKey(), limitToFirst(pageSize));

      snapshot = await get(booksQuery);

      if (!snapshot.exists()) {
        return { books: [], lastKey: null, totalCount: 0, hasMore: false };
      }

      const books = [];
      let lastVisibleKey = null;

      snapshot.forEach((child) => {
        books.push({ id: child.key, ...child.val() });
        lastVisibleKey = child.key;
      });

      // Get total count only for non-search queries
      const totalSnapshot = await get(ref(database, refName));
      const totalCount = totalSnapshot.size;

      return {
        books,
        lastKey: lastVisibleKey,
        totalCount,
        hasMore: books.length === pageSize,
      };
    } catch (error) {
      console.error("Error fetching books:", error);
      throw error;
    }
  },

  async addBook(bookData, refName = BOOKS_REF) {
    const newBookRef = push(ref(database, refName));
    await set(newBookRef, {
      ...bookData,
      ...createMetadata({
        action: "create",
        type: "book",
      }),
    });
    return newBookRef.key;
  },

  /**
   * Returns accession numbers from `candidates` that already exist in either
   * library books or seminar books. Accession numbers must be unique across both.
   * Optionally exclude a book id from a specific collection (useful when editing).
   */
  async findDuplicateAccessionNumbers(
    candidates = [],
    excludeRefName = null,
    excludeBookId = null
  ) {
    try {
      const collections = [BOOKS_REF, "seminar_books"];
      const existing = new Set();

      await Promise.all(
        collections.map(async (collection) => {
          const snapshot = await get(ref(database, collection));
          if (!snapshot.exists()) return;

          snapshot.forEach((child) => {
            if (
              excludeBookId &&
              excludeRefName === collection &&
              child.key === excludeBookId
            ) {
              return;
            }
            const accession = child.val()?.accessionNumber;
            if (accession != null && String(accession).trim() !== "") {
              existing.add(String(accession).trim());
            }
          });
        })
      );

      const seen = new Set();
      const duplicates = [];
      for (const candidate of candidates) {
        const normalized = String(candidate).trim();
        if (!normalized || seen.has(normalized)) continue;
        seen.add(normalized);
        if (existing.has(normalized)) {
          duplicates.push(normalized);
        }
      }
      return duplicates;
    } catch (error) {
      console.error("Error checking accession numbers:", error);
      throw error;
    }
  },

  async updateBook(id, bookData, refName = BOOKS_REF) {
    await update(ref(database, `${refName}/${id}`), {
      ...bookData,
      ...updateMetadata({
        action: "update",
        type: "book",
      }),
    });
  },

  async deleteBook(id, refName = BOOKS_REF) {
    await remove(ref(database, `${refName}/${id}`));
  },

  async getBookById(id, refName = BOOKS_REF) {
    const bookRef = ref(database, `${refName}/${id}`);
    try {
      const snapshot = await get(bookRef);
      if (!snapshot.exists()) return null;

      const book = { id: snapshot.key, ...snapshot.val() };

      // Format authors consistently
      return {
        ...book,
        authors: Array.isArray(book.authors)
          ? book.authors.join(", ")
          : book.authors || "Unknown",
      };
    } catch (error) {
      console.error("Error fetching book:", error);
      throw error;
    }
  },
  async deleteAllBooks(refName = BOOKS_REF) {
    const booksRef = ref(database, refName);
    await remove(booksRef);
  },

  async deleteBooksByCategory(category, refName = BOOKS_REF) {
    try {
      // Get all books
      const snapshot = await get(ref(database, refName));
      if (!snapshot.exists()) return 0;

      const updates = {};
      let deleteCount = 0;

      // Find books matching the category and mark them for deletion
      snapshot.forEach((child) => {
        const book = child.val();
        const bookCategory = (book.subjectCategory || "").toLowerCase();
        const targetCategory = category.toLowerCase().replace(/\s+/g, "_");
        
        if (bookCategory === targetCategory) {
          updates[child.key] = null; // null means delete in Firebase
          deleteCount++;
        }
      });

      // Perform bulk update (deletion)
      if (Object.keys(updates).length > 0) {
        await update(ref(database, refName), updates);
      }

      return deleteCount;
    } catch (error) {
      console.error("Error deleting books by category:", error);
      throw error;
    }
  },

  async getBookConditionsCount() {
    const snapshot = await get(ref(database, BOOKS_REF));
    if (!snapshot.exists()) return {};

    const conditionCounts = {};
    snapshot.forEach((child) => {
      const book = child.val();
      const condition = book.condition || "unknown";
      conditionCounts[condition] = (conditionCounts[condition] || 0) + 1;
    });
    return conditionCounts;
  },

  async getBookCategoryCount() {
    const snapshot = await get(ref(database, BOOKS_REF));
    if (!snapshot.exists()) return {};

    const categoryCounts = {};
    snapshot.forEach((child) => {
      const book = child.val();
      const category = (book.subjectCategory || "Uncategorized")
        .trim()
        .toLowerCase();
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });
    return categoryCounts;
  },

  async getCategoryConditionMatrix() {
    const snapshot = await get(ref(database, BOOKS_REF));
    if (!snapshot.exists()) return [];

    const matrix = {};
    const allConditions = new Set();

    snapshot.forEach((child) => {
      const book = child.val();
      const category = (book.subjectCategory || "Uncategorized").trim();
      const condition = (book.condition || "Unknown").trim();
      const catKey = category.charAt(0).toUpperCase() + category.slice(1);
      const condKey = condition.charAt(0).toUpperCase() + condition.slice(1);
      allConditions.add(condKey);
      if (!matrix[catKey]) matrix[catKey] = { category: catKey };
      matrix[catKey][condKey] = (matrix[catKey][condKey] || 0) + 1;
    });

    // Ensure all categories have all conditions as keys (fill missing with 0)
    const condList = Array.from(allConditions);
    Object.values(matrix).forEach((row) => {
      condList.forEach((cond) => {
        if (!(cond in row)) row[cond] = 0;
      });
    });

    return Object.values(matrix);
  },

  async getAllBooks(refName = BOOKS_REF) {
    try {
      const snapshot = await get(ref(database, refName));
      if (!snapshot.exists()) return [];
      
      const books = [];
      snapshot.forEach((child) => {
        const book = { id: child.key, ...child.val() };
        books.push(book);
      });
      
      return books;
    } catch (error) {
      console.error("Error fetching all books:", error);
      throw error;
    }
  },

  async getBooksByFilters({
    category = "",
    dateFrom = "",
    dateTo = "",
    limit = 1000,
    refName = BOOKS_REF,
  }) {
    // Only filter by createdAt in Firebase, then filter by category in JS (Firebase limitation)
    let booksQuery = query(ref(database, refName), orderByKey());
    if (dateFrom || dateTo) {
      booksQuery = query(ref(database, refName), orderByChild("createdAt"));
    }
    let snapshot = await get(booksQuery);
    if (!snapshot.exists()) return [];
    let books = [];
    snapshot.forEach((child) => {
      const book = { id: child.key, ...child.val() };
      books.push(book);
    });
    if (dateFrom) {
      books = books.filter(
        (b) => b.createdAt && new Date(b.createdAt) >= new Date(dateFrom)
      );
    }
    if (dateTo) {
      books = books.filter(
        (b) => b.createdAt && new Date(b.createdAt) <= new Date(dateTo)
      );
    }
    if (category) {
      books = books.filter(
        (b) =>
          (b.subjectCategory || "").toLowerCase() === category.toLowerCase()
      );
    }
    if (limit) {
      books = books.slice(0, limit);
    }
    return books;
  },
};
