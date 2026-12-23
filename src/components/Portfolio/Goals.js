import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import AppDialog from "../AppDialog";
import Panel from "../Insights/Panel";

const round = (v) => Math.round(Math.abs(v)).toLocaleString("en-US");
const formatEur = (v) =>
  `${v < 0 ? "−" : ""}${Math.round(Math.abs(v)).toLocaleString("en-US")} €`;

//One goal: how far it is, a bar with a mark where it should be by today if
//reached evenly over the year, and a short note on the pace. The longer
//explanation is in the note's tooltip.
const GoalProgress = ({ label, done, goal, yearPart, monthsLeft }) => {
  const progress = goal ? (done / goal) * 100 : 0;
  const reached = done >= goal;
  const expected = goal * yearPart;
  const diff = done - expected;
  const ahead = diff >= 0;
  const note = reached
    ? "Goal reached"
    : `${ahead ? "Ahead" : "Behind"} by ${round(diff)} €`;
  const help = reached
    ? `${formatEur(done - goal)} over the goal.`
    : `By an even pace you would be at ${formatEur(expected)} by today. ${
        monthsLeft === 1
          ? `${round(goal - done)} € is still needed by the end of the year.`
          : `About ${round((goal - done) / monthsLeft)} € a month is needed for the ${monthsLeft} months left.`
      }`;
  const color = reached || ahead ? "secondary.main" : "error.main";

  return (
    <Box sx={{ "& + &": { mt: 2.25 } }}>
      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 0.75 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, flexGrow: 1 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {`${Math.round(progress)} %`}
        </Typography>
      </Box>
      <Box
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(Math.min(Math.max(progress, 0), 100))}
        aria-valuemin={0}
        aria-valuemax={100}
        sx={{
          position: "relative",
          height: 8,
          borderRadius: 4,
          bgcolor: "rgba(194, 224, 255, 0.08)",
        }}
      >
        <Box
          sx={{
            height: "100%",
            width: `${Math.min(Math.max(progress, 0), 100)}%`,
            borderRadius: 4,
            bgcolor: "secondary.main",
            transition: "width 300ms",
          }}
        />
        {!reached ? (
          <Tooltip title={`Even pace: ${formatEur(expected)} by today`} placement="top">
            <Box
              sx={{
                position: "absolute",
                top: -3,
                bottom: -3,
                left: `calc(${Math.min(yearPart * 100, 100)}% - 1px)`,
                width: 2,
                borderRadius: 1,
                bgcolor: "text.primary",
                opacity: 0.7,
              }}
            />
          </Tooltip>
        ) : null}
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 1,
          mt: 0.75,
          fontSize: "0.8rem",
        }}
      >
        <Box sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
          {`${formatEur(done)} of ${formatEur(goal)}`}
        </Box>
        <Tooltip title={help} placement="top">
          <Box
            sx={{
              color,
              fontWeight: 600,
              whiteSpace: "nowrap",
              cursor: "help",
              borderBottom: "1px dotted",
              borderColor: "currentColor",
            }}
          >
            {note}
          </Box>
        </Tooltip>
      </Box>
    </Box>
  );
};

const Goals = (props) => {
  const [open, setOpen] = useState(
    () => localStorage.getItem("panel-open-goals") === "true"
  );
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ investments: "", valueGrowth: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const { performance, history, goals } = props;
  const currentYear = new Date().getFullYear();
  const thisYearGoals = goals?.find((g) => g.year === currentYear.toString());
  //New portfolios do not have anything from last year, they start from 0.
  const lastYearHistory = history
    ?.filter((h) => h.year === currentYear - 1)
    .slice(-1)[0] ?? { worth: 0, expenses: 0 };

  const setOpenSaved = (next) => {
    localStorage.setItem("panel-open-goals", String(next));
    setOpen(next);
  };
  const startEditing = () => {
    setForm({
      investments: thisYearGoals?.investments ?? "",
      valueGrowth: thisYearGoals?.valueGrowth ?? "",
    });
    setError("");
    setOpenSaved(true);
    setEditing(true);
  };

  //The getting-started checklist opens the form.
  React.useEffect(() => {
    const openForm = () => startEditing();
    window.addEventListener("open-goals", openForm);
    return () => window.removeEventListener("open-goals", openForm);
  });

  const saveGoals = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await axios.post(
        "/api/portfolio/goals",
        {
          year: currentYear,
          investments: form.investments,
          valueGrowth: form.valueGrowth,
        },
        { headers: { Authorization: `Bearer ${userInfo?.token}` } }
      );
      setEditing(false);
      dispatch(getPortfolioAssets({ silent: true }));
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
    setSaving(false);
  };

  const valueGoal = Number(thisYearGoals?.valueGrowth ?? 0);
  const investmentGoal = Number(thisYearGoals?.investments ?? 0);

  //Calculated on the server: selling does not lower what was invested.
  const investedThisYear = Number.isFinite(performance.investedThisYear)
    ? performance.investedThisYear
    : performance.expenses - lastYearHistory.expenses;
  const valueGrowth = performance.value - lastYearHistory.worth;

  const percentOf = (done, goal) => (goal ? Math.round((done / goal) * 100) : null);
  const valuePercent = percentOf(valueGrowth, valueGoal);
  const investedPercent = percentOf(investedThisYear, investmentGoal);

  //How far the year has gone, for the pace.
  const now = new Date();
  const yearStart = new Date(currentYear, 0, 1);
  const yearPart = (now - yearStart) / (new Date(currentYear + 1, 0, 1) - yearStart);
  const monthsLeft = 12 - now.getMonth();

  return (
    <Panel
      title="Portfolio goals"
      collapsible
      open={open}
      onOpenChange={setOpenSaved}
      summary={
        thisYearGoals
          ? [
              valuePercent !== null ? `Growth ${valuePercent} %` : null,
              investedPercent !== null ? `Invested ${investedPercent} %` : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : "Not set"
      }
      action={
        thisYearGoals ? (
          <Button size="small" color="secondary" onClick={startEditing} sx={{ minWidth: 0, px: 1, py: 0 }}>
            Edit
          </Button>
        ) : null
      }
    >
      {thisYearGoals ? (
        <>
          {valueGoal ? (
            <GoalProgress
              label={`Value growth ${currentYear}`}
              done={valueGrowth}
              goal={valueGoal}
              yearPart={yearPart}
              monthsLeft={monthsLeft}
            />
          ) : null}
          {investmentGoal ? (
            <GoalProgress
              label={`Invested ${currentYear}`}
              done={investedThisYear}
              goal={investmentGoal}
              yearPart={yearPart}
              monthsLeft={monthsLeft}
            />
          ) : null}
        </>
      ) : (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {`No goals set for ${currentYear}. Set how much you want to invest and how much your portfolio should grow, and follow your progress here.`}
          </Typography>
          <Button variant="outlined" color="secondary" size="small" onClick={startEditing}>
            {`Set goals for ${currentYear}`}
          </Button>
        </Box>
      )}

      <AppDialog
        open={editing}
        onClose={() => setEditing(false)}
        onSubmit={saveGoals}
        noValidate={false}
        busy={saving}
        maxWidth="xs"
        icon={<FlagOutlinedIcon />}
        title={`Goals for ${currentYear}`}
        subtitle="Follow your progress on the dashboard."
        actions={
          <>
            <Button onClick={() => setEditing(false)} disabled={saving} sx={{ color: "text.secondary" }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="secondary" disabled={saving}>
              Save goals
            </Button>
          </>
        }
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField
            autoFocus
            fullWidth
            label="Money to invest this year"
            type="number"
            size="small"
            required
            value={form.investments}
            onChange={(e) => setForm({ ...form, investments: e.target.value })}
            helperText="Everything you buy this year. Money from sales that you invest again counts too."
            inputProps={{ min: 0, step: "any", inputMode: "decimal" }}
            InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
          />
          <TextField
            fullWidth
            label="Value growth this year"
            type="number"
            size="small"
            required
            value={form.valueGrowth}
            onChange={(e) => setForm({ ...form, valueGrowth: e.target.value })}
            helperText={`How much the portfolio should be worth more than at the end of ${currentYear - 1}, new money included.`}
            inputProps={{ step: "any", inputMode: "decimal" }}
            InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
          />
        </Box>
      </AppDialog>
    </Panel>
  );
};

export default Goals;
