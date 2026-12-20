import React from "react";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

//The card of the sign-in, sign-up and password pages: an icon, a title and
//a short text over the form, with links under it.
const AuthCard = ({ icon, title, subtitle, children, footer }) => {
  const theme = useTheme();
  return (
    <Box
      component="main"
      sx={{
        display: "flex",
        justifyContent: "center",
        px: 2,
        pt: { xs: 3, sm: 8 },
        pb: 6,
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 420 }}>
        <Box
          sx={{
            background: theme.palette.customGradientBackground,
            border: theme.palette.cardBorder,
            borderRadius: "16px",
            boxShadow: "0 24px 64px rgba(0, 0, 0, 0.35)",
            p: { xs: 3, sm: 4 },
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "secondary.main",
              bgcolor: "rgba(0, 245, 159, 0.12)",
              border: "1px solid rgba(0, 245, 159, 0.25)",
              mb: 2,
            }}
          >
            {icon}
          </Box>
          <Typography component="h1" variant="h4" sx={{ fontSize: "1.5rem" }}>
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              {subtitle}
            </Typography>
          ) : null}
          <Box sx={{ mt: 3 }}>{children}</Box>
        </Box>
        {footer ? (
          <Box sx={{ mt: 2.5, textAlign: "center", color: "text.secondary", fontSize: "0.875rem" }}>
            {footer}
          </Box>
        ) : null}
      </Box>
    </Box>
  );
};

export default AuthCard;
