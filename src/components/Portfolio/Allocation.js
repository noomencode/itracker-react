import React, { useState } from "react";
import { Box, Divider, Typography, CardContent } from "@mui/material";
import KeyboardDoubleArrowDownIcon from "@mui/icons-material/KeyboardDoubleArrowDown";
import KeyboardDoubleArrowUpIcon from "@mui/icons-material/KeyboardDoubleArrowUp";
import AllocationChart from "./AllocationChart";
import { useTheme } from "@mui/material/styles";

const Allocation = (props) => {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  const { performance } = props;
  const portfolioAssets = props.assets[0];

  const calculateAllocation = (category) => {
    const totalValue = performance.valueWithCrypto;
    const data = [];

    //Shown as the heading of the chart's hover box.
    data.name =
      { region: "Region", type: "Type", customType: "Characteristics" }[category] ||
      category;
    //Sold holdings have no value to allocate.
    portfolioAssets.assets
      .filter((ass) => Number(ass.sharesAmount) > 1e-9)
      .forEach((ass) => {
        const assetValue = ass.sharesAmount * ass.asset.priceInEur;
        const group =
          (category === "customType" ? ass.customType : ass.asset[category]) ||
          "Not described";
        data[group] = (data[group] || 0) + assetValue;
      });
    Object.keys(data).forEach((key) => {
      if (key !== "name") {
        data[key] = parseFloat(((data[key] / totalValue) * 100).toFixed(1));
      }
    });
    const dataInPercentages = [];
    dataInPercentages.push({ ...data });
    return dataInPercentages;
  };

  return (
    <Box sx={{ background: theme.palette.customGradientBackground, border: theme.palette.cardBorder, borderRadius: "16px", overflow: "hidden" }}>
      {/* <Card sx={{ marginBottom: 1 }}> */}
      <CardContent
        sx={{
          p: "14px 20px 8px",
          background: undefined,
          borderRadius: "5px",
        }}
      >
        <Typography
          variant="h5"
          color="text.primary"
          gutterBottom
          sx={{ display: "flex" }}
        >
          Portfolio allocation
          {open ? (
            <KeyboardDoubleArrowUpIcon
              sx={{ display: "flex", cursor: "pointer" }}
              onClick={() => {
                setOpen(!open);
              }}
            />
          ) : (
            <KeyboardDoubleArrowDownIcon
              sx={{ display: "flex", cursor: "pointer" }}
              onClick={() => {
                setOpen(!open);
              }}
            />
          )}
        </Typography>
        {open ? (
          <Box
            sx={{
              background: "transparent",
              p: 2,
              mb: "5px",
              borderRadius: "5px",
            }}
          >
            {/* <Divider sx={{ mb: 1 }} /> */}
            <AllocationChart
              title="Region"
              data={calculateAllocation("region")}
            />
            <AllocationChart title="Type" data={calculateAllocation("type")} />
            <AllocationChart
              title="Characteristics"
              data={calculateAllocation("customType")}
            />
          </Box>
        ) : null}
      </CardContent>
      {/* </Card> */}
    </Box>
  );
};

export default Allocation;
