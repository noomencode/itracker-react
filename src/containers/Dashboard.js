import AssetList from "../components/Portfolio/AssetList";
import Performance from "../components/Portfolio/Performance";
import History from "../components/Portfolio/History";
import Allocation from "../components/Portfolio/Allocation";
import Goals from "../components/Portfolio/Goals";
import Loading from "../components/Loading";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getPortfolioAssets } from "../actions/portfolioActions";
import { getTopAssets } from "../actions/assetActions";
import Welcome from "../components/Guide/Welcome";
import GettingStarted from "../components/Guide/GettingStarted";
import StockScroller from "../components/StockScroller";
import WatchListCompact from "../components/Watchlist/WatchListCompact";
import Message from "../components/Message";
import HeadlineStats from "../components/Portfolio/HeadlineStats";
import TodayMovers from "../components/Portfolio/TodayMovers";
import MixVsTarget from "../components/Portfolio/MixVsTarget";
import { getWatchlistAssets } from "../actions/watchlistActions";
import { getTransactions } from "../actions/transactionActions";

const Dashboard = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // dispatch(getTopAssets()).then(
    //   dispatch(getPortfolioAssets()).then(dispatch(getWatchlistAssets()))
    // );
    new Promise((resolve) => {
      resolve(dispatch(getTopAssets()));
    })
      .then(
        () => new Promise((resolve) => resolve(dispatch(getPortfolioAssets())))
      )
      .then(
        () => new Promise((resolve) => resolve(dispatch(getWatchlistAssets())))
      );
    // .then(
    //   () => new Promise((resolve) => resolve(dispatch(getTransactions())))
    // );
  }, [dispatch]);

  const { portfolioAssets, loading, error } = useSelector(
    (state) => state.portfolioList
  );
  const { watchlistAssets } = useSelector((state) => state.watchlist);
  const { topAssets, loading: topAssetLoading } = useSelector(
    (state) => state.topAssets
  );
  // const { transactions } = useSelector((state) => state.transactionsList);
  const renderMessage = (type) => {
    switch (type) {
      case "create":
        return (
          <Message severity="success" message="Asset added successfully." />
        );
      case "update":
        return (
          <Message severity="success" message="Asset updated successfully." />
        );
      case "delete":
        return (
          <Message severity="success" message="Asset deleted successfully." />
        );
      case "error":
        return (
          <Message
            severity="error"
            message="There was an error with your request"
          />
        );
      default:
        return null;
    }
  };

  const {
    loading: CUDloading,
    error: CUDerror,
    type: CUDtype,
  } = useSelector((state) => state.portfolioAssetCUD);
  // const portfolio = useSelector((state) => state.portfolio);
  //New portfolios do not have performance calculated yet.
  const performance = {
    value: 0,
    valuePreviousClose: 0,
    expenses: 0,
    dividends: 0,
    valueWithCrypto: 0,
    expensesWithCrypto: 0,
    ...portfolioAssets?.[0]?.performance,
  };
  const { history } = portfolioAssets?.length ? portfolioAssets[0] : [];
  const { goals } = portfolioAssets?.length ? portfolioAssets[0] : [];

  if (error && !portfolioAssets?.length) {
    return <Welcome />;
  } else if (
    loading ||
    topAssetLoading ||
    !portfolioAssets?.length
  ) {
    return <Loading open={loading} />;
  } else {
    return (
      <>
        {topAssets?.length ? <StockScroller topAssets={topAssets} /> : null}
        <Box
          sx={{
            maxWidth: 1600,
            mx: "auto",
            px: { xs: 1.5, md: 3 },
            py: { xs: 2, md: 3 },
          }}
        >
          {CUDloading === false && !CUDerror ? renderMessage(CUDtype) : null}
          {CUDerror ? renderMessage("error") : null}
          <GettingStarted
            portfolio={portfolioAssets[0]}
            watchlistAssets={watchlistAssets}
          />
          <HeadlineStats performance={performance} portfolio={portfolioAssets[0]} />
          <Grid container spacing={2.5}>
            <Grid item lg={9} xs={12}>
              <AssetList assets={portfolioAssets} />
            </Grid>
            <Grid item lg={3} xs={12}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Box id="portfolio-goals">
                  <Goals history={history} performance={performance} goals={goals} />
                </Box>
                <TodayMovers portfolio={portfolioAssets[0]} />
                <MixVsTarget portfolio={portfolioAssets[0]} />
                <Performance performance={performance} history={history} />
                <WatchListCompact watchlistAssets={watchlistAssets} />
                {history?.length ? <History history={history} /> : null}
                <Allocation performance={performance} assets={portfolioAssets} />
              </Box>
            </Grid>
          </Grid>
        </Box>
      </>
    );
  }
};

export default Dashboard;
