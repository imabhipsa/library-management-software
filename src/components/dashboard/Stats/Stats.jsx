import {
  AccessTime,
  Book,
  LibraryBooks,
  People,
  Warning,
  Person,
  MenuBook, // new icon for Seminar Books
} from "@mui/icons-material";
import { Grid, Paper, Typography } from "@mui/material";
import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { database } from "../../../config/firebase";

const StatCard = ({ title, value, icon: Icon, color }) => (
  <Paper sx={{ p: 2 }}>
    <Grid container spacing={2} alignItems="center">
      <Grid item>
        <Icon sx={{ fontSize: 40, color }} />
      </Grid>
      <Grid item>
        <Typography variant="h6" component="div">
          {title}
        </Typography>
        <Typography variant="h4" component="div">
          {value}
        </Typography>
      </Grid>
    </Grid>
  </Paper>
);

const Stats = () => {
  const [availableBooks, setAvailableBooks] = useState(0);
  const [registeredUsers, setRegisteredUsers] = useState(0);
  const [pendingReturns, setPendingReturns] = useState(0);
  const [borrowedBooks, setBorrowedBooks] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [libraryBooks, setLibraryBooks] = useState(0);
  const [seminarBooks, setSeminarBooks] = useState(0);

  // Calculate total books as sum of library and seminar books
  const totalBooks = libraryBooks + seminarBooks;

  useEffect(() => {
    const booksRef = ref(database, "books");
    const seminarBooksRef = ref(database, "seminar_books");
    const usersRef = ref(database, "users");
    const issuedRef = ref(database, "issuedBooks");
    const studentsRef = ref(database, "students");

    let currentLibraryBooks = 0;
    let currentSeminarBooks = 0;
    let currentPendingReturns = 0;

    // Fetch library books data
    onValue(booksRef, (snapshot) => {
      const books = snapshot.val();
      if (books) {
        const allBooks = Object.values(books);
        currentLibraryBooks = allBooks.length;
        setLibraryBooks(currentLibraryBooks);
        setAvailableBooks(currentLibraryBooks + currentSeminarBooks - currentPendingReturns);
      } else {
        currentLibraryBooks = 0;
        setLibraryBooks(0);
        setAvailableBooks(currentSeminarBooks - currentPendingReturns);
      }
    });

    // Fetch seminar books data
    onValue(seminarBooksRef, (snapshot) => {
      const books = snapshot.val();
      if (books) {
        const allBooks = Object.values(books);
        currentSeminarBooks = allBooks.length;
        setSeminarBooks(currentSeminarBooks);
        setAvailableBooks(currentLibraryBooks + currentSeminarBooks - currentPendingReturns);
      } else {
        currentSeminarBooks = 0;
        setSeminarBooks(0);
        setAvailableBooks(currentLibraryBooks - currentPendingReturns);
      }
    });

    // Fetch issued books (Borrowed & Pending)
    onValue(issuedRef, (snapshot) => {
      const issued = snapshot.val();
      const issuedList = issued ? Object.values(issued) : [];
      setBorrowedBooks(issuedList.length);
      currentPendingReturns = issuedList.filter(
        (book) => book.status === "Issued"
      ).length;
      setPendingReturns(currentPendingReturns);
      setAvailableBooks(currentLibraryBooks + currentSeminarBooks - currentPendingReturns);
    });

    // Fetch registered users
    onValue(usersRef, (snapshot) => {
      const users = snapshot.val();
      setRegisteredUsers(users ? Object.keys(users).length : 0);
    });

    // Fetch total students
    onValue(studentsRef, (snapshot) => {
      const students = snapshot.val();
      setTotalStudents(students ? Object.keys(students).length : 0);
    });
  }, []);

  const stats = [
    { title: "Total Books", value: totalBooks, icon: LibraryBooks, color: "primary.main" },
    { title: "Available Books", value: availableBooks, icon: Book, color: "success.main" },
    { title: "Library Books", value: libraryBooks, icon: LibraryBooks, color: "info.main" },
    { title: "Seminar Books", value: seminarBooks, icon: MenuBook, color: "secondary.main" },
    { title: "Registered Users", value: registeredUsers, icon: People, color: "info.main" },
    { title: "Pending Returns", value: pendingReturns, icon: Warning, color: "warning.main" },
    { title: "Borrowed Books", value: borrowedBooks, icon: AccessTime, color: "secondary.main" },
    { title: "Total Students", value: totalStudents, icon: Person, color: "info.main" },
  ];

  return (
    <Grid container spacing={3}>
      {stats.map((stat) => (
        <Grid item xs={12} sm={6} md={3} key={stat.title}>
          <StatCard {...stat} />
        </Grid>
      ))}
    </Grid>
  );
};

export default Stats;
