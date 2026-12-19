import { Box, Typography, Divider, Button } from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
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
              startIcon={<FileDownloadIcon />}
              onClick={exportCsv}
            >
              Export CSV
            </Button>
          ) : null}
        </Box>
        <Divider />
        <ImportDialog open={isImporting} onClose={() => setIsImporting(false)} />
        <YearlySummary transactions={transactions} />
        {rows?.length ? <TransactionsTable rows={rows} /> : null}
      </Box>
    </>
  );
};

export default TransactionsList;
