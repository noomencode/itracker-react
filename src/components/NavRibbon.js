import React from "react";
import Box from "@mui/material/Box";
import { Link, useLocation } from "react-router-dom";

export const NAV_ITEMS = [
  { label: "Dashboard", to: "/" },
  { label: "Transactions", to: "/transactions" },
  { label: "Insights", to: "/insights" },
  { label: "Watchlist", to: "/watchlist" },
];

//The main navigation as pills, for wider screens. Phones use MobileNav.
const NavRibbon = () => {
  const { pathname } = useLocation();
  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        display: "flex",
        gap: 0.5,
        p: 0.5,
        borderRadius: 999,
        bgcolor: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(194,224,255,0.08)",
      }}
    >
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        return (
          <Box
            key={item.to}
            component={Link}
            to={item.to}
            aria-current={active ? "page" : undefined}
            sx={{
              px: 2.25,
              py: 1,
              borderRadius: 999,
              fontSize: "0.875rem",
              fontWeight: active ? 600 : 500,
              textDecoration: "none",
              color: active ? "#04121f" : "text.secondary",
              bgcolor: active ? "secondary.main" : "transparent",
              transition: "background-color 0.15s, color 0.15s",
              "&:hover": active ? {} : { color: "text.primary", bgcolor: "rgba(255,255,255,0.05)" },
            }}
          >
            {item.label}
          </Box>
        );
      })}
    </Box>
  );
};

export default NavRibbon;
