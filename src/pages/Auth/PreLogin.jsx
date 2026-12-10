import { Box, Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const PreLogin = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundImage: 'url("/library.jpeg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          zIndex: 1
        }
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          color: 'white'
        }}
      >
        <Box
          component="img"
          src="/nimapara-logo.png"
          alt="Nimapara College Logo"
          sx={{
            width: 'auto',
            height: '150px',
            mb: 4
          }}
        />
        <Typography
          variant="h2"
          component="h1"
          sx={{
            mb: 2,
            fontWeight: 600,
            fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4rem' },
            textShadow: '3px 3px 6px rgba(0,0,0,0.7)',
            color: '#ffffff',
            fontFamily: '"Times New Roman", Times, serif',
            letterSpacing: '0.02em',
            textTransform: 'uppercase'
          }}
        >
          Nimapara Autonomous College
        </Typography>
        <Typography
          variant="h4"
          sx={{
            mb: 1,
            fontWeight: 600,
            fontSize: { xs: '1.8rem', sm: '2.2rem', md: '2.5rem' },
            textShadow: '2px 2px 4px rgba(0,0,0,0.7)',
            color: '#ffffff',
            fontFamily: 'Georgia, "Times New Roman", serif',
            letterSpacing: '0.03em'
          }}
        >
          Library Management System
        
        </Typography>
        <Typography
  variant="subtitle1"
  sx={{
    mb: 6,
    color: '#ffffff',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: { xs: '1rem', sm: '1.1rem' },
    textShadow: '1px 1px 3px rgba(0,0,0,0.6)',
    letterSpacing: '0.5px'
  }}
>
  Designed and Developed by Xappsoft Technologies.
</Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/login')}
          sx={{
            px: 6,
            py: 1.5,
            fontSize: '1.2rem',
            backgroundColor: 'primary.main',
            '&:hover': {
              backgroundColor: 'primary.dark'
            }
          }}
        >
          Login
        </Button>
      </Container>
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          py: 3,
          textAlign: 'center',
          color: 'white'
        }}
      >
        <Typography variant="body2">
          © {currentYear} Xappsoft Technologies. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default PreLogin;