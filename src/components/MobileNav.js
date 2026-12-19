import React from "react";
import Box from "@mui/material/Box";
import { Link, useLocation } from "react-router-dom";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddIcon from "@mui/icons-material/Add";

const ITEMS = [
  { label: "Home", to: "/", Icon: DashboardOutlinedIcon },
  { label: "Activity", to: "/transactions", Icon: ReceiptLongOutlinedIcon },
  null,
  { label: "Insights", to: "/insights", Icon: InsightsOutlinedIcon },
  { label: "Watchlist", to: "/watchlist", Icon: VisibilityOutlinedIcon },
];

//The bottom tab bar on phones, with a button in the middle to add an asset.
export const MOBILE_NAV_HEIGHT = 72;

const MobileNav = () => {
  const { pathname } = useLocation();
  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        display: { xs: "flex", md: "none" },
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1100,
        height: MOBILE_NAV_HEIGHT,
        pb: "env(safe-area-inset-bottom)",
        justifyContent: "space-around",
        alignItems: "center",
        bgcolor: "rgba(10,25,41,0.96)",
        backdropFilter: "blur(8px)",
        borderTop: "1px solid rgba(194,224,255,0.08)",
      }}
    >
      {ITEMS.map((item) =>
        item ? (
          <Box
            key={item.to}
            component={Link}
            to={item.to}
            aria-current={pathname === item.to ? "page" : undefined}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.25,
              minWidth: 60,
              py: 0.75,
              fontSize: "0.7rem",
              textDecoration: "none",
              color: pathname === item.to ? "secondary.main" : "text.secondary",
            }}
          >
            <item.Icon fontSize="small" />
            {item.label}
          </Box>
        ) : (
          <Box
            key="add"
            component={Link}
            to="/?add=asset"
            aria-label="Add asset"
            sx={{
              width: 54,
              height: 54,
              mt: -3.5,
              borderRadius: "18px",
              bgcolor: "secondary.main",
              color: "#04121f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 24px rgba(0,245,159,0.35)",
            }}
          >
            <AddIcon />
          </Box>
        )
      )}
    </Box>
  );
};

export default MobileNav;
