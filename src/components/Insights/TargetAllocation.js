import React, { useMemo, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  InputAdornment,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { getPortfolioAssets } from "../../actions/portfolioActions";
import Panel from "./Panel";

//The descriptions that holdings can have (see the asset form).
const GROUPS = ["Dividend", "Index", "Value", "Speculation", "N/A"];

const formatEur = (value) =>
  `${Math.round(value).toLocaleString("en-US")} €`;
const groupOf = (holding) =>
  GROUPS.includes(holding.customType) ? holding.customType : "N/A";
const groupLabel = (group) => (group === "N/A" ? "Not described" : group);

//How to split new money between the groups so that the portfolio gets
//closest to the targets without selling anything.
const splitNewMoney = (current, targets, amount) => {
  const total = Object.values(current).reduce((sum, v) => sum + v, 0) + amount;
  const short = {};
  let shortSum = 0;
  for (const group of GROUPS) {
    const wanted = ((targets[group] || 0) / 100) * total;
    short[group] = Math.max(0, wanted - (current[group] || 0));
    shortSum += short[group];
  }
  const split = {};
  for (const group of GROUPS) {
    split[group] =
      shortSum >= amount
        ? shortSum > 0
          ? (short[group] / shortSum) * amount
          : 0
        : short[group] + (amount - shortSum) * ((targets[group] || 0) / 100);
  }
  return split;
};

const TargetAllocation = ({ portfolio }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const saved = useMemo(
    () => Object.fromEntries((portfolio.targets || []).map((t) => [t.group, t.percent])),
    [portfolio.targets]
  );
  const hasTargets = Object.keys(saved).length > 0;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [newMoney, setNewMoney] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  //Current value of each group, open holdings only.
  const current = {};
  for (const holding of portfolio.assets || []) {
    if (!(Number(holding.sharesAmount) > 1e-9)) continue;
    const value = holding.sharesAmount * (holding.asset?.priceInEur || 0);
    const group = groupOf(holding);
    current[group] = (current[group] || 0) + value;
  }
  const total = Object.values(current).reduce((sum, v) => sum + v, 0);
  const rows = GROUPS.filter((g) => current[g] > 0 || saved[g] > 0 || editing);

  const formSum = GROUPS.reduce((sum, g) => sum + (Number(form[g]) || 0), 0);
  const startEditing = () => {
    setForm(
      Object.fromEntries(
        GROUPS.map((g) => [
          g,
          saved[g] ?? (hasTargets ? "" : total ? Math.round(((current[g] || 0) / total) * 100) : ""),
        ])
      )
    );
    setError("");
    setEditing(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await axios.put(
        "/api/portfolio/targets",
        {
          targets: GROUPS.map((g) => ({ group: g, percent: Number(form[g]) || 0 })),
        },
        { headers: { Authorization: `Bearer ${userInfo?.token}` } }
      );
      setEditing(false);
      dispatch(getPortfolioAssets({ silent: true, refreshPrices: false }));
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
    setSaving(false);
  };

  const amount = Number(newMoney);
  const split = hasTargets && amount > 0 ? splitNewMoney(current, saved, amount) : null;

  return (
    <Panel
      title="Target allocation"
      help="Set how much of your portfolio each kind of holding should be, by the descriptions you gave your assets. See how far you are from it and where new money should go."
      action={
        !editing ? (
          <Button size="small" color="secondary" variant={hasTargets ? "text" : "outlined"} onClick={startEditing}>
            {hasTargets ? "Edit targets" : "Set targets"}
          </Button>
        ) : null
      }
    >
      {!hasTargets && !editing ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          No targets yet. Your current mix is shown below; set targets to see how far you are from
          them.
        </Typography>
      ) : null}
      <Box component="form" onSubmit={save}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Kind</TableCell>
              <TableCell align="right">Now</TableCell>
              <TableCell align="right">Target</TableCell>
              {hasTargets && !editing ? <TableCell align="right">To reach target</TableCell> : null}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((group) => {
              const value = current[group] || 0;
              const nowPercent = total ? (value / total) * 100 : 0;
              const target = saved[group] || 0;
              const gap = (target / 100) * total - value;
              return (
                <TableRow key={group}>
                  <TableCell>{groupLabel(group)}</TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1 }}>
                      <Box sx={{ width: 60, display: { xs: "none", sm: "block" } }}>
                        <LinearProgress
                          variant="determinate"
                          color="secondary"
                          value={Math.min(nowPercent, 100)}
                        />
                      </Box>
                      {`${nowPercent.toFixed(1)} %`}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    {editing ? (
                      <TextField
                        size="small"
                        type="number"
                        color="secondary"
                        value={form[group]}
                        onChange={(e) => setForm({ ...form, [group]: e.target.value })}
                        inputProps={{ min: 0, max: 100, step: "any", style: { textAlign: "right", width: 50 } }}
                        InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                      />
                    ) : target ? (
                      `${target} %`
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  {hasTargets && !editing ? (
                    <TableCell
                      align="right"
                      sx={{ color: Math.abs(gap) < total * 0.01 ? "text.secondary" : gap > 0 ? "secondary.main" : "error.main" }}
                    >
                      {Math.abs(gap) < total * 0.01
                        ? "On target"
                        : `${gap > 0 ? "Buy" : "Over by"} ${formatEur(Math.abs(gap))}`}
                    </TableCell>
                  ) : null}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {editing ? (
          <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Typography
              variant="body2"
              sx={{ color: Math.abs(formSum - 100) <= 0.5 || formSum === 0 ? "text.secondary" : "error.main" }}
            >
              {`Total ${formSum.toFixed(1)} % (must be 100 %, or 0 to remove targets)`}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button type="submit" variant="contained" color="secondary" disabled={saving}>
              Save targets
            </Button>
            <Button color="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </Box>
        ) : null}
        {error ? (
          <Alert severity="error" sx={{ mt: 1 }}>
            {error}
          </Alert>
        ) : null}
      </Box>

      {hasTargets && !editing ? (
        <Box sx={{ mt: 2 }}>
          <TextField
            label="Money to invest next"
            size="small"
            type="number"
            color="secondary"
            value={newMoney}
            onChange={(e) => setNewMoney(e.target.value)}
            inputProps={{ min: 0, step: "any" }}
            InputProps={{ endAdornment: <InputAdornment position="end">€</InputAdornment> }}
            helperText="Where to put it to get closer to your targets, without selling."
          />
          {split ? (
            <Box sx={{ mt: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
              {GROUPS.filter((g) => split[g] >= 1).map((g) => (
                <Box key={g} sx={{ px: 1.5, py: 0.75, borderRadius: "5px", bgcolor: "rgba(0,245,159,0.08)" }}>
                  <Typography variant="body2" color="text.secondary">
                    {groupLabel(g)}
                  </Typography>
                  <Typography variant="h6" color="secondary.main">
                    {formatEur(split[g])}
                  </Typography>
                </Box>
              ))}
            </Box>
          ) : null}
        </Box>
      ) : null}
    </Panel>
  );
};

export default TargetAllocation;
