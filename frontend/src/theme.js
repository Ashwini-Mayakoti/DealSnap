import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#FFB800',
      light: '#FFD060',
      dark: '#E09800',
      contrastText: '#0a0a0f',
    },
    secondary: {
      main: '#FF6B35',
      light: '#FF8C61',
      dark: '#E04A10',
    },
    background: {
      default: '#080810',
      paper: '#0f0f1a',
    },
    text: {
      primary: '#F0EDE8',
      secondary: '#9896A4',
    },
    success: { main: '#22C55E' },
    error: { main: '#EF4444' },
    divider: 'rgba(255,255,255,0.07)',
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: { fontFamily: '"Syne", sans-serif', fontWeight: 800 },
    h2: { fontFamily: '"Syne", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Syne", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontFamily: '"Syne", sans-serif',
          fontWeight: 600,
          letterSpacing: '0.01em',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #FFB800, #FF8C00)',
          color: '#0a0a0f',
          '&:hover': { background: 'linear-gradient(135deg, #FFD060, #FFB800)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: '#0f0f1a',
          border: '1px solid rgba(255,255,255,0.06)',
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
            '&:hover fieldset': { borderColor: 'rgba(255,184,0,0.4)' },
            '&.Mui-focused fieldset': { borderColor: '#FFB800' },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontFamily: '"DM Sans", sans-serif' },
      },
    },
  },
});

export default theme;
