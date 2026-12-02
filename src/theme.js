import { createTheme } from '@mui/material/styles';

// Mirrors the ERP UI design tokens (erp-ui/src/css/erp-theme.css)
const theme = createTheme({
  palette: {
    primary: { main: '#8B4513', light: '#A0522D', dark: '#654321', contrastText: '#ffffff' },
    secondary: { main: '#D2691E', light: '#FFF8DC', dark: '#B8860B', contrastText: '#ffffff' },
    success: { main: '#2E7D32' },
    warning: { main: '#F57C00' },
    error: { main: '#D32F2F' },
    info: { main: '#1976D2' },
    background: { default: '#fafafa', paper: '#ffffff' },
    text: { primary: '#1a1a1a', secondary: '#424242' },
    divider: '#e0e0e0',
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: 14,
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: { backgroundColor: '#ffffff', color: '#1a1a1a', borderBottom: '1px solid #e0e0e0' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: '1px solid #e0e0e0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', borderRadius: 10 },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
  },
});

export default theme;
