import React from "react";
import Box from "@mui/material/Box";

//Background and text colours for ticker badges; a ticker always gets the same.
const COLORS = [
  ["#1d3352", "#7cc4ff"],
  ["#2b2540", "#c9b8ff"],
  ["#1f3a2c", "#8ef0b4"],
  ["#3a2a1d", "#ffc98a"],
  ["#3a1d2a", "#ff9fbf"],
  ["#1d3a3a", "#7fe6e6"],
];

const colorsOf = (ticker = "") => {
  let hash = 0;
  for (const char of ticker) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
};

//A small square with the ticker, without the exchange (IWDA.AS -> IWDA).
const TickerBadge = ({ ticker, size = 36 }) => {
  const [bg, fg] = colorsOf(ticker);
  const label = (ticker || "?").split(/[.\-=^]/)[0].slice(0, 4).toUpperCase();
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${Math.round(size * 0.28)}px`,
        bgcolor: bg,
        color: fg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: label.length > 3 ? size * 0.28 : size * 0.33,
        letterSpacing: "0.02em",
      }}
    >
      {label}
    </Box>
  );
};

export default TickerBadge;
