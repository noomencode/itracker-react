import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { styled } from "@mui/material/styles";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Grid from "@mui/material/Grid";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import PercentIcon from "@mui/icons-material/Percent";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import { handleAssetDialog } from "../../actions/assetActions";
import { formatPrice } from "../../utilities/formatPrice";

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialogContent-root": {
    padding: theme.spacing(4),
    //maxWidth: "500px",
    //width: "400px",
  },
}));

const BootstrapDialogTitle = (props) => {
  const { children, onClose, ...other } = props;

  return (
    <DialogTitle sx={{ m: 0, p: 2 }} {...other}>
      {children}
      {onClose ? (
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      ) : null}
    </DialogTitle>
  );
};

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

  const profit = (sharesAmount * price - spent).toFixed(2);
  const sharesWorth = (price * sharesAmount).toFixed(2);
  //In EUR, so that it includes gains and losses from the exchange rate.
  const profitEur = sharesAmount * priceInEur - (spentInEur || 0);
  const totalReturnEur =
    profitEur + (realizedProfit || 0) + (dividends || 0);
  //Prices of SEK assets are converted to EUR by the server.
  const currency =
    !assetCurrency || assetCurrency === "SEK" ? "EUR" : assetCurrency;
  const avgPurchasePrice = sharesAmount
    ? formatPrice(spent / sharesAmount)
    : "N/A";

  const handleClose = () => {
    dispatch(handleAssetDialog(false, ticker));
  };

  const Item = (props) => {
    return (
      <ListItem disablePadding>
        {props.icon || null}
        <ListItemText
          primary={`${props.title}`}
          secondary={`${props.value}`}
          primaryTypographyProps={{ variant: "h6" }}
          secondaryTypographyProps={{ variant: "h5", color: props.color }}
        ></ListItemText>
      </ListItem>
    );
  };

  return (
    <>
      <BootstrapDialog
        onClose={handleClose}
        aria-labelledby="customized-dialog-title"
        open={dialog.dialogOpen}
        sx={{ textAlign: "center" }}
      >
        <BootstrapDialogTitle
          id="customized-dialog-title"
          onClose={handleClose}
          sx={{ fontWeight: 800, fontSize: "1.2em" }}
        >
          {name}
        </BootstrapDialogTitle>
        <DialogContent dividers>
          <Typography sx={{ fontWeight: 600, fontSize: 18 }}>
            Asset information
          </Typography>
          <DialogContent>
            <List>
              <Grid container spacing={1}>
                <Grid item lg={6} xs={6}>
                  <Item
                    title="Current price"
                    value={price}
                    icon={<MonetizationOnIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Current profit"
                    color={profit > 0 ? "secondary.main" : "error.main"}
                    value={`${profit} ${currency}`}
                    icon={
                      <MonetizationOnIcon
                        sx={{
                          mr: 1,
                          color: profit > 0 ? "secondary.main" : "error.main",
                        }}
                      />
                    }
                  />
                  <Item
                    title="Shares owned"
                    value={sharesAmount}
                    icon={<AccountBalanceWalletIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Total expenses"
                    icon={<MonetizationOnIcon sx={{ mr: 1 }} />}
                    value={`${spent} ${currency}`}
                  />
                </Grid>
                <Grid item lg={6} xs={6}>
                  <Item
                    title="Purchase price"
                    icon={<MonetizationOnIcon sx={{ mr: 1 }} />}
                    value={`${avgPurchasePrice} ${currency}`}
                  />
                  <Item
                    title="Daily change"
                    icon={
                      <PercentIcon
                        color={
                          dailyChange > 0 ? "secondary.main" : "error.main"
                        }
                        sx={{
                          mr: 1,
                          color:
                            dailyChange > 0 ? "secondary.main" : "error.main",
                        }}
                      />
                    }
                    color={dailyChange > 0 ? "secondary.main" : "error.main"}
                    value={`${Number(dailyChange || 0).toFixed(2)} %`}
                  />
                  <Item
                    title="Current value"
                    value={`${sharesWorth} ${currency}`}
                    icon={<AccountBalanceWalletIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Profit in EUR"
                    color={profitEur >= 0 ? "secondary.main" : "error.main"}
                    value={`${profitEur.toFixed(2)} EUR`}
                    icon={<AccountBalanceWalletIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Total return incl. sales & dividends"
                    color={
                      totalReturnEur >= 0 ? "secondary.main" : "error.main"
                    }
                    value={`${totalReturnEur.toFixed(2)} EUR`}
                    icon={<AccountBalanceWalletIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Profit from sales"
                    value={`${(realizedProfit || 0).toFixed(2)} EUR`}
                    icon={<AccountBalanceWalletIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Dividends received"
                    value={`${(dividends || 0).toFixed(2)} EUR`}
                    icon={<AccountBalanceWalletIcon sx={{ mr: 1 }} />}
                  />
                </Grid>
              </Grid>
            </List>
          </DialogContent>
          <Typography sx={{ fontWeight: 600, fontSize: 18 }}>
            Fundamentals and ratios
          </Typography>
          <DialogContent>
            <List>
              <Grid container spacing={1}>
                <Grid item lg={6} xs={6}>
                  <Item
                    title="Trailing P/E"
                    value={`${trailingPE || "N/A"}`}
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Price to Book"
                    value={`${priceToBook || "N/A"}`}
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Analyst rating"
                    value={`${averageAnalystRating || "N/A"}`}
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                </Grid>
                <Grid item lg={6} xs={6}>
                  <Item
                    title="52 week low"
                    value={`${fiftyTwoWeekLow || "N/A"}`}
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="52 week high"
                    value={`${fiftyTwoWeekHigh || "N/A"}`}
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Dividend yield"
                    value={`${
                      trailingAnnualDividendYield
                        ? `${(trailingAnnualDividendYield * 100).toFixed(2)} %`
                        : "N/A"
                    }`}
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                  <Item
                    title="Market cap"
                    value={
                      marketcap
                        ? new Intl.NumberFormat("en", {
                            notation: "compact",
                            maximumFractionDigits: 2,
                          }).format(marketcap)
                        : "N/A"
                    }
                    icon={<LeaderboardIcon sx={{ mr: 1 }} />}
                  />
                </Grid>
              </Grid>
            </List>
          </DialogContent>
        </DialogContent>
      </BootstrapDialog>
    </>
  );
}
