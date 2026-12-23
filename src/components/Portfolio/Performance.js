import React from "react";
import { Box, Tooltip } from "@mui/material";
import Panel from "../Insights/Panel";

const formatEur = (value, sign = false) =>
  Number.isFinite(value)
    ? `${sign && value > 0 ? "+" : ""}${value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} €`
    : "N/A";
const formatPercent = (value) =>
  Number.isFinite(value) ? `${value > 0 ? "+" : ""}${value.toFixed(2)} %` : "N/A";
const colorOf = (value) =>
  !Number.isFinite(value) || value === 0
    ? "text.primary"
    : value > 0
    ? "secondary.main"
    : "error.main";

//A small heading for a group of rows.
const Section = ({ title, children }) => (
  <Box sx={{ "& + &": { mt: 2 } }}>
    <Box
      sx={{
        color: "text.secondary",
        fontSize: "0.7rem",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        mb: 0.5,
      }}
    >
      {title}
    </Box>
    <Box>{children}</Box>
  </Box>
);

//One figure: its name (with an explanation on hover) and its value.
//result: coloured green or red by its sign. total: drawn as a sum line.
const Row = ({ label, help, value, percent, result, total, note }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "baseline",
      gap: 1.5,
      py: total ? 1 : 0.7,
      mt: total ? 0.5 : 0,
      borderTop: total
        ? "1px solid rgba(194, 224, 255, 0.16)"
        : "1px solid rgba(194, 224, 255, 0.05)",
      "&:first-of-type": total ? null : { borderTop: "none" },
    }}
  >
    <Tooltip title={help || ""} placement="top-start" disableHoverListener={!help}>
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          fontSize: "0.85rem",
          fontWeight: total ? 600 : 400,
          color: total ? "text.primary" : "text.secondary",
          cursor: help ? "help" : "default",
        }}
      >
        {label}
        {note ? (
          <Box component="span" sx={{ display: "block", fontSize: "0.72rem", color: "text.secondary", fontWeight: 400 }}>
            {note}
          </Box>
        ) : null}
      </Box>
    </Tooltip>
    <Box sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
      <Box
        component="span"
        sx={{
          fontWeight: total ? 700 : 600,
          fontSize: total ? "0.95rem" : "0.875rem",
          color: result ? colorOf(value) : "text.primary",
        }}
      >
        {formatEur(value, result)}
      </Box>
      {percent !== undefined ? (
        <Box
          component="span"
          sx={{ ml: 1, fontSize: "0.8rem", fontWeight: 600, color: colorOf(percent) }}
        >
          {formatPercent(percent)}
        </Box>
      ) : null}
    </Box>
  </Box>
);

//All numbers are calculated on the server (utils/performance.js).
const Performance = (props) => {
  const p = props.performance;
  const year = new Date().getFullYear();

  //All assets count, cryptocurrency included.
  const pick = (field) => {
    const value = p[`${field}WithCrypto`] ?? p[field];
    return value === null || value === undefined ? undefined : Number(value);
  };
  const value = pick("value") || 0;
  const expenses = pick("expenses") || 0;
  const profit = pick("profit");
  const profitWithDividends = pick("profitWithDividends");
  const realizedProfit = pick("realizedProfit") ?? 0;
  const dividends = Number(p.dividends) || 0;
  const dividendsThisYear = Number(p.dividendsThisYear) || 0;
  const annual = pick("annualYield");
  const totalYieldWithDividends = pick("totalYieldWithDividends");
  //Only the shares still held.
  const openProfit = value - expenses;
  const openYield = expenses > 0 ? (openProfit / expenses) * 100 : undefined;

  return (
    <Panel
      title="Overall performance"
      collapsible
      defaultOpen
      storageKey="performance"
      summary={`Total ${formatEur(profitWithDividends, true)}`}
    >
      <Section title="Holdings">
        <Row
          label="Current value"
          value={value}
          help="What your holdings are worth at current prices."
        />
        <Row
          label="Cost of holdings"
          value={expenses}
          help="What you paid for the shares you still hold."
        />
        <Row
          label="Profit of holdings"
          value={openProfit}
          percent={openYield}
          result
          help="Current value minus cost of holdings: the profit on the shares you still hold, if sold now. Sales and dividends not included."
        />
      </Section>

      <Section title="How your total return adds up">
        <Row
          label="Profit of holdings"
          value={openProfit}
          result
          help="The profit on the shares you still hold."
        />
        <Row
          label="Profit from sales"
          value={realizedProfit}
          result
          help="Profit from all sales: sale price minus average purchase price."
        />
        <Row
          label="Dividends"
          value={dividends}
          result
          help="All dividends received."
        />
        <Row
          total
          label="Total return"
          value={profitWithDividends}
          percent={totalYieldWithDividends}
          result
          note={`${formatEur(profit, true)} · ${formatPercent(pick("totalYield"))} without dividends`}
          help="Everything together, compared to all you have invested, including what you sold."
        />
      </Section>

      <Section title={`This year`}>
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mt: 0.5 }}>
          {[
            {
              label: `Return in ${year}`,
              value: formatPercent(annual),
              color: colorOf(annual),
              help: "This year's gain, including dividends and profit from sales, compared to the value at the start of the year plus the money added this year. Money you add is not counted as gain.",
            },
            {
              label: `Dividends in ${year}`,
              value: formatEur(dividendsThisYear),
              color: "text.primary",
              help: "Dividends received this year.",
            },
          ].map((tile) => (
            <Tooltip key={tile.label} title={tile.help} placement="top">
              <Box
                sx={{
                  p: 1.25,
                  borderRadius: "12px",
                  border: "1px solid rgba(194, 224, 255, 0.08)",
                  bgcolor: "rgba(6, 17, 30, 0.35)",
                  minWidth: 0,
                }}
              >
                <Box sx={{ fontSize: "0.72rem", color: "text.secondary" }}>{tile.label}</Box>
                <Box sx={{ fontWeight: 700, fontSize: "1rem", color: tile.color, mt: 0.25, whiteSpace: "nowrap" }}>
                  {tile.value}
                </Box>
              </Box>
            </Tooltip>
          ))}
        </Box>
      </Section>
    </Panel>
  );
};

export default Performance;
