import React from "react";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

//A card that explains one thing a user can do, with its buttons below.
//step: number shown in a circle; done: shows a tick and dims the card.
const GuideCard = ({ icon, step, title, text, done, children, sx }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        background: theme.palette.customGradientBackground,
        border: "1px solid",
        borderColor: done ? "rgba(0, 245, 159, 0.35)" : "rgba(255, 255, 255, 0.08)",
        borderRadius: "10px",
        p: 2.5,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1,
        opacity: done ? 0.75 : 1,
        ...sx,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        {done ? (
          <CheckCircleIcon color="secondary" sx={{ fontSize: 34 }} />
        ) : step !== undefined ? (
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              border: "2px solid",
              borderColor: "secondary.main",
              color: "secondary.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {step}
          </Box>
        ) : (
          <Box sx={{ color: "secondary.main", display: "flex" }}>{icon}</Box>
        )}
        <Typography variant="h6" color="text.primary" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        {step !== undefined && icon && !done ? (
          <Box sx={{ ml: "auto", color: "secondary.main", display: "flex", opacity: 0.8 }}>
            {icon}
          </Box>
        ) : null}
      </Box>
      {text ? (
        <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
          {text}
        </Typography>
      ) : null}
      {children ? (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
          {children}
        </Box>
      ) : null}
    </Box>
  );
};

export default GuideCard;
