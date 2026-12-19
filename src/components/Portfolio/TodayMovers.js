import React from "react";
import Box from "@mui/material/Box";
import { useDispatch } from "react-redux";
import { handleAssetDialog } from "../../actions/assetActions";
import Panel from "../Insights/Panel";
import TickerBadge from "../TickerBadge";

//The holdings that moved most today: the biggest gains, then the biggest losses.
const TodayMovers = ({ portfolio }) => {
  const dispatch = useDispatch();
  const open = (portfolio?.assets || []).filter(
    (h) => Number(h.sharesAmount) > 1e-9 && Number.isFinite(h.asset?.dailyChange)
  );
  const up = open
    .filter((h) => h.asset.dailyChange > 0)
    .sort((a, b) => b.asset.dailyChange - a.asset.dailyChange)
    .slice(0, 3);
  const down = open
    .filter((h) => h.asset.dailyChange < 0)
    .sort((a, b) => a.asset.dailyChange - b.asset.dailyChange)
    .slice(0, 3);
  const movers = [...up, ...down];
  if (!movers.length) return null;

  return (
    <Panel title="Today's movers">
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        {movers.map((h) => {
          const change = h.asset.dailyChange;
          return (
            <Box
              key={h._id}
              component="button"
              type="button"
              onClick={() => dispatch(handleAssetDialog(true, h.ticker))}
              sx={{
                all: "unset",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                p: 0.75,
                mx: -0.75,
                borderRadius: "10px",
                "&:hover": { bgcolor: "rgba(255,255,255,0.04)" },
                "&:focus-visible": { outline: "2px solid", outlineColor: "secondary.main" },
              }}
            >
              <TickerBadge ticker={h.ticker} size={30} />
              <Box
                sx={{
                  flexGrow: 1,
                  minWidth: 0,
                  fontSize: "0.875rem",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {h.name}
              </Box>
              <Box
                sx={{
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  color: change > 0 ? "secondary.main" : "error.main",
                }}
              >
                {`${change > 0 ? "+" : ""}${change.toFixed(2)} %`}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Panel>
  );
};

export default TodayMovers;
