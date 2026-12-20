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
        //Dark text reads better on the bright green.
        containedSecondary: {
          color: "#04121f",
          "&:hover": { backgroundColor: "#33f7b2" },
        },
        sizeLarge: { padding: "10px 22px", fontSize: "0.95rem" },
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
    //Tinted, with a coloured edge, instead of solid colour blocks.
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 10, alignItems: "center", fontSize: "0.875rem" },
        standardSuccess: {
          backgroundColor: "rgba(0, 245, 159, 0.08)",
          border: "1px solid rgba(0, 245, 159, 0.28)",
          color: "#c9ffe9",
          "& .MuiAlert-icon": { color: "#00f59f" },
        },
        standardError: {
          backgroundColor: "rgba(251, 93, 137, 0.08)",
          border: "1px solid rgba(251, 93, 137, 0.32)",
          color: "#ffd6e2",
          "& .MuiAlert-icon": { color: "#fb5d89" },
        },
        standardWarning: {
          backgroundColor: "rgba(255, 183, 77, 0.08)",
          border: "1px solid rgba(255, 183, 77, 0.3)",
          color: "#ffe6c2",
          "& .MuiAlert-icon": { color: "#ffb74d" },
        },
        standardInfo: {
          backgroundColor: "rgba(124, 196, 255, 0.07)",
          border: "1px solid rgba(124, 196, 255, 0.25)",
          color: "#d6ecff",
          "& .MuiAlert-icon": { color: "#7cc4ff" },
        },
      },
    },
    //Fields: dark fill, soft border, green when focused.
    MuiTextField: { defaultProps: { color: "secondary" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "rgba(6, 17, 30, 0.55)",
          transition: "border-color 120ms, background-color 120ms",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(194, 224, 255, 0.14)",
          },
          "&:hover:not(.Mui-disabled):not(.Mui-focused) .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(194, 224, 255, 0.3)",
          },
          "&.Mui-focused": { backgroundColor: "rgba(6, 17, 30, 0.8)" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 1 },
          "&.Mui-disabled": { backgroundColor: "rgba(6, 17, 30, 0.3)" },
        },
        input: {
          "&:-webkit-autofill": {
            WebkitBoxShadow: "0 0 0 100px #0b1a2b inset",
            borderRadius: "inherit",
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { color: "#B2BAC2" } },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { marginLeft: 2, marginRight: 2 } },
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: { color: "#8a96a3", "& .MuiTypography-root": { fontSize: "0.85rem" } },
      },
    },
    //Two or three choices side by side, like Buy and Sell.
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          color: "#B2BAC2",
          borderColor: "rgba(194, 224, 255, 0.14)",
          "&.Mui-selected": {
            color: "#00f59f",
            backgroundColor: "rgba(0, 245, 159, 0.12)",
            "&:hover": { backgroundColor: "rgba(0, 245, 159, 0.18)" },
          },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { backgroundColor: "rgba(6, 17, 30, 0.55)", borderRadius: 10 },
        grouped: { borderRadius: 10 },
      },
    },
    //Menus and drop-down lists.
    MuiPopover: {
      defaultProps: { disableScrollLock: true },
      styleOverrides: {
        paper: {
          backgroundColor: "#13253b",
          border: "1px solid rgba(194, 224, 255, 0.1)",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          backgroundColor: "#13253b",
          border: "1px solid rgba(194, 224, 255, 0.1)",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: "0.9rem",
          "&.Mui-selected": { backgroundColor: "rgba(0, 245, 159, 0.1)" },
        },
      },
    },
    //Dialogs are cards like the rest of the app, over a blurred page.
    MuiDialog: {
      defaultProps: { disableScrollLock: true },
      styleOverrides: {
        paper: {
          background: "linear-gradient(180deg, #14273e 0%, #0f1f33 100%)",
          border: "1px solid rgba(194, 224, 255, 0.1)",
          borderRadius: 16,
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.55)",
        },
        paperFullScreen: { borderRadius: 0, border: "none" },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          "&:not(.MuiBackdrop-invisible)": {
            backgroundColor: "rgba(3, 10, 19, 0.72)",
            backdropFilter: "blur(3px)",
          },
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: "Montserrat, Inter, sans-serif",
          fontSize: "1.1rem",
          fontWeight: 700,
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        dividers: { borderColor: "rgba(194, 224, 255, 0.08)" },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: { padding: "14px 24px 20px", gap: 8, "& > :not(style) ~ :not(style)": { marginLeft: 0 } },
      },
    },
    //The page keeps space for its scrollbar (index.css), so dialogs and
    //menus must not add padding for it, which would shift the page.
    //(MuiDialog and MuiPopover set it above.)
    MuiModal: { defaultProps: { disableScrollLock: true } },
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
