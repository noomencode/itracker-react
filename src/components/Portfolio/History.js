import React from "react";
import { Box, Tooltip } from "@mui/material";
import Panel from "../Insights/Panel";

const formatEur = (value) =>
  Number.isFinite(Number(value))
    ? `${Math.round(Number(value)).toLocaleString("en-US")} €`
    : "N/A";
const formatPercent = (value) => {
  const number = Number(value);
  if (value === null || value === undefined || !Number.isFinite(number)) return "N/A";
  return `${number > 0 ? "+" : ""}${number.toFixed(1)} %`;
};
const colorOf = (value) => {
  const number = Number(value);
  if (value === null || value === undefined || !Number.isFinite(number) || number === 0)
    return "text.secondary";
  return number > 0 ? "secondary.main" : "error.main";
};

//The portfolio at the end of each year, newest first. The current year shows
//its latest month.
const History = (props) => {
  const currentYear = new Date().getFullYear();
  const latestItemsByYear = Object.values(
    props.history.reduce((acc, item) => {
      if (
        !acc[item.year] ||
        new Date(item.date) > new Date(acc[item.year].date)
      ) {
        acc[item.year] = item;
      }
      return acc;
    }, {})
  );
  const years = latestItemsByYear.sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  const lastFullYear = years.find((y) => y.year < currentYear);

  return (
    <Panel
      title="Portfolio history"
      collapsible
      storageKey="history"
      summary={
        lastFullYear
          ? `${lastFullYear.year}: ${formatPercent(lastFullYear.annualYield)}`
          : null
      }
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "auto minmax(0, 1fr) auto",
          columnGap: 2,
          color: "text.secondary",
          fontSize: "0.7rem",
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          pb: 0.75,
          borderBottom: "1px solid rgba(194, 224, 255, 0.07)",
        }}
      >
        <Box sx={{ minWidth: 52 }}>Year</Box>
        <Box sx={{ textAlign: "right" }}>Value</Box>
        <Tooltip title="That year's gain, including dividends and profit from sales, compared to the value at its start plus the money added during it.">
          <Box sx={{ textAlign: "right", minWidth: 64, cursor: "help" }}>Return</Box>
        </Tooltip>
      </Box>
      {years.map((hist) => {
        const isCurrent = hist.year === currentYear;
        return (
          <Box
            key={hist.year ?? hist.date}
            sx={{
              display: "grid",
              gridTemplateColumns: "auto minmax(0, 1fr) auto",
              columnGap: 2,
              rowGap: 0.25,
              alignItems: "baseline",
              py: 1.1,
              "& + &": { borderTop: "1px solid rgba(194, 224, 255, 0.05)" },
            }}
          >
            <Box sx={{ minWidth: 52 }}>
              <Box sx={{ fontWeight: 600, fontSize: "0.9rem" }}>{hist.year}</Box>
              {isCurrent ? (
                <Box sx={{ color: "text.secondary", fontSize: "0.7rem" }}>so far</Box>
              ) : null}
            </Box>
            <Tooltip
              title={`Total return since the start: ${formatPercent(hist.yield)}`}
              placement="top"
            >
              <Box sx={{ textAlign: "right", fontWeight: 600, fontSize: "0.9rem", cursor: "default" }}>
                {formatEur(hist.worth)}
              </Box>
            </Tooltip>
            <Box
              sx={{
                textAlign: "right",
                minWidth: 64,
                fontWeight: 600,
                fontSize: "0.9rem",
                color: colorOf(hist.annualYield),
              }}
            >
              {formatPercent(hist.annualYield)}
            </Box>
            <Box
              sx={{
                gridColumn: "2 / 4",
                textAlign: "right",
                color: "text.secondary",
                fontSize: "0.75rem",
              }}
            >
              {`Cost ${formatEur(hist.expenses)} · Profit `}
              <Box component="span" sx={{ color: colorOf(hist.profit) }}>
                {formatEur(hist.profit)}
              </Box>
              {Number(hist.dividends) ? ` · Dividends ${formatEur(hist.dividends)}` : ""}
            </Box>
          </Box>
        );
      })}
    </Panel>
  );
};

export default History;
