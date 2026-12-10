import { useState, useEffect } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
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
  Stack
} from '@mui/material'
import { PersonAdd as PersonAddIcon } from '@mui/icons-material'
import RegisterForm from '../../components/auth/RegisterForm/RegisterForm'
import { useAuth } from '../../hooks/useAuth'

const Register = () => {
  const navigate = useNavigate()
  const { register, loading, checkAuthentication } = useAuth()
  const [error, setError] = useState(null)

  useEffect(() => {
    if (checkAuthentication()) {
      navigate('/', { replace: true })
    }
  }, [navigate, checkAuthentication])

  const handleSubmit = async (data) => {
    try {
      await register({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        role: data.role,
      })
      navigate('/login', { 
        state: { 
          message: 'Registration successful! Please login to continue.' 
        } 
      })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%)',
        py: 12,
      }}
    >
      <Container component="main" maxWidth="sm">
        <Paper
          elevation={24}
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderRadius: 2,
            bgcolor: 'rgba(255, 255, 255, 0.95)',
          }}
        >
          <Avatar
            sx={{
              m: 1,
              bgcolor: 'secondary.main',
              width: 56,
              height: 56,
              boxShadow: 3,
            }}
          >
            <PersonAddIcon sx={{ fontSize: 32 }} />
          </Avatar>

          <Typography component="h1" variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
            Create Account
          </Typography>

          <Typography color="text.secondary" align="center" sx={{ mb: 3 }}>
            Join our library management system
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2, width: '100%' }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <RegisterForm onSubmit={handleSubmit} />
          )}

          <Divider sx={{ my: 3, width: '100%' }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          <Stack spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
              Already have an account?
            </Typography>
            <Link
              component={RouterLink}
              to="/login"
              variant="body2"
              sx={{
                textDecoration: 'none',
                color: 'primary.main',
                fontWeight: 500,
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}
            >
              Sign in here
            </Link>
          </Stack>
        </Paper>
      </Container>
    </Box>
  )
}

export default Register 