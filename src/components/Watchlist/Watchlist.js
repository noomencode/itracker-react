import { Box, CardContent, Typography, Divider } from "@mui/material";
import React, { useEffect } from "react";
import WatchlistTable from "./WatchlistTable";
import { Button, Grid } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import GuideCard from "../Guide/GuideCard";
import Form from "../Form";
import { formFields } from "../../utilities/formFields";
import { useDispatch, useSelector } from "react-redux";
import { getWatchlistAssets } from "../../actions/watchlistActions";

const Watchlist = (props) => {
  const [isAdding, setIsAdding] = React.useState(true);
  let rows = [];
  const { watchlistAssets } = props;

  if (watchlistAssets?.length) {
    rows = watchlistAssets[0].assets.map((ass, index) => {
      const { asset } = ass;
      return {
        name: asset.name,
        ticker: asset.ticker,
        price: asset.price || "N/A",
        change: asset.dailyChange?.toFixed(2) || "N/A",
        targetPrice: ass.targetPrice?.toFixed(2) || "N/A",
        targetPercentage: ass.targetPrice
          ? `${-(100 - (ass.targetPrice / asset.price) * 100).toFixed(2)} %`
          : "N/A",
        comment: ass.comment || "N/A",
        fiftyTwoWeekLow: asset.fiftyTwoWeekLow?.toFixed(2) || "N/A",
        fiftyTwoWeekHigh: asset.fiftyTwoWeekHigh?.toFixed(2) || "N/A",
        forwardPE: asset.forwardPE?.toFixed(2) || "N/A",
        trailingPE: asset.trailingPE?.toFixed(2) || "N/A",
        priceToBook: asset.priceToBook?.toFixed(2) || "N/A",
        trailingAnnualDividendYield: asset.trailingAnnualDividendYield
          ? (asset.trailingAnnualDividendYield * 100)?.toFixed(2)
          : "N/A",
        customType: ass.customType,
        key: index,
        id: ass._id,
      };
    });
  }

  return (
    <>
      <Box sx={{ p: 1 }}>
        <Typography variant="h5" color="text.primary" gutterBottom>
          Watchlist
        </Typography>
        <Divider />
        {rows.length ? (
          <WatchlistTable rows={rows} />
        ) : (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ textAlign: "center", my: 3 }}>
              <VisibilityIcon color="secondary" sx={{ fontSize: 56 }} />
              <Typography variant="h5" color="text.primary" sx={{ fontWeight: 700 }}>
                Your watchlist is empty
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 680, mx: "auto", mt: 1 }}>
                Add stocks, ETFs or cryptocurrencies you are thinking of
                buying. Set the price you would like to buy at and keep a note
                of why.
              </Typography>
            </Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} md={4}>
                <GuideCard
                  icon={<TrackChangesIcon />}
                  title="Target price"
                  text="The price you would buy at. The list shows how far the current price is from it, and the dashboard shows your watched assets next to your portfolio."
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <GuideCard
                  icon={<QueryStatsIcon />}
                  title="Key numbers"
                  text="See the 52-week low and high, P/E ratios, price to book and dividend yield of each asset side by side, to compare them before buying."
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <GuideCard
                  icon={<AddCircleOutlineIcon />}
                  title="Add your first asset"
                  text="Search by name or ticker. The target price and comment are optional and can be changed later."
                >
                  {!isAdding && (
                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={<AddCircleOutlineIcon />}
                      onClick={() => setIsAdding(true)}
                    >
                      Add to watchlist
                    </Button>
                  )}
                </GuideCard>
              </Grid>
            </Grid>
            {isAdding && (
              <Form
                formType="Add"
                formContext="watchlist"
                fields={formFields["watchlist"].add}
                formTitle="Add to watchlist"
                handleClose={() => setIsAdding(false)}
              />
            )}
          </Box>
        )}
      </Box>
    </>
  );
};

export default Watchlist;
