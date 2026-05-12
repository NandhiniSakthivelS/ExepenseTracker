import { createTheme } from '@mui/material/styles';

// Get CSS variables
const getCssVariable = (variable) => {
  if (typeof window !== 'undefined') {
    return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  }
  return '';
};

// Create MUI theme that uses CSS variables
const createAppTheme = (isDarkMode = false) => {
  // Force recalculation of CSS variables after theme change
  const root = document.documentElement;
  const darkBlue = getCssVariable('--dark-blue') || '#2d4059';
  const teal = getCssVariable('--teal') || '#00b8a9';
  const green = getCssVariable('--green') || '#08d9d6';
  const coral = getCssVariable('--coral') || '#ff2e63';
  const saffron = getCssVariable('--saffron') || '#FF9933';
  const navyBlue = getCssVariable('--navy-blue') || '#006BB7';
  const light = getCssVariable('--light') || '#eaeaea';
  const white = getCssVariable('--white') || '#ffffff';
  const gray = getCssVariable('--gray') || '#888888';
  const lightGray = getCssVariable('--light-gray') || '#f5f5f5';
  const darkGray = getCssVariable('--dark-gray') || '#333333';

  return createTheme({
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: {
        main: darkBlue,
        contrastText: white,
      },
      secondary: {
        main: teal,
        contrastText: white,
      },
      success: {
        main: green,
        contrastText: white,
      },
      error: {
        main: coral,
        contrastText: white,
      },
      warning: {
        main: saffron,
        contrastText: darkGray,
      },
      info: {
        main: navyBlue,
        contrastText: white,
      },
      background: {
        default: light,
        paper: white,
      },
      text: {
        primary: darkGray,
        secondary: gray,
      },
      divider: lightGray,
    },
    typography: {
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      h1: {
        fontWeight: 700,
      },
      h2: {
        fontWeight: 600,
      },
      h3: {
        fontWeight: 600,
      },
      h4: {
        fontWeight: 600,
      },
      h5: {
        fontWeight: 600,
      },
      h6: {
        fontWeight: 600,
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(0, 0, 0, 0.05)',
            transition: 'box-shadow 0.3s ease',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            },
          },
          contained: {
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: teal,
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: teal,
                borderWidth: 2,
              },
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: teal,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: teal,
              borderWidth: 2,
            },
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          root: {
            '& .MuiSwitch-switchBase.Mui-checked': {
              color: teal,
              '& + .MuiSwitch-track': {
                backgroundColor: teal,
              },
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            fontWeight: 500,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
    },
  });
};

export default createAppTheme;
