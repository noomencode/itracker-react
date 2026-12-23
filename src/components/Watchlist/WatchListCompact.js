import React from "react";
import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import Link from "@mui/material/Link";
import Panel from "../Insights/Panel";
import TickerBadge from "../TickerBadge";
import { formatPrice } from "../../utilities/formatPrice";

const SHOWN = 6;

//The watched assets closest to their target price, on the dashboard.
const WatchListCompact = (props) => {
  const { watchlistAssets } = props;
  const items = (watchlistAssets?.[0]?.assets || []).map((ass) => {
    const price = Number(ass.asset?.price);
    const target = Number(ass.targetPrice) || null;
    return {
      id: ass._id,
      name: ass.asset?.name || ass.name,
      ticker: ass.asset?.ticker,
      price,
      change: Number(ass.asset?.dailyChange),
      target,
      toTarget: target && price ? (target / price - 1) * 100 : null,
    };
  });
  //Closest to the target first, assets without a target last.
  items.sort((a, b) => (b.toTarget ?? -Infinity) - (a.toTarget ?? -Infinity));

  return (
    <Panel
      title="Watchlist"
      action={
        <Box component={RouterLink} to="/watchlist" sx={{ fontSize: "0.8rem", color: "secondary.main" }}>
          {items.length > SHOWN ? `See all ${items.length}` : "Open"}
        </Box>
      }
    >
      {items.length ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          {items.slice(0, SHOWN).map((item) => {
            const reached = item.toTarget !== null && item.toTarget >= 0;
            return (
              <Box
                key={item.id}
                sx={{ display: "flex", alignItems: "center", gap: 1.25, py: 0.5 }}
              >
                <TickerBadge ticker={item.ticker} size={30} />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Box sx={{ fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.name}
                  </Box>
                  <Box sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
                    {Number.isFinite(item.price) ? formatPrice(item.price) : "N/A"}
                    {Number.isFinite(item.change) ? (
                      <Box
                        component="span"
                        sx={{ ml: 0.75, color: item.change > 0 ? "secondary.main" : item.change < 0 ? "error.main" : "text.secondary" }}
                      >
                        {`${item.change > 0 ? "+" : ""}${item.change.toFixed(2)} %`}
                      </Box>
                    ) : null}
                  </Box>
                </Box>
                {item.toTarget === null ? (
                  <Box sx={{ fontSize: "0.75rem", color: "text.secondary" }}>No target</Box>
                ) : reached ? (
                  <Box
                    sx={{
                      px: 1,
                      py: 0.25,
                      borderRadius: "8px",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: "secondary.main",
                      bgcolor: "rgba(0, 245, 159, 0.12)",
                      border: "1px solid rgba(0, 245, 159, 0.3)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    At target
                  </Box>
                ) : (
                  <Box sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <Box sx={{ fontSize: "0.85rem", fontWeight: 600 }}>
                      {`${item.toTarget.toFixed(1)} %`}
                    </Box>
                    <Box sx={{ fontSize: "0.7rem", color: "text.secondary" }}>
                      {`to ${formatPrice(item.target)}`}
                    </Box>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Nothing on your watchlist yet. Add assets you are thinking of buying,
          with a target price, and follow them here.{" "}
          <Link component={RouterLink} to="/watchlist" color="secondary">
            Add to watchlist
          </Link>
        </Typography>
      )}
    </Panel>
  );
};

export default WatchListCompact;
