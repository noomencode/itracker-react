import React, { useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { getTransactions } from "../../actions/transactionActions";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import AppDialog, { DialogSection } from "../AppDialog";

//Tables inside the dialog get a frame of their own.
const tableFrame = {
  borderRadius: "10px",
  border: "1px solid rgba(194, 224, 255, 0.08)",
  bgcolor: "rgba(6, 17, 30, 0.35)",
  "& .MuiTableCell-stickyHeader": { backgroundColor: "#11223a" },
};

//What each row status means, and whether the row is chosen at first.
const STATUS = {
  new: { label: "New", color: "success", chosen: true },
  imported: { label: "Imported before", color: "default" },
  exists: { label: "Already entered", color: "default" },
  included: { label: "In starting values", color: "warning" },
  problem: { label: "Needs a ticker", color: "error" },
  skipped: { label: "Not imported", color: "default" },
};
//Rows that can be chosen. Rows already in the app never are, so importing the
//same statement again adds nothing.
const CHOOSABLE = ["new", "included"];

const money = (value) =>
  value === undefined || value === null ? "" : Number(value).toFixed(2);

const ImportDialog = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);
  const [tickers, setTickers] = useState({});
  const [chosen, setChosen] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [rebuilt, setRebuilt] = useState(null);

  const config = { headers: { Authorization: `Bearer ${userInfo?.token}` } };
  const tickerList = (values) =>
    Object.entries(values)
      .filter(([, ticker]) => ticker)
      .map(([key, ticker]) => ({ key, ticker }));
  const errorText = (e) => e.response?.data?.message || e.message;

  const reset = () => {
    setCsv("");
    setFileName("");
    setPreview(null);
    setTickers({});
    setChosen(new Set());
    setError("");
    setResult(null);
    setRebuilt(null);
  };

  const close = () => {
    reset();
    onClose();
  };

  const loadPreview = async (text, chosenTickers) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        "/api/transactions/import/preview",
        { csv: text, tickers: tickerList(chosenTickers) },
        config
      );
      setPreview(data);
      setTickers(Object.fromEntries(data.assets.map((a) => [a.key, a.ticker])));
      setChosen(
        new Set(
          data.rows.filter((r) => STATUS[r.status]?.chosen).map((r) => r.line)
        )
      );
    } catch (e) {
      setPreview(null);
      setError(errorText(e));
    }
    setLoading(false);
  };

  const [dragging, setDragging] = useState(false);
  const pickFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    readFile(file);
  };
  const dropFile = (event) => {
    event.preventDefault();
    setDragging(false);
    if (!loading) readFile(event.dataTransfer.files?.[0]);
  };
  const readFile = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("The file is larger than 2 MB");
      return;
    }
    reset();
    const text = await file.text();
    setCsv(text);
    setFileName(file.name);
    loadPreview(text, {});
  };

  const toggle = (line) => {
    const next = new Set(chosen);
    next.has(line) ? next.delete(line) : next.add(line);
    setChosen(next);
  };

  const runImport = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        "/api/transactions/import",
        { csv, tickers: tickerList(tickers), include: [...chosen] },
        config
      );
      setResult(data);
      setPreview(null);
      dispatch(getTransactions());
      dispatch(getPortfolioAssets({ silent: true }));
    } catch (e) {
      setError(errorText(e));
    }
    setLoading(false);
  };

  //Past months valued again from the transactions, at the prices of the time.
  const rebuildHistory = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        "/api/portfolio/history/rebuild",
        {},
        config
      );
      setRebuilt(data);
      dispatch(getPortfolioAssets({ silent: true }));
    } catch (e) {
      setError(errorText(e));
    }
    setLoading(false);
  };

  const rows = preview?.rows || [];
  const counts = rows.reduce(
    (all, r) => ({ ...all, [r.status]: (all[r.status] || 0) + 1 }),
    {}
  );
  const chosenCount = rows.filter(
    (r) => chosen.has(r.line) && CHOOSABLE.includes(r.status)
  ).length;

  return (
    <AppDialog
      open={open}
      onClose={close}
      maxWidth={preview ? "lg" : "sm"}
      icon={<FileUploadIcon />}
      title="Import transactions"
      subtitle="From a Lightyear account statement (CSV)"
      busy={loading}
      actions={
        <>
          <Button onClick={close} disabled={loading} sx={{ color: "text.secondary" }}>
            {result ? "Close" : "Cancel"}
          </Button>
          {preview && (
            <Button
              color="secondary"
              variant="contained"
              disabled={loading || !chosenCount}
              onClick={runImport}
            >
              Import {chosenCount} transaction{chosenCount === 1 ? "" : "s"}
            </Button>
          )}
        </>
      }
    >
        <Box
          component="label"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={dropFile}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            p: fileName ? 1.5 : 3,
            flexDirection: fileName ? "row" : "column",
            textAlign: fileName ? "left" : "center",
            borderRadius: "12px",
            border: "1px dashed",
            borderColor: dragging ? "secondary.main" : "rgba(194, 224, 255, 0.2)",
            bgcolor: dragging ? "rgba(0, 245, 159, 0.06)" : "rgba(6, 17, 30, 0.35)",
            cursor: loading ? "default" : "pointer",
            transition: "border-color 120ms, background-color 120ms",
            "&:hover": loading ? undefined : { borderColor: "secondary.main" },
          }}
        >
          <input hidden type="file" accept=".csv,text/csv" onChange={pickFile} disabled={loading} />
          {fileName ? (
            <>
              <InsertDriveFileOutlinedIcon color="secondary" />
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis" }}>
                  {fileName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {loading ? "Reading…" : preview ? `${rows.length} rows found` : result ? "Imported" : ""}
                </Typography>
              </Box>
              <Typography variant="body2" color="secondary.main" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                Choose another
              </Typography>
            </>
          ) : (
            <>
              <UploadFileIcon color="secondary" sx={{ fontSize: 36 }} />
              <Box>
                <Typography sx={{ fontWeight: 600 }}>
                  Drop the CSV file here, or{" "}
                  <Box component="span" sx={{ color: "secondary.main" }}>
                    choose a file
                  </Box>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 440 }}>
                  Purchases, sales and dividends are imported; deposits and
                  currency conversions are not. Amounts are converted to EUR at
                  the rate of each transaction's day. Transactions already in the
                  app are never imported twice.
                </Typography>
              </Box>
            </>
          )}
        </Box>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {result && (
          <Box sx={{ mt: 2 }}>
            <Alert severity={result.errors.length ? "warning" : "success"}>
              {result.imported} transaction(s) imported
              {result.splitsAdded
                ? `, ${result.splitsAdded} stock split(s) added from Yahoo Finance`
                : ""}
              {result.skipped.length
                ? `, ${result.skipped.length} already in the app`
                : ""}
              .
            </Alert>
            {result.errors.map((e, i) => (
              <Alert severity="error" sx={{ mt: 1 }} key={i}>
                {e.ticker}
                {e.line ? ` (line ${e.line})` : ""}: {e.message}
              </Alert>
            ))}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              If these transactions are your full history, recalculate the
              portfolio history: every past month is valued again from your
              transactions at that month's prices, which gives the yearly
              returns of past years. It replaces the history kept so far.
            </Typography>
            <Button color="secondary"
              sx={{ mt: 1.5 }}
              variant="outlined"
              disabled={loading || Boolean(rebuilt)}
              onClick={rebuildHistory}
            >
              Recalculate history
            </Button>
            {rebuilt && (
              <Alert
                severity={rebuilt.missing.length ? "warning" : "success"}
                sx={{ mt: 1 }}
              >
                History recalculated: {rebuilt.months} month(s)
                {rebuilt.from ? ` from ${rebuilt.from}` : ""}.
                {rebuilt.splitsAdded
                  ? ` ${rebuilt.splitsAdded} stock split(s) added.`
                  : ""}
                {rebuilt.missing.length
                  ? ` No past prices for ${rebuilt.missing.join(", ")}: valued at cost.`
                  : ""}
              </Alert>
            )}
          </Box>
        )}

        {preview && (
          <Box sx={{ mt: 3 }}>
            <DialogSection
              title={`Assets · ${preview.assets.length}`}
              action={
                <Button
                  color="secondary"
                  size="small"
                  disabled={loading}
                  onClick={() => loadPreview(csv, tickers)}
                >
                  Check again with these tickers
                </Button>
              }
            >
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Each asset's Yahoo Finance ticker. Assets that are not in your
              portfolio yet are added to it. Change a ticker if it is wrong,
              then check again.
            </Typography>
            <TableContainer sx={tableFrame}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>In statement</TableCell>
                    <TableCell>Yahoo Finance ticker</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Portfolio</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.assets.map((a) => (
                    <TableRow key={a.key}>
                      <TableCell>
                        {a.statementTicker} ({a.currency})
                        <Typography variant="caption" display="block">
                          {a.isin}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <TextField
                          color="secondary"
                          size="small"
                          value={tickers[a.key] || ""}
                          error={Boolean(a.problem)}
                          helperText={a.problem}
                          onChange={(e) =>
                            setTickers({ ...tickers, [a.key]: e.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell>{a.name}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          variant="outlined"
                          color={a.inPortfolio ? "default" : "secondary"}
                          label={a.inPortfolio ? "In portfolio" : "Will be added"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            </DialogSection>

            <DialogSection title={`Transactions · ${rows.length}`}>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1.5 }}>
              {Object.entries(counts).map(([status, count]) => (
                <Chip
                  key={status}
                  size="small"
                  variant="outlined"
                  color={STATUS[status]?.color}
                  label={`${STATUS[status]?.label || status}: ${count}`}
                />
              ))}
            </Box>
            {counts.included ? (
              <Alert severity="warning" sx={{ mb: 1 }}>
                Some transactions are older than the starting values of their
                holding, which were entered by hand and probably include them.
                They are not chosen, so they are not counted twice. Choose them
                only if the holding's numbers do not include them.
              </Alert>
            ) : null}
            <TableContainer sx={{ ...tableFrame, maxHeight: 420 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" />
                    <TableCell>Date</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Ticker</TableCell>
                    <TableCell align="right">Shares</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow
                      key={r.line}
                      hover={CHOOSABLE.includes(r.status)}
                      onClick={CHOOSABLE.includes(r.status) ? () => toggle(r.line) : undefined}
                      sx={{
                        cursor: CHOOSABLE.includes(r.status) ? "pointer" : "default",
                        opacity: CHOOSABLE.includes(r.status) ? 1 : 0.55,
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="secondary"
                          size="small"
                          disabled={!CHOOSABLE.includes(r.status)}
                          checked={
                            chosen.has(r.line) && CHOOSABLE.includes(r.status)
                          }
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggle(r.line)}
                        />
                      </TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.type}</TableCell>
                      <TableCell>{r.ticker}</TableCell>
                      <TableCell align="right">{r.amount ?? ""}</TableCell>
                      <TableCell align="right">
                        {money(r.money)} {r.currency}
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">
                          {STATUS[r.status]?.label}
                          {r.reason && r.status !== "new"
                            ? `: ${r.reason}`
                            : ""}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            </DialogSection>
          </Box>
        )}
    </AppDialog>
  );
};

export default ImportDialog;
