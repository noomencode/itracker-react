import * as React from "react";
import { BrowserRouter as Router, Route } from "react-router-dom";
import { Routes } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Header from "./components/Header";
import "@fontsource/montserrat";
import CssBaseline from "@mui/material/CssBaseline";
import HomeScreen from "./screens/HomeScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import WatchlistScreen from "./screens/WatchlistScreen";
import TransactionsScreen from "./screens/TransactionsScreen";
import InsightsScreen from "./screens/InsightsScreen";
import PrivateRoute from "./components/PrivateRoute";
import ProfileScreen from "./screens/ProfileScreen";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#0A1929",
      //dark: "#fb5d89",
      500: "#455c79",
      contrastText: "#FFF",
    },
    error: { main: "#fb5d89" },
    secondary: {
      main: "#00f59f",
    },
    background: {
      default: "#0A1929",
      paper: "#111e31",
      //paper: "#001E3C",
    },
    divider: "rgba(194, 224, 255, 0.08)",
    text: {
      primary: "#fff",
      secondary: "#B2BAC2",
    },
    //Panels and cards.
    customGradientBackground: "linear-gradient(180deg, #13253b 0%, #0f1f33 100%)",
    cardBorder: "1px solid rgba(194, 224, 255, 0.08)",
  },
  shape: { borderRadius: 12 },
  typography: {
    //Inter for text and numbers (digits line up), Montserrat for headings.
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
    h6: {
      fontSize: "0.8rem",
    },
    h5: {
      fontFamily: "Montserrat, Inter, sans-serif",
      fontSize: "1rem",
      fontWeight: 600,
    },
    h4: {
      fontFamily: "Montserrat, Inter, sans-serif",
      fontSize: "1.4rem",
      fontWeight: 700,
    },
    h3: {
      fontFamily: "Montserrat, Inter, sans-serif",
      fontSize: "1.6rem",
      fontWeight: 700,
    },
    span: {
      fontSize: "0.9rem",
      fontWeight: "100",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontVariantNumeric: "tabular-nums",
          background:
            "radial-gradient(1200px 500px at 70% -10%, rgba(0,245,159,0.07), rgba(10,25,41,0) 60%), #0A1929",
          backgroundAttachment: "fixed",
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600, borderRadius: 10 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: "1px solid rgba(194, 224, 255, 0.07)", padding: "12px 10px" },
        head: {
          color: "#B2BAC2",
          fontSize: "0.72rem",
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&.MuiTableRow-hover:hover": { backgroundColor: "rgba(0, 245, 159, 0.04)" },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        standardSuccess: {
          backgroundColor: "#009c7a",
          color: "#fff",
        },
        standardError: {
          backgroundColor: "#fb5d89",
          color: "#fff",
        },
      },
    },
    // MuiInputLabel: {
    //   styleOverrides: {
    //     // root: {
    //     //   color: "#FFF",
    //     // },
    //   },
    // },
    MuiInputBase: {
      styleOverrides: {
        input: { background: "#0A1929" },
      },
    },
    //The page keeps space for its scrollbar (index.css), so dialogs and
    //menus must not add padding for it, which would shift the page.
    MuiModal: { defaultProps: { disableScrollLock: true } },
    MuiDialog: { defaultProps: { disableScrollLock: true } },
    MuiPopover: { defaultProps: { disableScrollLock: true } },
    MuiMenu: { defaultProps: { disableScrollLock: true } },
  },
});

function App() {
  return (
    <Router>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Header />
        <Routes>
          <Route exact path="/login" element={<LoginScreen />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <HomeScreen />
              </PrivateRoute>
            }
          />
          <Route exact path="/signup" element={<RegisterScreen />} />
          <Route
            path="/watchlist"
            element={
              <PrivateRoute>
                <WatchlistScreen />
              </PrivateRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <PrivateRoute>
                <TransactionsScreen />
              </PrivateRoute>
            }
          />
          <Route
            path="/insights"
            element={
              <PrivateRoute>
                <InsightsScreen />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfileScreen />
              </PrivateRoute>
            }
          />
        </Routes>
      </ThemeProvider>
    </Router>
  );
}

export default App;
