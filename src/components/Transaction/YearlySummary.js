import React from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { yearlySummary } from "../../utilities/transactionReports";

const columns = [
  { id: "bought", label: "Bought", help: "Money spent on purchases." },
  { id: "sold", label: "Sold", help: "Money received from sales." },
  {
    id: "soldCost",
    label: "Cost of sold",
    help: "What the sold shares cost, at the average purchase price.",
  },
  {
    id: "realizedProfit",
    label: "Profit from sales",
    help: "Sold minus cost of sold.",
    colored: true,
  },
  { id: "dividends", label: "Dividends", help: "Dividends received." },
];

//Totals per year, for example for a tax return. All amounts in EUR.
const YearlySummary = ({ transactions }) => {
  const theme = useTheme();
  const years = yearlySummary(transactions);
  if (!years.length) return null;

  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="h5" color="text.primary" sx={{ mt: 1 }}>
        Yearly summary (EUR)
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Based on the transactions below. Holdings added without transactions
        are not included.
      </Typography>
      <TableContainer
        sx={{
          background: theme.palette.customGradientBackground,
          borderRadius: "5px",
        }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Year</TableCell>
              {columns.map((c) => (
                <Tooltip key={c.id} title={c.help} placement="top" arrow>
                  <TableCell align="right">{c.label}</TableCell>
                </Tooltip>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {years.map((y) => (
              <TableRow key={y.year}>
                <TableCell>{y.year}</TableCell>
                {columns.map((c) => (
                  <TableCell
                    key={c.id}
                    align="right"
                    sx={
                      c.colored && y[c.id] !== 0
                        ? {
                            color:
                              y[c.id] > 0 ? "secondary.main" : "error.main",
                          }
                        : undefined
                    }
                  >
                    {y[c.id].toFixed(2)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default YearlySummary;
