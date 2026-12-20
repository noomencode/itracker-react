import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  InputAdornment,
  TextField,
  Typography,
  CardContent,
} from "@mui/material";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import KeyboardDoubleArrowDownIcon from "@mui/icons-material/KeyboardDoubleArrowDown";
import KeyboardDoubleArrowUpIcon from "@mui/icons-material/KeyboardDoubleArrowUp";
import AllocationChart from "./AllocationChart";
import { useTheme } from "@mui/material/styles";
import LinearProgress from "@mui/material/LinearProgress";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import AppDialog from "../AppDialog";

const Goals = (props) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ investments: "", valueGrowth: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const theme = useTheme();
  const { performance, history, goals } = props;
  const currentYear = new Date().getFullYear();
  const thisYearGoals = goals?.find((g) => g.year === currentYear.toString());
  //New portfolios do not have anything from last year, they start from 0.
  const lastYearHistory = history
    ?.filter((h) => h.year === currentYear - 1)
    .slice(-1)[0] ?? { worth: 0, expenses: 0 };
  const startEditing = () => {
    setForm({
      investments: thisYearGoals?.investments ?? "",
      valueGrowth: thisYearGoals?.valueGrowth ?? "",
    });
    setError("");
    setOpen(true);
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

  const valueGoal = thisYearGoals?.valueGrowth ?? 0;
  const investmentGoal = thisYearGoals?.investments ?? 0;

  //Calculated on the server: selling does not lower what was invested.
  const investedThisYear = Number.isFinite(performance.investedThisYear)
    ? performance.investedThisYear
    : performance.expenses - lastYearHistory.expenses;

  const goalProgress = (change, goal) => (goal ? (change / goal) * 100 : 0);
  const valueGoalProgress = goalProgress(
    performance.value - lastYearHistory.worth,
    valueGoal
  );
  const investmentGoalProgress = goalProgress(investedThisYear, investmentGoal);
  const valueGoalString = `${(
    performance.value - lastYearHistory.worth
  ).toFixed(2)} € / ${valueGoal} €`;
  const investmentGoalString = `${investedThisYear.toFixed(
    2
  )} € / ${investmentGoal} €`;

  //Where the goal should be by today if it is reached evenly over the year,
  //and how much is needed a month for the rest of the year.
  const now = new Date();
  const yearStart = new Date(currentYear, 0, 1);
  const yearPart = (now - yearStart) / (new Date(currentYear + 1, 0, 1) - yearStart);
  const monthsLeft = 12 - now.getMonth();
  const pace = (done, goal) => {
    if (!goal) return null;
    if (done >= goal) return { text: "Goal reached", color: "secondary.main" };
    const expected = goal * yearPart;
    const diff = done - expected;
    const perMonth = (goal - done) / monthsLeft;
    const round = (v) => Math.round(Math.abs(v)).toLocaleString("en-US");
    return {
      text: `${diff >= 0 ? "Ahead of pace by" : "Behind pace by"} ${round(diff)} € · ${
        monthsLeft === 1
          ? `${round(goal - done)} € still needed by the end of the year`
          : `about ${round(perMonth)} € a month needed for the ${monthsLeft} months left`
      }`,
      color: diff >= 0 ? "secondary.main" : "error.main",
    };
  };
  const valuePace = pace(performance.value - lastYearHistory.worth, valueGoal);
  const investmentPace = pace(investedThisYear, investmentGoal);

  function LinearProgressWithLabel({ value, goalType }) {
    const isValueGoal = goalType === "value";

    return (
      <Box sx={{ display: "flex", alignItems: "flex-start" }}>
        <Box sx={{ width: "100%", mr: 1, mb: 1 }}>
          <LinearProgress
            variant="determinate"
            value={Math.min(Math.max(value, 0), 100)}
            color="secondary"
            sx={{ height: "0.8em" }}
          />
          <Typography
            mt={1}
            display="flex"
            justifyContent="center"
            variant="h6"
          >
            {isValueGoal ? valueGoalString : investmentGoalString}
          </Typography>
          {(isValueGoal ? valuePace : investmentPace) ? (
            <Typography
              variant="body2"
              display="flex"
              justifyContent="center"
              textAlign="center"
              sx={{ color: (isValueGoal ? valuePace : investmentPace).color, mt: 0.5 }}
            >
              {(isValueGoal ? valuePace : investmentPace).text}
            </Typography>
          ) : null}
        </Box>
        <Box sx={{ minWidth: 35 }}>
          <Typography variant="body2" color="text.secondary">
            {`${Math.round(
              isValueGoal ? valueGoalProgress : investmentGoalProgress
            )}%`}
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ background: theme.palette.customGradientBackground, border: theme.palette.cardBorder, borderRadius: "16px", overflow: "hidden" }}>
      {/* <Card sx={{ marginBottom: 1 }}> */}
      <CardContent
        sx={{
          p: "14px 20px 8px",
          background: undefined,
          borderRadius: "5px",
        }}
      >
        <Typography
          variant="h5"
          color="text.primary"
          gutterBottom
          sx={{ display: "flex" }}
        >
          Portfolio goals
          {open ? (
            <KeyboardDoubleArrowUpIcon
              sx={{ display: "flex", cursor: "pointer" }}
              onClick={() => {
                setOpen(!open);
              }}
            />
          ) : (
            <KeyboardDoubleArrowDownIcon
              sx={{ display: "flex", cursor: "pointer" }}
              onClick={() => {
                setOpen(!open);
              }}
            />
          )}
        </Typography>
      </CardContent>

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
            color="secondary"
            required
            value={form.investments}
            onChange={(e) => setForm({ ...form, investments: e.target.value })}
            helperText="Purchases this year, after taking out what was sold."
            inputProps={{ min: 0, step: "any", inputMode: "decimal" }}
            InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
          />
          <TextField
            fullWidth
            label="Value growth this year"
            type="number"
            size="small"
            color="secondary"
            required
            value={form.valueGrowth}
            onChange={(e) => setForm({ ...form, valueGrowth: e.target.value })}
            helperText={`How much the portfolio should be worth more than at the end of ${currentYear - 1}, new money included.`}
            inputProps={{ step: "any", inputMode: "decimal" }}
            InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
          />
        </Box>
      </AppDialog>
      {open && !thisYearGoals ? (
        <Box sx={{ p: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {`No goals set for ${currentYear}. Set how much you want to invest and how much your portfolio should grow, and follow your progress here.`}
          </Typography>
          <Button variant="outlined" color="secondary" size="small" onClick={startEditing}>
            {`Set goals for ${currentYear}`}
          </Button>
        </Box>
      ) : null}
      {open && thisYearGoals ? (
        <Box
          sx={{
            background: "transparent",
            p: 2,
            mb: "5px",
            borderRadius: "5px",
          }}
        >
          {/* <Divider sx={{ mb: 1 }} /> */}
          <Typography variant="h6" mb={1}>
            {`Portfolio value increase ${currentYear}`}
          </Typography>
          <LinearProgressWithLabel value={valueGoalProgress} goalType="value" />
          <Typography variant="h6" mb={1}>
            {`Investments ${currentYear}`}
          </Typography>
          <LinearProgressWithLabel
            value={investmentGoalProgress}
            goalType="investment"
          />
          <Button size="small" color="secondary" sx={{ px: 0 }} onClick={startEditing}>
            Edit goals
          </Button>
        </Box>
      ) : null}
      {/* </Card> */}
    </Box>
  );
};

export default Goals;
