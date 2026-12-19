import React, { useState } from "react";
import { CardContent, Typography, Divider, Box, Tooltip } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import PercentIcon from "@mui/icons-material/Percent";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";

const formatEur = (value) =>
  Number.isFinite(value) ? `${value.toFixed(2)} EUR` : "N/A";
const formatPercent = (value) =>
  Number.isFinite(value) ? `${value.toFixed(2)} %` : "N/A";

const Figure = ({ icon: Icon, label, value, help, positive }) => (
  <Grid item lg={6} xs={6}>
    <Tooltip title={help || ""} placement="top" arrow>
      <ListItem disablePadding>
        <ListItemIcon>
          <Icon
            sx={{
              color:
                positive === undefined
                  ? "secondary.main"
                  : positive
                  ? "secondary.main"
                  : "error.main",
            }}
          />
        </ListItemIcon>
        <ListItemText
          primary={label}
          secondary={value}
          primaryTypographyProps={{ variant: "h6" }}
          secondaryTypographyProps={{ variant: "h5" }}
        />
      </ListItem>
    </Tooltip>
  </Grid>
);

//All numbers are calculated on the server (utils/performance.js).
const Performance = (props) => {
  const p = props.performance;
  const [showCrypto, setShowCrypto] = useState(false);
  const theme = useTheme();

  //Values with or without cryptocurrency.
  const pick = (field) => {
    const value = p[showCrypto ? `${field}WithCrypto` : field];
    return value === null || value === undefined ? undefined : Number(value);
  };
  const value = Number(showCrypto ? p.valueWithCrypto : p.value) || 0;
  const expenses = Number(showCrypto ? p.expensesWithCrypto : p.expenses) || 0;
  const profit = pick("profit");
  const profitWithDividends = pick("profitWithDividends");
  const realizedProfit = pick("realizedProfit") ?? 0;
  const dividends = Number(p.dividends) || 0;
  const dividendsThisYear = Number(p.dividendsThisYear) || 0;
  //Only the shares still held.
  const openProfit = value - expenses;
  const openYield = expenses > 0 ? (openProfit / expenses) * 100 : undefined;

  return (
    <Box sx={{ margin: "5px" }}>
      <CardContent sx={{ p: 1 }}>
        <Typography variant="h5" color="text.primary" gutterBottom>
          Overall portfolio performance
        </Typography>
        <Divider />
      </CardContent>
      <Grid
        container
        spacing={1}
        sx={{
          background: theme.palette.customGradientBackground,
          borderRadius: "5px",
          margin: 0,
          p: 1,
          mt: "5px",
          width: "100%",
        }}
      >
        <Figure
          icon={AccountBalanceWalletIcon}
          label="Current value"
          value={formatEur(value)}
          help="What your holdings are worth at current prices."
        />
        <Figure
          icon={MonetizationOnIcon}
          label="Cost of holdings"
          value={formatEur(expenses)}
          positive={false}
          help="What you paid for the shares you still hold."
        />
        <Figure
          icon={MonetizationOnIcon}
          label="Profit of holdings"
          value={formatEur(openProfit)}
          positive={openProfit >= 0}
          help="Current value minus cost of holdings: the profit on the shares you still hold, if sold now. Sales and dividends not included."
        />
        <Figure
          icon={PercentIcon}
          label="Yield of holdings"
          value={formatPercent(openYield)}
          positive={openYield >= 0}
          help="Profit of holdings compared to their cost."
        />
        <Figure
          icon={MonetizationOnIcon}
          label="Total profit"
          value={formatEur(profit)}
          positive={profit >= 0}
          help="Value minus cost of holdings, plus profit from sales. Dividends not included."
        />
        <Figure
          icon={PercentIcon}
          label="Total yield"
          value={formatPercent(pick("totalYield"))}
          positive={pick("totalYield") >= 0}
          help="Total profit compared to everything you invested, including what you sold."
        />
        <Figure
          icon={MonetizationOnIcon}
          label="Incl. dividends"
          value={formatEur(profitWithDividends)}
          positive={profitWithDividends >= 0}
          help="Total profit plus all dividends received."
        />
        <Figure
          icon={PercentIcon}
          label="Yield incl. dividends"
          value={formatPercent(pick("totalYieldWithDividends"))}
          positive={pick("totalYieldWithDividends") >= 0}
          help="Total profit plus dividends, compared to everything you invested."
        />
        <Figure
          icon={PercentIcon}
          label={`Return in ${new Date().getFullYear()}`}
          value={formatPercent(pick("annualYield"))}
          positive={pick("annualYield") >= 0}
          help="This year's gain, including dividends and profit from sales, compared to the value at the start of the year plus the money added this year. Money you add is not counted as gain."
        />
        <Figure
          icon={MonetizationOnIcon}
          label="Profit from sales"
          value={formatEur(realizedProfit)}
          positive={realizedProfit >= 0}
          help="Profit from all sales: sale price minus average purchase price."
        />
        <Figure
          icon={MonetizationOnIcon}
          label="Total dividends"
          value={formatEur(dividends)}
          help={`All dividends received. This year: ${dividendsThisYear.toFixed(
            2
          )} EUR.`}
        />
        <Grid item lg={6} xs={6}>
          <FormGroup>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  color="secondary"
                  checked={showCrypto}
                  onChange={() => setShowCrypto(!showCrypto)}
                />
              }
              label={
                <Typography variant="h6">Include cryptocurrency</Typography>
              }
            />
          </FormGroup>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Performance;
