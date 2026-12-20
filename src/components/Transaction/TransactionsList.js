import { Alert, Box, Typography, Divider, Button, Grid } from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import GuideCard from "../Guide/GuideCard";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import HistoryIcon from "@mui/icons-material/History";
import axios from "axios";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import ImportDialog from "./ImportDialog";
import ConfirmationDialog from "../ConfirmationDialog";
import TransactionsTable from "./TransactionsTable";
import YearlySummary from "./YearlySummary";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getTransactions } from "../../actions/transactionActions";
import {
  transactionsCsv,
  downloadText,
} from "../../utilities/transactionReports";

const TransactionsList = () => {
  const dispatch = useDispatch();
  const { transactions, loading } = useSelector(
    (state) => state.transactionsList
  );
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showTips, setShowTips] = useState(
    () => localStorage.getItem("transactionTipsHidden") !== "true"
  );
  const hideTips = () => {
    localStorage.setItem("transactionTipsHidden", "true");
    setShowTips(false);
  };

  //Links such as the dashboard's "Import CSV" open the import right away.
  useEffect(() => {
    if (searchParams.get("import") === "1") {
      setIsImporting(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [isImporting, setIsImporting] = useState(false);
  const [rebuild, setRebuild] = useState({});
  const { userInfo } = useSelector((state) => state.userLogin);

  //Past months valued again from all transactions, for example after adding
  //older transactions by hand.
  const [confirmRebuild, setConfirmRebuild] = useState(false);
  const rebuildHistory = async () => {
    setConfirmRebuild(false);
    setRebuild({ loading: true });
    try {
      const { data } = await axios.post(
        "/api/portfolio/history/rebuild",
        {},
        { headers: { Authorization: `Bearer ${userInfo?.token}` } }
      );
      setRebuild({
        message: `History recalculated: ${data.months} month(s)${data.from ? ` from ${data.from}` : ""}.${data.splitsAdded ? ` ${data.splitsAdded} stock split(s) added.` : ""}${data.splitProblems?.length ? ` Not changed: ${data.splitProblems.join("; ")}` : ""}${data.missing.length ? ` No past prices for ${data.missing.join(", ")}: valued at cost.` : ""}`,
        severity: data.missing.length ? "warning" : "success",
      });
      dispatch(getPortfolioAssets({ silent: true }));
    } catch (e) {
      setRebuild({
        message: e.response?.data?.message || e.message,
        severity: "error",
      });
    }
  };
  let rows;

  if (transactions?.length) {
    rows = transactions.map((tr, index) => {
      const {
        date,
        type,
        amount,
        expense,
        expenseInEur,
        price,
        profit,
        asset,
        ratio,
        _id: id,
      } = tr;
      const isDividend = type === "Dividend";
      //A split only changes the number of shares (added from Yahoo Finance).
      const isSplit = type === "Split";
      return {
        name: asset?.name,
        ticker: asset?.ticker,
        currency: asset?.currency,
        date: date,
        //Shown in the table, and sorts by date.
        day: new Date(date).toISOString().slice(0, 10),
        type: isSplit ? `Split ${ratio >= 1 ? `${+ratio.toFixed(4)}:1` : `1:${+(1 / ratio).toFixed(4)}`}` : type,
        sharesAmount: amount,
        expense: expense,
        expenseInEur: expenseInEur,
        total: isDividend || isSplit
          ? undefined
          : `${Number(expense).toFixed(2)} ${asset?.currency || ""}`,
        totalEur: isDividend ? profit : expenseInEur,
        price: price,
        profit: profit,
        key: index,
        id: id,
      };
    });
  }

  useEffect(() => {
    dispatch(getTransactions());
  }, [dispatch]);

  const exportCsv = () =>
    downloadText(
      transactionsCsv(transactions),
      `transactions-${new Date().toISOString().slice(0, 10)}.csv`
    );

  return (
    <>
      <Box>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography
            variant="h5"
            color="text.primary"
            gutterBottom
            sx={{ flexGrow: 1 }}
          >
            Transactions
          </Typography>
          <Button
            size="small"
            color="secondary"
            startIcon={<FileUploadIcon />}
            onClick={() => setIsImporting(true)}
          >
            Import CSV
          </Button>
          {transactions?.length ? (
            <Button
              size="small"
              color="secondary"
              startIcon={<HistoryIcon />}
              disabled={rebuild.loading}
              onClick={() => setConfirmRebuild(true)}
            >
              {rebuild.loading ? "Recalculating..." : "Recalculate history"}
            </Button>
          ) : null}
          {transactions?.length ? (
            <Button
              size="small"
              color="secondary"
              startIcon={<FileDownloadIcon />}
              onClick={exportCsv}
            >
              Export CSV
            </Button>
          ) : null}
        </Box>
        <Divider />
        {rebuild.message && (
          <Alert
            severity={rebuild.severity}
            sx={{ mt: 1 }}
            onClose={() => setRebuild({})}
          >
            {rebuild.message}
          </Alert>
        )}
        <ImportDialog open={isImporting} onClose={() => setIsImporting(false)} />
        <ConfirmationDialog
          dialogOpen={confirmRebuild}
          handleDialogClose={() => setConfirmRebuild(false)}
          handleConfirm={rebuildHistory}
          destructive={false}
          title="Recalculate portfolio history?"
          description="Every past month is valued again from your transactions at that month's prices. The history kept so far is replaced."
          confirmLabel="Recalculate"
        />
        {!transactions?.length && !loading ? (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ textAlign: "center", my: 3 }}>
              <ReceiptLongIcon color="secondary" sx={{ fontSize: 56 }} />
              <Typography variant="h5" color="text.primary" sx={{ fontWeight: 700 }}>
                No transactions yet
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 680, mx: "auto", mt: 1 }}>
                Your purchases, sales and dividends are the base of every
                number in the app: your holdings, profit from sales, dividends
                and the return of each year. Add them in one of two ways.
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <GuideCard
                  icon={<FileUploadIcon />}
                  title="Import a statement"
                  text="Download the account statement (CSV) from your broker and upload it here. You can check every row and the matched assets before importing. Rows already in the app are skipped, so it is safe to import a file again or import overlapping files."
                >
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<FileUploadIcon />}
                    onClick={() => setIsImporting(true)}
                  >
                    Import CSV
                  </Button>
                </GuideCard>
              </Grid>
              <Grid item xs={12} md={6}>
                <GuideCard
                  icon={<AddCircleOutlineIcon />}
                  title="Add by hand"
                  text="On the dashboard, add an asset with its purchase date. To add a later purchase, sale or dividend, tick the asset in the asset list and click the + button."
                >
                  <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={<AddCircleOutlineIcon />}
                    onClick={() => navigate("/")}
                  >
                    Go to dashboard
                  </Button>
                </GuideCard>
              </Grid>
            </Grid>
          </Box>
        ) : null}
        {transactions?.length && showTips ? (
          <Alert severity="info" sx={{ mt: 1 }} onClose={hideTips}>
            Amounts are kept in EUR at the exchange rate of each transaction's
            day. A sale's profit is the amount received minus the average
            purchase price of the sold shares. Added older transactions? Click
            Recalculate history to update the value and return of past years.
          </Alert>
        ) : null}
        {transactions?.length ? <YearlySummary transactions={transactions} /> : null}
        {rows?.length ? <TransactionsTable rows={rows} /> : null}
      </Box>
    </>
  );
};

export default TransactionsList;
