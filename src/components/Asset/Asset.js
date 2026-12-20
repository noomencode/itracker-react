import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Typography } from "@mui/material";
import { handleAssetDialog } from "../../actions/assetActions";
import { formatPrice } from "../../utilities/formatPrice";
import AppDialog, { DialogSection } from "../AppDialog";
import TickerBadge from "../TickerBadge";

const signColor = (value) =>
  !Number.isFinite(Number(value)) || Number(value) === 0
    ? "text.primary"
    : Number(value) > 0
    ? "secondary.main"
    : "error.main";
const money = (value, currency, sign = false) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "N/A";
  const text = number.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign && number > 0 ? "+" : ""}${text} ${currency}`;
};

//One figure: a label and its value.
const Stat = ({ label, value, color, highlight }) => (
  <Box
    sx={{
      p: 1.5,
      borderRadius: "12px",
      minWidth: 0,
      border: highlight ? "1px solid rgba(0,245,159,0.25)" : "1px solid rgba(194, 224, 255, 0.08)",
      background: highlight
        ? "linear-gradient(160deg, rgba(0,245,159,0.12), rgba(17,30,49,0.6) 60%)"
        : "rgba(6, 17, 30, 0.35)",
    }}
  >
    <Typography sx={{ color: "text.secondary", fontSize: "0.75rem" }}>{label}</Typography>
    <Typography
      sx={{
        fontWeight: 700,
        fontSize: "1.05rem",
        color: color || "text.primary",
        mt: 0.25,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {value}
    </Typography>
  </Box>
);

const StatGrid = ({ children }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))" },
      gap: 1,
    }}
  >
    {children}
  </Box>
);

//The details of one holding, opened from the asset list.
export default function AssetDialog({ ticker }) {
  const dispatch = useDispatch();
  const assetDialog = useSelector((state) => state.assetDialog);
  const { dialog } = assetDialog;
  const portfolioAssets = useSelector(
    (state) => state.portfolioList.portfolioAssets
  );
  const { assets } = portfolioAssets[0];
  const selectedAsset = assets.filter(function (el) {
    return el.ticker === ticker;
  });

  const {
    name,
    sharesAmount,
    spent,
    spentInEur,
    profit: dividends,
    realizedProfit,
  } = selectedAsset[0];
  const {
    price,
    priceInEur,
    trailingPE,
    dailyChange,
    priceToBook,
    fiftyTwoWeekLow,
    fiftyTwoWeekHigh,
    trailingAnnualDividendYield,
    currency: assetCurrency,
    averageAnalystRating,
    marketcap,
  } = selectedAsset[0].asset;

  const profit = sharesAmount * price - spent;
  const sharesWorth = price * sharesAmount;
  //In EUR, so that it includes gains and losses from the exchange rate.
  const profitEur = sharesAmount * priceInEur - (spentInEur || 0);
  const totalReturnEur =
    profitEur + (realizedProfit || 0) + (dividends || 0);
  //Prices of SEK assets are converted to EUR by the server.
  const currency =
    !assetCurrency || assetCurrency === "SEK" ? "EUR" : assetCurrency;
  const avgPurchasePrice = sharesAmount
    ? `${formatPrice(spent / sharesAmount)} ${currency}`
    : "N/A";
  const change = Number(dailyChange || 0);

  const handleClose = () => {
    dispatch(handleAssetDialog(false, ticker));
  };

  const fundamentals = [
    ["Trailing P/E", trailingPE ? Number(trailingPE).toFixed(2) : "N/A"],
    ["Price to book", priceToBook ? Number(priceToBook).toFixed(2) : "N/A"],
    [
      "Dividend yield",
      trailingAnnualDividendYield
        ? `${(trailingAnnualDividendYield * 100).toFixed(2)} %`
        : "N/A",
    ],
    ["52 week low", fiftyTwoWeekLow ? formatPrice(fiftyTwoWeekLow) : "N/A"],
    ["52 week high", fiftyTwoWeekHigh ? formatPrice(fiftyTwoWeekHigh) : "N/A"],
    [
      "Market cap",
      marketcap
        ? new Intl.NumberFormat("en", {
            notation: "compact",
            maximumFractionDigits: 2,
          }).format(marketcap)
        : "N/A",
    ],
    ["Analyst rating", averageAnalystRating || "N/A"],
  ];

  return (
    <AppDialog
      open={Boolean(dialog.dialogOpen)}
      onClose={handleClose}
      maxWidth="sm"
      tone="plain"
      icon={<TickerBadge ticker={ticker} size={42} />}
      title={name}
      subtitle={
        <>
          <Box component="span">{ticker}</Box>
          <Box component="span" sx={{ color: "text.primary", fontWeight: 600 }}>
            {`${formatPrice(price)} ${currency}`}
          </Box>
          <Box component="span" sx={{ color: signColor(change), fontWeight: 600 }}>
            {`${change > 0 ? "+" : ""}${change.toFixed(2)} % today`}
          </Box>
        </>
      }
    >
      <DialogSection title="Your position">
        <StatGrid>
          <Stat label="Current value" value={money(sharesWorth, currency)} highlight />
          <Stat label="Profit" value={money(profit, currency, true)} color={signColor(profit)} />
          <Stat label="Profit in EUR" value={money(profitEur, "EUR", true)} color={signColor(profitEur)} />
          <Stat label="Shares owned" value={Number(sharesAmount).toLocaleString("en-US", { maximumFractionDigits: 6 })} />
          <Stat label="Average purchase price" value={avgPurchasePrice} />
          <Stat label="Amount invested" value={money(spent, currency)} />
        </StatGrid>
      </DialogSection>
      <DialogSection title="Total return incl. sales and dividends">
        <StatGrid>
          <Stat label="Total return" value={money(totalReturnEur, "EUR", true)} color={signColor(totalReturnEur)} highlight />
          <Stat label="Profit from sales" value={money(realizedProfit || 0, "EUR", true)} color={signColor(realizedProfit)} />
          <Stat label="Dividends received" value={money(dividends || 0, "EUR")} />
        </StatGrid>
      </DialogSection>
      <DialogSection title="Fundamentals and ratios">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            columnGap: 3,
          }}
        >
          {fundamentals.map(([label, value]) => (
            <Box
              key={label}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: 2,
                py: 0.9,
                borderBottom: "1px solid rgba(194, 224, 255, 0.06)",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, textAlign: "right" }}>
                {value}
              </Typography>
            </Box>
          ))}
        </Box>
      </DialogSection>
    </AppDialog>
  );
}
