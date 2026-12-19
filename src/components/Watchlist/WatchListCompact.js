import React from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Divider,
  Box,
  Container,
} from "@mui/material";

import AssetChip from "../Asset/AssetChip";
import { Link as RouterLink } from "react-router-dom";
import Link from "@mui/material/Link";

const WatchListCompact = (props) => {
  const { watchlistAssets } = props;
  return (
    <Box sx={{ mb: 1 }}>
      {/* <Card> */}
      <CardContent sx={{ p: 1 }}>
        <Typography variant="h5" component="h5" gutterBottom>
          Watchlist
        </Typography>
        <Divider />
      </CardContent>
      <Box sx={{ mb: 2 }}>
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
