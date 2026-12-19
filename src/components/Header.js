import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logOut } from "../actions/userActions";
import NavRibbon from "./NavRibbon";
import MobileNav, { MOBILE_NAV_HEIGHT } from "./MobileNav";

const Header = () => {
  const { isAuthenticated, name } = useSelector(
    (state) => state.userLogin.userInfo
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logOut());
    navigate("/login");
  };

  return (
    <>
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1100,
          display: "flex",
          alignItems: "center",
          gap: 2,
          px: { xs: 2, md: 4 },
          py: { xs: 1.5, md: 2 },
          bgcolor: "rgba(10,25,41,0.85)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(194,224,255,0.08)",
        }}
      >
        <Box
          component={Link}
          to="/"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "text.primary",
            textDecoration: "none",
            flex: { md: "1 1 0" },
          }}
        >
          <AutoGraphIcon sx={{ color: "secondary.main" }} />
          <Typography
            component="span"
            sx={{
              fontFamily: "Montserrat, Inter, sans-serif",
              fontWeight: 700,
              letterSpacing: ".25rem",
              fontSize: "1.05rem",
            }}
          >
            investenzo
          </Typography>
        </Box>

        <Box sx={{ display: { xs: "none", md: "flex" }, justifyContent: "center" }}>
          {isAuthenticated ? <NavRibbon /> : null}
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 1,
            flex: "1 1 0",
          }}
        >
          {isAuthenticated ? (
            <>
              <Tooltip title="Profile">
                <Box
                  component={Link}
                  to="/profile"
                  aria-label="Profile"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    textDecoration: "none",
                    color: "text.primary",
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ fontWeight: 600, fontSize: "0.9rem", display: { xs: "none", sm: "inline" } }}
                  >
                    {name}
                  </Typography>
                  <Box
                    component="span"
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 999,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      color: "secondary.main",
                      bgcolor: "rgba(0,245,159,0.12)",
                      border: "1px solid rgba(0,245,159,0.4)",
                    }}
                  >
                    {(name || "?").trim().charAt(0).toUpperCase()}
                  </Box>
                </Box>
              </Tooltip>
              <Tooltip title="Sign out">
                <IconButton color="inherit" onClick={handleLogout} aria-label="Sign out">
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/login" endIcon={<LoginIcon />}>
              Sign in
            </Button>
          )}
        </Box>
      </Box>
      {isAuthenticated ? (
        <>
          <MobileNav />
          {/* Room for the bottom tab bar on phones. */}
          <style>{`@media (max-width: 899.95px) { body { padding-bottom: ${MOBILE_NAV_HEIGHT + 16}px; } }`}</style>
        </>
      ) : null}
    </>
  );
};

export default Header;
