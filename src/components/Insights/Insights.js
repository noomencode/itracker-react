import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip as MuiTooltip,
  Typography,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import TargetAllocation from "./TargetAllocation";
import Panel from "./Panel";

const COLORS = {
  portfolio: "#00f59f",
  benchmark: "#00aad4",
  invested: "#e9b000",
  cost: "#B2BAC2",
};
const BENCHMARK_KEY = "insightsBenchmark";

const formatPercent = (value, sign = true) =>
  Number.isFinite(value)
    ? `${sign && value > 0 ? "+" : ""}${value.toFixed(2)} %`
    : "N/A";
const formatEur = (value) =>
  Number.isFinite(value)
    ? `${value.toLocaleString("en-US", { maximumFractionDigits: 0 })} €`
    : "N/A";
const colorOf = (value) =>
  !Number.isFinite(value) ? "text.primary" : value >= 0 ? "secondary.main" : "error.main";

//A money-weighted return: per year for a year or more, otherwise for the
//period (a yearly figure of a short period would be exaggerated).
const describeReturn = (result) => {
  if (!result) return { value: null, text: "N/A" };
  if (result.days >= 365) {
    return { value: result.perYear, text: `${formatPercent(result.perYear)} per year` };
  }
  const months = Math.max(1, Math.round(result.days / 30.4));
  return {
    value: result.period,
    text: `${formatPercent(result.period)} in ${months} month${months === 1 ? "" : "s"}`,
  };
};

const Figure = ({ label, value, color, note, help }) => (
  <Grid item xs={6} md={3}>
    <Box sx={{ p: 1.5, height: "100%", borderRadius: "5px", bgcolor: "rgba(255,255,255,0.03)" }}>
      <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {label}
        {help ? (
          <MuiTooltip title={help}>
            <HelpOutlineIcon sx={{ fontSize: "1rem" }} />
          </MuiTooltip>
        ) : null}
      </Typography>
      <Typography variant="h5" sx={{ color, my: 0.5 }}>
        {value}
      </Typography>
      {note ? (
        <Typography variant="body2" color="text.secondary">
          {note}
        </Typography>
      ) : null}
    </Box>
  </Grid>
);

const chartTooltipStyle = {
  contentStyle: { backgroundColor: "#0A1929", border: "1px solid rgba(194,224,255,0.15)" },
};
const monthLabel = (date) => (date ? date.slice(0, 7) : "");

const Insights = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const { portfolioAssets } = useSelector((state) => state.portfolioList);
  const portfolio = portfolioAssets?.[0];
  const [benchmark, setBenchmark] = useState(
    () => localStorage.getItem(BENCHMARK_KEY) || "IWDA.AS"
  );
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!portfolio) dispatch(getPortfolioAssets({ silent: true }));
  }, [dispatch, portfolio]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    axios
      .get("/api/portfolio/insights", {
        params: { benchmark },
        headers: { Authorization: `Bearer ${userInfo?.token}` },
      })
      .then(({ data: result }) => {
        if (!cancelled) setData(result);
      })
      .catch((e) => {
        if (!cancelled) setError(e.response?.data?.message || e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [benchmark, userInfo?.token]);

  const chooseBenchmark = (value) => {
    localStorage.setItem(BENCHMARK_KEY, value);
    setBenchmark(value);
  };

  if (!data && loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }
  if (!data) {
    return (
      <Box sx={{ m: 2 }}>
        <Alert severity="error">{error || "Insights could not be loaded."}</Alert>
      </Box>
    );
  }

  const series = data.series || [];
  const hasData = series.length > 1 && series.some((p) => p.value > 0 || p.invested > 0);
  const last = series[series.length - 1] || {};
  const start = series[0]?.date;
  const portfolioReturn = describeReturn(data.moneyWeighted?.portfolio);
  const difference =
    Number.isFinite(data.total) && Number.isFinite(data.benchmarkTotal)
      ? data.total - data.benchmarkTotal
      : null;
  const benchmarkName = data.benchmark?.name || benchmark;

  const holdings = [...(data.moneyWeighted?.holdings || [])].sort(
    (a, b) => a.isSold - b.isSold || b.value - a.value
  );

  return (
    <Box sx={{ m: 2 }}>
      <Typography variant="h5" sx={{ mb: 0.5 }}>
        Insights
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Based on your transactions and the monthly history. Added older transactions? Recalculate
        history on the Transactions page first.
      </Typography>

      {!hasData ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          Add your transactions (or import a statement) and recalculate history to see how your
          portfolio has done.
        </Alert>
      ) : null}

      <Grid container spacing={1} sx={{ mb: 1 }}>
        <Figure
          label="Your return (XIRR)"
          value={portfolioReturn.text}
          color={colorOf(portfolioReturn.value)}
          note={data.moneyWeighted?.portfolio ? `Since ${data.moneyWeighted.portfolio.since}` : null}
          help="Money-weighted return: the yearly rate your money has grown at, taking into account when you put money in and took it out. Includes dividends and profit from sales. This is what banks and brokers usually report."
        />
        <Figure
          label="Portfolio growth"
          value={formatPercent(data.total)}
          color={colorOf(data.total)}
          note={start ? `Time-weighted, since ${monthLabel(series[1]?.date || start)}` : null}
          help="Time-weighted return: how the investments themselves did, leaving out when and how much money you added. Comparable with an index."
        />
        <Figure
          label={benchmarkName}
          value={formatPercent(data.benchmarkTotal)}
          color={colorOf(data.benchmarkTotal)}
          note={
            difference !== null
              ? `Same months as your ${formatPercent(data.total)}, so you are ${Math.abs(difference).toFixed(1)} percentage points ${difference >= 0 ? "ahead" : "behind"}`
              : "Same period"
          }
          help="What the index fund grew over exactly the same months as your portfolio growth, in EUR, dividends included. The difference is in percentage points: +30 % against +20 % is 10 points ahead."
        />
        <Figure
          label="Gain on money put in"
          value={formatEur((last.value || 0) - (last.invested || 0))}
          color={colorOf((last.value || 0) - (last.invested || 0))}
          note={`Value ${formatEur(last.value)} · net put in ${formatEur(last.invested)}`}
          help="Current value minus the money you have put in, after taking out what sales returned, so profit from sales is included. Dividends received are not included."
        />
      </Grid>

      <Grid container spacing={1}>
        <Grid item xs={12} lg={6}>
          <Panel
            title="Value vs money put in"
            help="The money put in is your purchases minus what your sales returned. The gap between the lines is what you have gained, sales included."
          >
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={series} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="valueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.portfolio} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={COLORS.portfolio} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(194,224,255,0.06)" vertical={false} />
                <XAxis dataKey="date" tickFormatter={monthLabel} tick={{ fill: "#B2BAC2", fontSize: 11 }} minTickGap={30} />
                <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fill: "#B2BAC2", fontSize: 11 }} width={40} />
                <Tooltip {...chartTooltipStyle} labelFormatter={(d) => d} formatter={(v) => formatEur(v)} />
                <Legend wrapperStyle={{ fontSize: "0.8em" }} />
                <Area type="linear" dataKey="value" name="Value" stroke={COLORS.portfolio} fill="url(#valueFill)" strokeWidth={2} />
                <Line type="stepAfter" dataKey="invested" name="Money put in" stroke={COLORS.invested} strokeWidth={2} dot={false} />
                <Line type="linear" dataKey="cost" name="Cost of holdings" stroke={COLORS.cost} strokeDasharray="4 4" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </Panel>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Panel
            title="Compared with an index"
            help="Growth of 100 € in your portfolio and in the index, month by month. Money you add or take out does not move your line, only how the investments did."
            action={
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <InputLabel id="benchmark-label" color="secondary">
                  Index
                </InputLabel>
                <Select
                  labelId="benchmark-label"
                  label="Index"
                  color="secondary"
                  value={benchmark}
                  onChange={(e) => chooseBenchmark(e.target.value)}
                >
                  {(data.benchmarks || []).map((b) => (
                    <MenuItem key={b.value} value={b.value}>
                      {b.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            }
          >
            {data.benchmark?.error ? (
              <Alert severity="warning" sx={{ mb: 1 }}>
                {data.benchmark.error}
              </Alert>
            ) : null}
            <Box sx={{ opacity: loading ? 0.5 : 1 }}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={series} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(194,224,255,0.06)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={monthLabel} tick={{ fill: "#B2BAC2", fontSize: 11 }} minTickGap={30} />
                  <YAxis domain={["auto", "auto"]} tick={{ fill: "#B2BAC2", fontSize: 11 }} width={40} />
                  <Tooltip {...chartTooltipStyle} labelFormatter={(d) => d} formatter={(v) => (Number.isFinite(v) ? v.toFixed(1) : "N/A")} />
                  <Legend wrapperStyle={{ fontSize: "0.8em" }} />
                  <Line type="linear" dataKey="portfolio" name="Your portfolio" stroke={COLORS.portfolio} strokeWidth={2} dot={false} />
                  <Line type="linear" dataKey="benchmark" name={benchmarkName} stroke={COLORS.benchmark} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            {data.years?.length ? (
              <Table size="small" sx={{ mt: 1 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Year</TableCell>
                    <TableCell align="right">Your portfolio</TableCell>
                    <TableCell align="right">{benchmarkName}</TableCell>
                    <TableCell align="right">Difference</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.years.map((y) => {
                    const diff =
                      Number.isFinite(y.value) && Number.isFinite(y.benchmark) ? y.value - y.benchmark : null;
                    return (
                      <TableRow key={y.year}>
                        <TableCell>
                          {y.year}
                          {y.year === new Date().getFullYear() ? " (so far)" : ""}
                        </TableCell>
                        <TableCell align="right" sx={{ color: colorOf(y.value) }}>
                          {formatPercent(y.value)}
                        </TableCell>
                        <TableCell align="right" sx={{ color: colorOf(y.benchmark) }}>
                          {formatPercent(y.benchmark)}
                        </TableCell>
                        <TableCell align="right" sx={{ color: colorOf(diff) }}>
                          {diff === null ? "N/A" : `${diff >= 0 ? "+" : ""}${diff.toFixed(2)} pt`}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : null}
          </Panel>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Panel
            title="Return by holding"
            help="Money-weighted return (XIRR) of each holding, with its purchases, sales and dividends. Shown per year for holdings of a year or more; for shorter ones, for the time held."
          >
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Holding</TableCell>
                    <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>Since</TableCell>
                    <TableCell align="right">Value</TableCell>
                    <TableCell align="right">Return</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {holdings.map((h) => {
                    const r = describeReturn(h.result);
                    return (
                      <TableRow key={h.ticker} sx={h.isSold ? { opacity: 0.7 } : undefined}>
                        <TableCell>
                          {h.name}
                          {h.isSold ? (
                            <Chip label="Sold" size="small" variant="outlined" sx={{ ml: 1, height: 18, fontSize: "0.65rem" }} />
                          ) : null}
                        </TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap", display: { xs: "none", sm: "table-cell" } }}>{h.result?.since || "—"}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>{h.isSold ? "—" : formatEur(h.value)}</TableCell>
                        <TableCell align="right" sx={{ color: colorOf(r.value), whiteSpace: "nowrap" }}>
                          {r.text}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Panel>
        </Grid>

        <Grid item xs={12} lg={6}>
          {portfolio ? <TargetAllocation portfolio={portfolio} /> : null}
        </Grid>
      </Grid>
    </Box>
  );
};

export default Insights;
