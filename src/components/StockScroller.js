import * as React from "react";
import Box from "@mui/material/Box";
import { keyframes } from "@mui/system";
import axios from "axios";

//The list is shown twice and moved by half its width, so it loops without a jump.
const slide = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

const symbols = { EUR: "€", USD: "$", GBP: "£", GBp: "p", SEK: "€" };
const formatPrice = (price, currency) => {
  const value = Number(price);
  if (!Number.isFinite(value)) return "";
  const digits = value >= 1 ? 2 : 4;
  return `${value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${symbols[currency] || currency || ""}`;
};

//A slim strip of the stocks people look at most today on Yahoo Finance.
const StockScroller = ({ topAssets }) => {
  const [popular, setPopular] = React.useState([]);
  React.useEffect(() => {
    let active = true;
    axios
      .get("/api/assets/popular")
      .then(({ data }) => active && Array.isArray(data) && setPopular(data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  //Until the list arrives, or if Yahoo is unavailable, show the app's own list.
  const items = (popular.length ? popular : topAssets || []).filter((a) => a.ticker);
  if (!items.length) return null;
  //About 4 seconds per item keeps it calm and readable.
  const duration = Math.max(30, items.length * 4);

  const Item = ({ asset, hidden }) => {
    const change = Number(asset.dailyChange) || 0;
    return (
      <Box
        component="a"
        href={`https://finance.yahoo.com/quote/${encodeURIComponent(asset.ticker)}`}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={hidden ? -1 : 0}
        aria-hidden={hidden ? "true" : undefined}
        title={`${asset.name} on Yahoo Finance`}
        sx={{
          color: "inherit",
          textDecoration: "none",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "baseline",
          gap: 1,
          px: 2,
          py: 0.5,
          whiteSpace: "nowrap",
          borderRight: "1px solid rgba(194,224,255,0.08)",
          fontSize: "0.85rem",
          borderRadius: "8px",
          "&:hover .ticker, &:focus-visible .ticker": { color: "secondary.main" },
          "&:focus-visible": { outline: "2px solid", outlineColor: "secondary.main" },
        }}
      >
        <Box component="span" className="ticker" sx={{ fontWeight: 700, transition: "color 0.15s" }}>
          {asset.ticker.split(/[.=^]/)[0]}
        </Box>
        <Box component="span" sx={{ color: "text.secondary" }}>
          {formatPrice(asset.price, asset.currency)}
        </Box>
        <Box
          component="span"
          sx={{
            fontWeight: 600,
            color: change > 0 ? "secondary.main" : change < 0 ? "error.main" : "text.secondary",
          }}
        >
          {`${change > 0 ? "▲" : change < 0 ? "▼" : ""} ${Math.abs(change).toFixed(2)} %`}
        </Box>
      </Box>
    );
  };

  return (
    <Box
      component="section"
      aria-label="Popular stocks today"
      sx={(theme) => ({
        display: "flex",
        alignItems: "center",
        mb: { xs: 2, md: 2.5 },
        borderRadius: "14px",
        background: theme.palette.customGradientBackground,
        border: theme.palette.cardBorder,
        overflow: "hidden",
        height: 44,
      })}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          height: "100%",
          flexShrink: 0,
          fontSize: "0.75rem",
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "text.secondary",
          borderRight: "1px solid rgba(194,224,255,0.08)",
        }}
      >
        <Box component="span" sx={{ width: 8, height: 8, borderRadius: 999, bgcolor: "secondary.main", boxShadow: "0 0 0 4px rgba(0,245,159,0.15)" }} />
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          Popular today
        </Box>
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          overflow: "hidden",
          maskImage: "linear-gradient(90deg, transparent, #000 40px, #000 calc(100% - 40px), transparent)",
          "&:hover .track, &:focus-within .track": { animationPlayState: "paused" },
          "@media (prefers-reduced-motion: reduce)": { overflowX: "auto" },
        }}
      >
        <Box
          className="track"
          sx={{
            display: "inline-flex",
            animation: `${slide} ${duration}s linear infinite`,
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          }}
        >
          {items.map((asset) => (
            <Item key={asset._id || asset.ticker} asset={asset} />
          ))}
          <Box component="span" sx={{ display: "contents", "@media (prefers-reduced-motion: reduce)": { display: "none" } }}>
            {items.map((asset) => (
              <Item key={`copy-${asset._id || asset.ticker}`} asset={asset} hidden />
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StockScroller;
