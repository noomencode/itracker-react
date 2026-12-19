import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import CloseIcon from "@mui/icons-material/Close";

const HIDDEN_KEY = "gettingStartedHidden";

//A checklist on the dashboard until the portfolio is set up. Each step is
//ticked from the data, so it is never out of date. It can be hidden.
const GettingStarted = ({ portfolio, watchlistAssets }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [isHidden, setIsHidden] = useState(
    () => localStorage.getItem(HIDDEN_KEY) === "true"
  );

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const steps = [
    {
      label: "Add your assets",
      done: Boolean(portfolio?.assets?.length),
    },
    {
      label: "Record your transactions",
      help: "Purchases, sales and dividends. Import a CSV or add them from the asset list.",
      done: Boolean(portfolio?.transactions?.length),
      action: { label: "Import CSV", to: "/transactions?import=1" },
    },
    {
      label: "Calculate your past years",
      help: "Values every past month from your transactions, for the return of each year.",
      done: Boolean(portfolio?.history?.some((h) => new Date(h.date) < monthStart)),
      action: { label: "Transactions", to: "/transactions" },
    },
    {
      label: `Set your goals for ${now.getFullYear()}`,
      help: "How much to invest and how much the value should grow this year.",
      done: Boolean(
        portfolio?.goals?.some((g) => String(g.year) === String(now.getFullYear()))
      ),
      action: { label: "Set goals", scrollTo: "portfolio-goals", event: "open-goals" },
    },
    {
      label: "Watch an asset",
      help: "Keep assets you are interested in, with a target price.",
      done: Boolean(watchlistAssets?.[0]?.assets?.length),
      action: { label: "Watchlist", to: "/watchlist" },
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (isHidden || doneCount === steps.length) return null;

  const hide = () => {
    localStorage.setItem(HIDDEN_KEY, "true");
    setIsHidden(true);
  };
  const run = (action) => {
    if (action.to) navigate(action.to);
    else {
      document.getElementById(action.scrollTo)?.scrollIntoView({ behavior: "smooth" });
      if (action.event) window.dispatchEvent(new Event(action.event));
    }
  };

  return (
    <Box
      sx={{
        background: theme.palette.customGradientBackground,
        border: "1px solid rgba(0, 245, 159, 0.25)",
        borderRadius: "10px",
        p: 2,
        mb: 1,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="h6" color="text.primary" sx={{ fontWeight: 700 }}>
          Getting started
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {doneCount} of {steps.length} done
        </Typography>
        <LinearProgress
          variant="determinate"
          color="secondary"
          value={(doneCount / steps.length) * 100}
          sx={{ flexGrow: 1, maxWidth: 240, height: 6, borderRadius: 3 }}
        />
        <Tooltip title="Hide">
          <IconButton size="small" onClick={hide} sx={{ ml: "auto" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(5, 1fr)" },
          gap: 1.5,
          mt: 1.5,
        }}
      >
        {steps.map((step) => (
          <Box key={step.label} sx={{ display: "flex", gap: 1, opacity: step.done ? 0.6 : 1 }}>
            {step.done ? (
              <CheckCircleIcon color="secondary" fontSize="small" sx={{ mt: "2px" }} />
            ) : (
              <RadioButtonUncheckedIcon fontSize="small" sx={{ mt: "2px", color: "text.secondary" }} />
            )}
            <Box>
              <Typography
                variant="body2"
                color="text.primary"
                sx={{ fontWeight: 600, textDecoration: step.done ? "line-through" : "none" }}
              >
                {step.label}
              </Typography>
              {!step.done && step.help ? (
                <Typography variant="caption" color="text.secondary" display="block">
                  {step.help}
                </Typography>
              ) : null}
              {!step.done && step.action ? (
                <Button
                  size="small"
                  color="secondary"
                  sx={{ px: 0, minWidth: 0 }}
                  onClick={() => run(step.action)}
                >
                  {step.action.label} →
                </Button>
              ) : null}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default GettingStarted;
