import { Alert, Box, Typography, Divider, Button } from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import HistoryIcon from "@mui/icons-material/History";
import axios from "axios";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import ImportDialog from "./ImportDialog";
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
  const { transactions } = useSelector((state) => state.transactionsList);
  const [isImporting, setIsImporting] = useState(false);
  const [rebuild, setRebuild] = useState({});
  const { userInfo } = useSelector((state) => state.userLogin);

  //Past months valued again from all transactions, for example after adding
  //older transactions by hand.
  const rebuildHistory = async () => {
    if (
      !window.confirm(
        "Recalculate the portfolio history from your transactions? Every past month is valued again at that month's prices, and the history kept so far is replaced."
      )
    )
      return;
    setRebuild({ loading: true });
    try {
      const { data } = await axios.post(
        "/api/portfolio/history/rebuild",
        {},
        { headers: { Authorization: `Bearer ${userInfo?.token}` } }
      );
      setRebuild({
        message: `History recalculated: ${data.months} month(s)${data.from ? ` from ${data.from}` : ""}.${data.missing.length ? ` No past prices for ${data.missing.join(", ")}: valued at cost.` : ""}`,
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
        _id: id,
      } = tr;
      const isDividend = type === "Dividend";
      return {
        name: asset?.name,
        ticker: asset?.ticker,
        currency: asset?.currency,
        date: date,
        //Shown in the table, and sorts by date.
        day: new Date(date).toISOString().slice(0, 10),
        type: type,
        sharesAmount: amount,
        expense: expense,
        expenseInEur: expenseInEur,
        total: isDividend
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
              onClick={rebuildHistory}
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
        <YearlySummary transactions={transactions} />
        {rows?.length ? <TransactionsTable rows={rows} /> : null}
      </Box>
    </>
  );
};

export default TransactionsList;
