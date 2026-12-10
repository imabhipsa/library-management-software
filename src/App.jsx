import { ThemeProvider } from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { useEffect } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import SnackbarComponent from "./components/SnackbarComponent";

// Layout Components
import Layout from "./components/common/Layout/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute/ProtectedRoute";

// Pages
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import AddBookcase from "./pages/Bookcases/AddBookcase";
import BookcasesList from "./pages/Bookcases/BookcasesList";
import EditBookcase from "./pages/Bookcases/EditBookcase";
import AddBook from "./pages/Books/AddBook";
import BookDetails from "./pages/Books/BookDetails";
import BooksList from "./pages/Books/BooksList";
import EditBook from "./pages/Books/EditBook";
import IssueBook from "./pages/Books/IssueBook";
import Dashboard from "./pages/Dashboard";
import FinesManagement from "./pages/Fines/FinesManagement";
import AddStudent from "./pages/Students/AddStudent";
import StudentDetails from "./pages/Students/StudentDetails";
import StudentsList from "./pages/Students/StudentsList";
import AddBranch from "./pages/Branches/AddBranch";
import BranchesList from "./pages/Branches/BranchesList";
import EditBranch from "./pages/Branches/EditBranch";
import IssuedBooks from "./pages/Books/IssuedBooks";
import UploadBooks from "./pages/Books/UploadBooks";
import BookAnalytics from "./pages/Analytics/BookAnalytics";
import StudentAnalytics from "./pages/Analytics/StudentAnalytics";
import FineAnalytics from "./pages/Analytics/FineAnalytics";
import EditStudent from "./pages/Students/EditStudent";
import SeminarBooksList from "./pages/Books/SeminarBooksList";
import BulkDeleteBooks from "./pages/Books/BulkDeleteBooks";

import { useAuth } from "./hooks/useAuth";
import theme from "./theme";
import PreLogin from "./pages/Auth/PreLogin";
import SeminarBooksAnalytics from "./pages/Analytics/SeminarBooksAnalytics";

function App() {
  const { isAuthenticated, initialize } = useAuth();

  useEffect(() => {
    const result = initialize();
    // Only call unsubscribe if it's a function
    return () => {
      if (typeof result === "function") {
        result();
      }
    };
  }, [initialize]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarComponent />
      <Router>
        {isAuthenticated ? (
          <Layout>
            <Routes>
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books"
                element={
                  <ProtectedRoute>
                    <BooksList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/add"
                element={
                  <ProtectedRoute>
                    <AddBook />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/issue"
                element={
                  <ProtectedRoute>
                    <IssueBook />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students"
                element={
                  <ProtectedRoute>
                    <StudentsList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students/add"
                element={
                  <ProtectedRoute>
                    <AddStudent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students/:id"
                element={
                  <ProtectedRoute>
                    <StudentDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/students/edit/:id"
                element={
                  <ProtectedRoute>
                    <EditStudent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/fines"
                element={
                  <ProtectedRoute>
                    <FinesManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookcases"
                element={
                  <ProtectedRoute>
                    <BookcasesList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookcases/add"
                element={
                  <ProtectedRoute>
                    <AddBookcase />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookcases/edit/:id"
                element={
                  <ProtectedRoute>
                    <EditBookcase />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/edit/:id"
                element={
                  <ProtectedRoute>
                    <EditBook />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/details/:id"
                element={
                  <ProtectedRoute>
                    <BookDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/branches"
                element={
                  <ProtectedRoute>
                    <BranchesList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/branches/add"
                element={
                  <ProtectedRoute>
                    <AddBranch />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/branches/edit/:id"
                element={
                  <ProtectedRoute>
                    <EditBranch />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/issued"
                element={
                  <ProtectedRoute>
                    <IssuedBooks />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/upload"
                element={
                  <ProtectedRoute>
                    <UploadBooks />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analytics/books"
                element={
                  <ProtectedRoute>
                    <BookAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analytics/students"
                element={
                  <ProtectedRoute>
                    <StudentAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analytics/fines"
                element={
                  <ProtectedRoute>
                    <FineAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seminar-books"
                element={
                  <ProtectedRoute>
                    <SeminarBooksList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seminar-books/details/:id"
                element={
                  <ProtectedRoute>
                    <BookDetails refName="seminar_books" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seminar-books/edit/:id"
                element={
                  <ProtectedRoute>
                    <EditBook refName="seminar_books" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/bulk-delete"
                element={
                  <ProtectedRoute>
                    <BulkDeleteBooks />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seminar-books/analytics"
                element={
                  <ProtectedRoute>
                    <SeminarBooksAnalytics />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Layout>
        ) : (
          <Routes>
            <Route path="/" element={<PreLogin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<PreLogin />} />
          </Routes>
        )}
      </Router>
    </ThemeProvider>
  );
}

export default App;
