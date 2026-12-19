import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Box, Button, Grid, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import VisibilityIcon from "@mui/icons-material/Visibility";
import InsightsIcon from "@mui/icons-material/Insights";
import GuideCard from "./GuideCard";
import Form from "../Form";
import { formFields } from "../../utilities/formFields";

//The dashboard of a portfolio without assets: what the app does and the
//ways to start.
const Welcome = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.userLogin);
  const [isAdding, setIsAdding] = useState(false);

  return (
    <Box sx={{ m: 2 }}>
      <Box
        sx={{
          background: theme.palette.customGradientBackground,
          borderRadius: "10px",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          p: { xs: 3, md: 5 },
          mb: 2,
          display: "flex",
          alignItems: "center",
          gap: 3,
        }}
      >
        <InsightsIcon
          color="secondary"
          sx={{ fontSize: 72, display: { xs: "none", sm: "block" } }}
        />
        <Box>
          <Typography variant="h4" color="text.primary" sx={{ fontWeight: 800 }}>
            Welcome{userInfo?.name ? `, ${userInfo.name}` : ""}!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 760 }}>
            Track all your investments in one place: what they are worth today,
            your profit from sales and dividends, and your return year by year,
            all in EUR. Everything is calculated from your transactions, so
            the more complete they are, the more accurate your numbers.
          </Typography>
        </Box>
      </Box>

      <Typography variant="h5" color="text.primary" sx={{ mb: 1, ml: 0.5 }}>
        Get started
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <GuideCard
            step={1}
            icon={<FileUploadIcon />}
            title="Import your transactions"
            text="The fastest way: upload an account statement (CSV) from your broker. Purchases, sales and dividends are added with their dates, and the assets are added to your portfolio. Importing the same file again never adds anything twice."
          >
            <Button
              variant="contained"
              color="secondary"
              startIcon={<FileUploadIcon />}
              onClick={() => navigate("/transactions?import=1")}
            >
              Import CSV
            </Button>
          </GuideCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <GuideCard
            step={2}
            icon={<AddCircleOutlineIcon />}
            title="Or add an asset by hand"
            text="Search for a stock, ETF or cryptocurrency, then enter how many shares you bought, what you paid and when. The purchase is saved as a transaction. Later sales and dividends are added from the asset list."
          >
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<AddCircleOutlineIcon />}
              onClick={() => setIsAdding(!isAdding)}
            >
              {isAdding ? "Hide form" : "Add an asset"}
            </Button>
          </GuideCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <GuideCard
            step={3}
            icon={<VisibilityIcon />}
            title="Watch assets you like"
            text="Keep a watchlist of assets you are thinking of buying, with a target price and a note. They are shown on your dashboard, so you see when the price comes close."
          >
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<VisibilityIcon />}
              onClick={() => navigate("/watchlist")}
            >
              Open watchlist
            </Button>
          </GuideCard>
        </Grid>
      </Grid>

      {isAdding && (
        <Box sx={{ mt: 2 }}>
          <Form
            formType="Add"
            formContext="portfolio"
            fields={formFields["portfolio"].add}
            formTitle="Add new asset"
            handleClose={() => setIsAdding(false)}
          />
        </Box>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, ml: 0.5 }}>
        Tip: after importing older transactions, click Recalculate history on
        the Transactions page to see the value and return of past years.
      </Typography>
    </Box>
  );
};

export default Welcome;
