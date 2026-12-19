import React from "react";
import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import { useTheme } from "@mui/material/styles";

const formatEur = (value, sign = false) =>
  Number.isFinite(value)
    ? `${sign && value > 0 ? "+" : ""}${value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} €`
    : "N/A";
const formatPercent = (value, sign = true) =>
  Number.isFinite(value) ? `${sign && value > 0 ? "+" : ""}${value.toFixed(2)} %` : "N/A";
const colorOf = (value) =>
  !Number.isFinite(value) ? "text.primary" : value >= 0 ? "secondary.main" : "error.main";

const Tile = ({ label, value, color, note, help, highlight, children }) => {
  const theme = useTheme();
  return (
    <Tooltip title={help || ""} placement="top" disableHoverListener={!help}>
      <Box
        sx={{
          p: { xs: 1.75, md: 2.5 },
          borderRadius: "16px",
          minWidth: 0,
          background: highlight
            ? "linear-gradient(160deg, rgba(0,245,159,0.16), rgba(17,30,49,0.92) 55%)"
            : theme.palette.customGradientBackground,
          border: highlight ? "1px solid rgba(0,245,159,0.25)" : theme.palette.cardBorder,
        }}
      >
        <Box sx={{ color: "text.secondary", fontSize: "0.8rem" }}>{label}</Box>
        <Box
          sx={{
            fontSize: { xs: highlight ? "1.45rem" : "1.2rem", md: highlight ? "1.9rem" : "1.6rem" },
            fontWeight: 700,
            color,
            my: 0.5,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {value}
        </Box>
        {children}
        {note ? (
          <Box sx={{ color: "text.secondary", fontSize: "0.8rem" }}>{note}</Box>
        ) : null}
      </Box>
    </Tooltip>
  );
};

//The four most important figures, at the top of the dashboard.
const HeadlineStats = ({ performance: p, portfolio }) => {
  //All assets count, cryptocurrency included.
  const pick = (field) => {
    const value = p[`${field}WithCrypto`] ?? p[field];
    return value === null || value === undefined ? undefined : Number(value);
  };
  const value = pick("value") || 0;
  const previous = Number(p.valuePreviousClose) || 0;
  const todayAmount = previous ? value - previous : 0;
  const todayPercent = previous ? (todayAmount / previous) * 100 : 0;
  const profit = pick("profit");
  const annual = pick("annualYield");
  const dividends = Number(p.dividends) || 0;
  const dividendsThisYear = Number(p.dividendsThisYear) || 0;

  //When prices were last fetched.
  const priceTimes = (portfolio?.assets || [])
    .map((a) => new Date(a.asset?.updatedAt).getTime())
    .filter(Number.isFinite);
  const updated = priceTimes.length ? new Date(Math.max(...priceTimes)) : null;
  const updatedText = updated
    ? updated.toDateString() === new Date().toDateString()
      ? `today ${updated.toTimeString().slice(0, 5)}`
      : updated.toISOString().slice(0, 10)
    : null;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
        gap: { xs: 1.25, md: 2 },
        mb: { xs: 2, md: 2.5 },
      }}
    >
      <Tile
        highlight
        label="Portfolio value"
        value={formatEur(value)}
        help={updatedText ? `Prices updated ${updatedText}` : undefined}
      >
        <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap", fontSize: "0.8rem" }}>
          <Box
            component="span"
            sx={{
              px: 1,
              py: 0.25,
              borderRadius: 999,
              fontWeight: 600,
              color: colorOf(todayAmount),
              bgcolor: todayAmount >= 0 ? "rgba(0,245,159,0.15)" : "rgba(251,93,137,0.15)",
            }}
          >
            {`${todayAmount >= 0 ? "▲" : "▼"} ${Math.abs(todayPercent).toFixed(2)} %`}
          </Box>
          <Box component="span" sx={{ color: "text.secondary" }}>
            {`${formatEur(todayAmount, true)} today`}
          </Box>
        </Box>
      </Tile>
      <Tile
        label="Total profit"
        value={formatEur(profit, true)}
        color={colorOf(profit)}
        note={`${formatPercent(pick("totalYield"), false)} on everything invested`}
        help="Value minus cost of holdings, plus profit from sales. Dividends not included."
      />
      <Tile
        label={`Return in ${new Date().getFullYear()}`}
        value={formatPercent(annual)}
        color={colorOf(annual)}
        note="With dividends and sales"
        help="This year's gain, including dividends and profit from sales, compared to the value at the start of the year plus the money added this year."
      />
      <Tile
        label="Dividends"
        value={formatEur(dividends)}
        note={`${formatEur(dividendsThisYear)} this year`}
        help="All dividends received, after tax."
      />
    </Box>
  );
};

export default HeadlineStats;
