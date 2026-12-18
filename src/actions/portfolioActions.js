import {
  PORTFOLIO_LIST_REQUEST,
  PORTFOLIO_LIST_SUCCESS,
  PORTFOLIO_LIST_FAIL,
  PORTFOLIO_ASSET_ADD_REQUEST,
  PORTFOLIO_ASSET_ADD_SUCCESS,
  PORTFOLIO_ASSET_ADD_FAIL,
  PORTFOLIO_ASSET_EDIT_REQUEST,
  PORTFOLIO_ASSET_EDIT_SUCCESS,
  PORTFOLIO_ASSET_EDIT_FAIL,
  CALC_PORTFOLIO,
  PORTFOLIO_DELETE_ASSETS_REQUEST,
  PORTFOLIO_DELETE_ASSETS_SUCCESS,
  PORTFOLIO_DELETE_ASSETS_FAIL,
  REMOVE_CUD_STATE,
} from "../constants/portfolioConstants";
import axios from "axios";
import { getWatchlistAssets } from "./watchlistActions";

//silent: loads the portfolio again without showing the loading view or errors.
export const getPortfolioAssets =
  ({ silent = false, refreshPrices: refresh = true } = {}) =>
  async (dispatch, getState) => {
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    try {
      if (!silent) dispatch({ type: PORTFOLIO_LIST_REQUEST });
      const { data } = await axios.get("/api/portfolio", config);
      dispatch({
        type: PORTFOLIO_LIST_SUCCESS,
        payload: data,
      });
      dispatch(calculatePortfolioPerformance(data));
    } catch (error) {
      if (silent) return;
      dispatch({
        type: PORTFOLIO_LIST_FAIL,
        payload:
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message,
      });
      return;
    }
    if (refresh) dispatch(refreshPrices());
  };

//The server refreshes prices at most every 5 minutes. If it did now, the
//portfolio and watchlist are loaded again with the new prices.
export const refreshPrices = () => async (dispatch, getState) => {
  const {
    userLogin: { userInfo },
  } = getState();
  try {
    const { data } = await axios.get("/api/assets/getQuotes", {
      headers: { Authorization: `Bearer ${userInfo.token}` },
    });
    if (data?.refreshed) {
      dispatch(getPortfolioAssets({ silent: true, refreshPrices: false }));
      dispatch(getWatchlistAssets({ silent: true }));
    }
  } catch (error) {
    //The prices shown stay as they were.
  }
};

export const addAssetToPortfolio =
  (body, assetId) => async (dispatch, getState) => {
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    try {
      dispatch({ type: PORTFOLIO_ASSET_ADD_REQUEST });
      const data = await axios.put(
        "/api/portfolio/assets",
        {
          name: body.name,
          ticker: body.ticker,
          customType: body.customType,
          sharesAmount: body.sharesAmount,
          spent: body.spent,
          spentInEur: body.spentInEur,
          assets: assetId,
        },
        config
      );
      dispatch({
        type: PORTFOLIO_ASSET_ADD_SUCCESS,
        payload: data,
      });
      dispatch(getPortfolioAssets());
    } catch (error) {
      dispatch({ type: PORTFOLIO_ASSET_ADD_FAIL });
    }
  };

export const deletePortfolioAssets =
  (selected) => async (dispatch, getState) => {
    const {
      userLogin: { userInfo },
    } = getState();
    const config = {
      data: { selected },
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    try {
      dispatch({ type: PORTFOLIO_DELETE_ASSETS_REQUEST });

      const { data } = await axios.delete("/api/portfolio/assets", config);
      dispatch({
        type: PORTFOLIO_DELETE_ASSETS_SUCCESS,
        payload: data,
      });
      dispatch(getPortfolioAssets());
    } catch (error) {
      dispatch({
        type: PORTFOLIO_DELETE_ASSETS_FAIL,
        payload:
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message,
      });
    }
  };

export const editPortfolioAsset = (body) => async (dispatch, getState) => {
  const {
    userLogin: { userInfo },
  } = getState();
  const config = {
    headers: {
      Authorization: `Bearer ${userInfo.token}`,
    },
  };
  try {
    dispatch({ type: PORTFOLIO_ASSET_EDIT_REQUEST });

    const { data } = await axios.put(
      `/api/portfolio/assets/${body.id}`,
      {
        name: body.name,
        customType: body.customType,
        sharesAmount: body.sharesAmount,
        spent: body.spent,
        spentInEur: body.spentInEur,
        profit: body.profit,
      },
      config
    );
    dispatch({
      type: PORTFOLIO_ASSET_EDIT_SUCCESS,
      payload: data,
    });
    dispatch(getPortfolioAssets());
    return true;
  } catch (error) {
    dispatch({
      type: PORTFOLIO_ASSET_EDIT_FAIL,
      payload:
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message,
    });
    return false;
  }
};

export const calculatePortfolioPerformance = (data) => async (dispatch) => {
  const { assets } = data[0];
  const portfolioLastUpdated = assets[0].asset.updatedAt;
  const date = new Date(portfolioLastUpdated);
  // Get individual date components
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  // Create the formatted date string
  const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}`;

  const totalWorth = assets.reduce((acc, myAsset) => {
    if (myAsset.asset.type !== "Cryptocurrency") {
      acc += myAsset.sharesAmount * myAsset.asset.priceInEur;
    }
    return acc;
  }, 0);
  const totalWorthOnPreviousClose = assets.reduce((acc, myAsset) => {
    if (myAsset.asset.type !== "Cryptocurrency") {
      let prevPrice;
      const currentDate = new Date().toISOString().slice(0, 10); // Extract YYYY-MM-DD part
      if (myAsset.asset.marketState !== "REGULAR") {
        if (myAsset.asset.regularMarketTime.slice(0, 10) < currentDate) {
          //If market is CLOSED and the last timestamp is not from today, then give regular price.
          prevPrice = myAsset.asset.priceInEur;
        } else {
          //If market is CLOSED and the last timestamp is from today, then give previous close price.
          prevPrice = myAsset.asset.regularMarketPreviousCloseInEur;
        }
      } else {
        prevPrice = myAsset.asset.regularMarketPreviousCloseInEur;
      }

      acc += myAsset.sharesAmount * prevPrice;
    }
    return acc;
  }, 0);
  const totalSpent = assets.reduce((acc, myAsset) => {
    if (myAsset.asset.type !== "Cryptocurrency") {
      acc += myAsset.spentInEur;
    }
    return acc;
  }, 0);
  const totalWorthWithCrypto = assets.reduce((acc, myAsset) => {
    acc += myAsset.sharesAmount * myAsset.asset.priceInEur;
    return acc;
  }, 0);
  const totalSpentWithCrypto = assets.reduce((acc, myAsset) => {
    acc += myAsset.spentInEur;
    return acc;
  }, 0);
  try {
    dispatch({
      type: CALC_PORTFOLIO,
      payload: {
        totalWorth: totalWorth,
        totalWorthOnPreviousClose: totalWorthOnPreviousClose,
        totalSpent: totalSpent,
        totalWorthWithCrypto: totalWorthWithCrypto,
        totalSpentWithCrypto: totalSpentWithCrypto,
        portfolioUpdated: formattedDate,
      },
    });
  } catch (error) {
    dispatch({
      type: "PORTFOLIO_CALC_FAIL",
      payload:
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message,
    });
  }
};
export const removeDataAction = () => (dispatch) =>
  dispatch({ type: REMOVE_CUD_STATE });
