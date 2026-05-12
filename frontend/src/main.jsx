import React from 'react'
import ReactDOM from 'react-dom/client'
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import App from './App'
import { ThemeProvider } from './contexts/ThemeContext'
import './styles/theme.css'

const muiTheme = createTheme()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MuiThemeProvider theme={muiTheme}>
      <CssBaseline />
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </MuiThemeProvider>
  </React.StrictMode>,
)
