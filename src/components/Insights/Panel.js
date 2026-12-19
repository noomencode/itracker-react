import React from "react";
import { Box, Tooltip, Typography } from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useTheme } from "@mui/material/styles";

//A titled section of the insights page, with an optional help text.
const Panel = ({ title, help, action, children }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        background: theme.palette.customGradientBackground,
        border: theme.palette.cardBorder,
        borderRadius: "16px",
        p: 2.5,
        mb: 1,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, flexWrap: "wrap" }}>
        <Typography variant="h5" color="text.primary">
          {title}
        </Typography>
        {help ? (
          <Tooltip title={help}>
            <HelpOutlineIcon fontSize="small" sx={{ color: "text.secondary" }} />
          </Tooltip>
        ) : null}
        <Box sx={{ flexGrow: 1 }} />
        {action}
      </Box>
      {children}
    </Box>
  );
};

export default Panel;
