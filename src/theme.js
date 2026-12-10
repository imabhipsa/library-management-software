import { createTheme } from '@mui/material/styles';
import { red, blueGrey, deepPurple, amber } from '@mui/material/colors';

const theme = createTheme({
  palette: {
    primary: {
      main: deepPurple[700],
    },
    secondary: {
      main: amber[600],
    },
    error: {
      main: red.A400,
    },
    background: {
      default: '#f0f4f8',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      color: deepPurple[800],
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
      color: blueGrey[800],
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
    },
    body1: {
      fontSize: '1rem',
      color: '#555',
    },
  },
  shape: {
    borderRadius: 10,
  },
  shadows: Array(25).fill('none').map((_, index) => {
    if (index === 0) return 'none';
    return `0px ${index * 2}px ${index * 3}px rgba(0, 0, 0, 0.1)`;
  }),
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          textTransform: 'none',
          boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
        },
      },
    },
  },
});

export default theme; 