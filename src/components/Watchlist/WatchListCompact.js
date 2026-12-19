import React from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Container,
} from "@mui/material";

import AssetChip from "../Asset/AssetChip";
import { Link as RouterLink } from "react-router-dom";
import Link from "@mui/material/Link";

const WatchListCompact = (props) => {
  const { watchlistAssets } = props;
  return (
    <Box sx={(theme) => ({ background: theme.palette.customGradientBackground, border: theme.palette.cardBorder, borderRadius: "16px", overflow: "hidden" })}>
      <CardContent sx={{ p: "14px 20px 8px" }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Watchlist
        </Typography>
      </CardContent>
      <Box sx={{ px: 2.5, pb: 2 }}>
        {watchlistAssets?.[0]?.assets?.length ? (
          watchlistAssets[0].assets.map((ass, index) => (
            <AssetChip
              key={index}
              assetName={ass.name}
              currentPrice={ass.asset.price}
              dailyChange={ass.asset.dailyChange?.toFixed(2)}
              marketState={ass.asset.marketState}
              watchlistChip
              watchlistTarget={ass.targetPrice}
            />
          ))
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
            Nothing on your watchlist yet. Add assets you are thinking of
            buying, with a target price, and follow them here.{" "}
            <Link component={RouterLink} to="/watchlist" color="secondary">
              Add to watchlist
            </Link>
          </Typography>
        )}
      </Box>
      {/* </Card> */}
    </Box>
  );
};

export default WatchListCompact;
