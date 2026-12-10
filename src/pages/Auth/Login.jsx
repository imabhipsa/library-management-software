import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link as RouterLink } from "react-router-dom";
import {
  Container,
  Box,
  Avatar,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Link,
  Divider,
  Stack,
} from "@mui/material";
import { LockOutlined as LockOutlinedIcon } from "@mui/icons-material";
import LoginForm from "../../components/auth/LoginForm/LoginForm";
import { useAuth } from "../../hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, checkAuthentication } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    if (checkAuthentication()) {
      navigate("/", { replace: true });
    }
  }, [navigate, checkAuthentication]);

  const handleSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        backgroundImage:
          'url("https://www.nimaparalibrary.com/src/pages/Auth/image/library.jpeg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        py: 6,
        position: "relative",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.6)", // Darker overlay for better readability
          zIndex: 1,
        },
      }}
    >
      <Container
        component="main"
        maxWidth="xs"
        sx={{
          position: "relative",
          zIndex: 2,
        }}
      >
        <Paper
          elevation={24}
          sx={{
            p: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: 2,
            bgcolor: "rgba(255, 255, 255, 0.95)",
          }}
        >
          <Avatar
            sx={{
              m: 1,
              bgcolor: "secondary.main",
              width: 56,
              height: 56,
              boxShadow: 3,
            }}
          >
            <LockOutlinedIcon sx={{ fontSize: 32 }} />
          </Avatar>

          <Typography
            component="h1"
            variant="h4"
            sx={{ mb: 2, fontWeight: 600 }}
          >
            Welcome Back
          </Typography>

          <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
            Sign in to continue to Library Management System
          </Typography>

          {location.state?.message && (
            <Alert severity="success" sx={{ mb: 2, width: "100%" }}>
              {location.state.message}
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2, width: "100%" }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <LoginForm onSubmit={handleSubmit} />
          )}

          <Divider sx={{ my: 3, width: "100%" }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          <Stack spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              Don't have an account?
            </Typography>
            <Link
              component={RouterLink}
              to="/register"
              variant="body2"
              sx={{
                textDecoration: "none",
                color: "primary.main",
                fontWeight: 500,
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              Create an account
            </Link>
          </Stack>
        </Paper>
        <Copyright />
      </Container>
    </Box>
  );
};

export default Login;

// Copyright component
function Copyright() {
  return (
    <Typography
      variant="body2"
      align="center"
      sx={{
        mt: 4,
        fontSize: 13,
        color: "#fff",
        fontWeight: 700,
        textShadow: "0 1px 4px rgba(0,0,0,0.7)",
      }}
    >
      © {new Date().getFullYear()} Xappsoft Technologies. All rights reserved.
    </Typography>
  );
}
