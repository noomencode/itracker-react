import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import Chip from "@mui/material/Chip";
import TableContainer from "@mui/material/TableContainer";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Checkbox from "@mui/material/Checkbox";
import { handleAssetDialog } from "../../actions/assetActions";
import Asset from "../Asset/Asset";
import { getComparator } from "../../utilities/sortingFunctions";
import EnhancedTableHead from "../EnhancedTableHead";
import DataTableToolbar from "./DataTableToolbar";
import SmallChip from "../SmallChip";
import { formatPrice } from "../../utilities/formatPrice";
import TableFilters from "../TableFilters";
import {
  applyTableFilters,
  emptyFilters,
  isFiltered,
  optionsFrom,
} from "../../utilities/tableFilters";

//Holdings with no shares left: everything was sold.
const isSoldHolding = (holding) => !(Number(holding.sharesAmount) > 1e-9);
//Columns that only mean something for shares still owned.
const OPEN_ONLY = [
  "profit",
  "profitEUR",
  "worth",
  "costEUR",
  "avgPurchasePrice",
  "portfolioPercentage",
];
const SHOW_SOLD_KEY = "showSoldHoldings";

const FILTERS = {
  searchFields: ["name", "ticker"],
  facets: [
    {
      id: "type",
      label: "Type",
      options: (rows) => optionsFrom(rows, "customType"),
      test: (row, value) => row.customType === value,
    },
    {
      id: "result",
      label: "Result",
      options: () => [
        { value: "profit", label: "In profit" },
        { value: "loss", label: "In loss" },
      ],
      //Sold holdings by what they made, the others by their open profit.
      test: (row, value) => {
        const result = row.isSold ? row.totalReturn : row.profitEUR;
        return value === "profit" ? result > 0 : result < 0;
      },
    },
  ],
};

//Symbol shown after amounts in the asset's own currency. Prices of Swedish
//assets are converted to EUR when they are fetched.
const currencySymbols = { EUR: "€", SEK: "€", USD: "$", GBP: "£", GBp: "p" };
const currencySymbol = (currency) =>
  currencySymbols[currency] || currency || "";

const round2 = (value) => parseFloat(value.toFixed(2));

function assignColor(val1, val2) {
  return val1 >= val2 ? "secondary" : "error";
}

const headCells = [
  {
    id: "name",
    type: "title",
    specification: "main",
    label: "Name",
    cellProps: {
      component: "th",
      sx: {
        fontSize: { xs: "0.7em", lg: "0.9em" },
        fontWeight: 600,
        maxWidth: { xs: 145, md: "100%", lg: "100%" },
        width: "20%",
        padding: 0,
      },
    },
    chipProps: {
      sx: {
        fontSize: "0.9em",
        fontWeight: 600,
        cursor: "pointer",
        borderRadius: "5px",
        width: "100%",
        "&:hover": {
          backgroundColor: "secondary.main",
        },
      },
      variant: "outlined",
    },
  },
  {
    id: "currentPrice",
    specification: "main",
    type: "number",
    labeltype: "currency",
    label: "Price",
  },
  {
    id: "dailyChange",
    specification: "main",
    type: "importantNumber",
    labeltype: "percentage",
    cellProps: {
      sx: {
        width: "5%",
      },
    },
    label: "Change",
  },
  {
    id: "profit",
    specification: "main",
    labeltype: "percentage",
    type: "importantNumber",
    cellProps: {
      sx: { width: "5%" },
    },
    label: "Profit %",
  },
  {
    id: "profitEUR",
    specification: "main",
    labeltype: "eur",
    type: "importantNumber",
    cellProps: {
      sx: { width: "10%" },
    },
    label: "Profit",
  },
  {
    id: "totalReturn",
    specification: "extra",
    labeltype: "eur",
    type: "importantNumber",
    cellProps: {
      sx: { width: "10%" },
    },
    label: "Incl. sales & dividends",
  },
  {
    id: "worth",
    type: "number",
    specification: "extra",
    labeltype: "eur",

    cellProps: {
      sx: { width: "10%" },
    },
    label: "Value",
  },
  {
    id: "costEUR",
    type: "number",
    specification: "extra",
    labeltype: "eur",

    cellProps: {
      sx: { width: "10%" },
    },
    label: "Cost",
  },
  {
    id: "avgPurchasePrice",
    type: "number",
    specification: "extra",
    labeltype: "currency",
    cellProps: {
      sx: { width: "5%" },
    },
    label: "Purchase price",
  },
  {
    id: "portfolioPercentage",
    type: "number",
    specification: "extra",
    labeltype: "percentage",

    cellProps: {
      sx: { width: "5%" },
    },
    label: "% of portfolio",
  },
  {
    id: "averageAnalystRating",
    type: "number",
    specification: "extra",
    cellProps: {
      sx: { width: "15%" },
    },
    label: "Analyst rating",
  },
];

const EnhancedTable = (props) => {
  const portfolioAssets = props.assets.assets[0].assets;
  const [order, setOrder] = useState("desc");
  const [orderBy, setOrderBy] = useState("worth");
  const [selected, setSelected] = useState([]);
  const [layout, setLayout] = useState("full");
  const [cells, setCells] = useState(headCells);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const changeFilters = (value) => {
    setFilters(value);
    setSelected([]);
    setPage(0);
  };
  const [showSold, setShowSold] = useState(
    () => localStorage.getItem(SHOW_SOLD_KEY) === "true"
  );
  const handleShowSold = (value) => {
    localStorage.setItem(SHOW_SOLD_KEY, String(value));
    setShowSold(value);
    setSelected([]);
    setPage(0);
  };
  const { dialog } = useSelector((state) => state.assetDialog);
  const { totalWorthWithCrypto } = useSelector(
    (state) => state.portfolio
  );
  // const { assets } = useSelector(
  //   (state) => state.portfolioList.portfolioAssets[0]
  // );
  const dispatch = useDispatch();
  const theme = useTheme();

  useEffect(() => {
    if (layout === "small") {
      const minifiedCells = headCells.filter((i) => i.specification === "main");
      setCells(minifiedCells);
    } else {
      setCells(headCells);
    }
  }, [layout]);

  const handleLayout = (layoutSwitch) => {
    if (layoutSwitch) {
      setLayout("small");
    } else {
      setLayout("full");
    }
  };

  const rows = portfolioAssets.map((myAsset) => {
    const { customType, spent, spentInEur, sharesAmount, name, ticker, _id } =
      myAsset;
    const { price, priceInEur, dailyChange, averageAnalystRating, currency } =
      myAsset.asset;
    //Value and profit are in EUR, like the portfolio totals. That includes
    //gains and losses from the exchange rate.
    const worthEur = priceInEur * sharesAmount;
    const costEur = spentInEur || 0;
    const profitEur = worthEur - costEur;
    return {
      name: name,
      ticker: ticker,
      profit: costEur > 0 ? round2((profitEur / costEur) * 100) : NaN,
      profitEUR: round2(profitEur),
      totalReturn: round2(
        profitEur + (myAsset.realizedProfit || 0) + (myAsset.profit || 0)
      ),
      costEUR: round2(costEur),
      currentPrice: formatPrice(price),
      avgPurchasePrice: parseFloat(
        (spent / sharesAmount).toFixed(spent / sharesAmount > 1 ? 2 : 6)
      ),
      dailyChange: parseFloat(dailyChange).toFixed(2),
      worth: round2(worthEur),
      spent: parseFloat(spent),
      spentInEur: parseFloat(spentInEur),
      sharesAmount: parseFloat(sharesAmount),
      customType: customType,
      portfolioPercentage: totalWorthWithCrypto
        ? parseFloat(
            (((priceInEur * sharesAmount) / totalWorthWithCrypto) * 100).toFixed(
              0
            )
          )
        : 0,
      averageAnalystRating: averageAnalystRating || "N/A",
      currency: currency,
      id: _id,
      isSold: isSoldHolding(myAsset),
      //Profit % of the sales, compared with what the sold shares cost.
      saleChange:
        myAsset.sales?.costInEur > 0
          ? ((myAsset.sales.profit / myAsset.sales.costInEur) * 100).toFixed(2)
          : undefined,
    };
  });
  const soldCount = rows.filter((r) => r.isSold).length;
  //Sold holdings are hidden unless asked for, and listed after the open ones.
  const listedRows = showSold ? rows : rows.filter((r) => !r.isSold);
  const visibleRows = applyTableFilters(listedRows, filters, FILTERS);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = visibleRows.map((n) => {
        return {
          name: n.name,
          ticker: n.ticker,
          currency: n.currency,
          spent: n.spent,
          spentInEur: n.spentInEur,
          sharesAmount: n.sharesAmount,
          customType: n.customType,
          id: n.id,
        };
      });
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, row) => {
    const {
      name,
      ticker,
      id,
      spent,
      currency,
      spentInEur,
      sharesAmount,
      customType,
    } = row;
    const selectedIndex = selected.findIndex((r) => {
      return r.id === id;
    });
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, {
        name: name,
        ticker: ticker,
        id: id,
        currency: currency,
        sharesAmount: sharesAmount,
        spent: spent,
        spentInEur: spentInEur,
        customType: customType,
      });
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }

    setSelected(newSelected);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const isSelected = (id) => selected.findIndex((r) => r.id === id) !== -1;

  const TitleCell = ({ row, labelId, value, props, chipProps }) => (
    <TableCell
      {...props}
      id={labelId}
      scope="row"
      padding="normal"
      onClick={(event) => dispatch(handleAssetDialog(true, row.ticker))}
    >
      <Chip
        {...chipProps}
        label={
          row.isSold ? (
            <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              {value}
              <Box
                component="span"
                sx={{
                  px: 0.75,
                  border: 1,
                  borderColor: "text.secondary",
                  borderRadius: "10px",
                  fontSize: "0.65rem",
                  lineHeight: "16px",
                  color: "text.secondary",
                }}
              >
                Sold
              </Box>
            </Box>
          ) : (
            value
          )
        }
      />
    </TableCell>
  );

  const NumberCell = ({ row, value, props, chipProps }) => {
    const percentage = "%";
    //For example profit % can't be calculated if nothing was spent.
    const isMissing =
      typeof value === "number"
        ? !Number.isFinite(value)
        : value === "NaN";
    const currency =
      props.labeltype === "eur" ? "€" : currencySymbol(row.currency);
    return (
      <TableCell {...props} align="right" sx={{ padding: { xs: 0, lg: 2 } }}>
        {/* <SmallChip value={value} valueType={props.labelType} height='2em' width='4em'/> */}
        <Chip
          {...chipProps}
          label={
            isMissing
              ? "N/A"
              : props.labeltype === "percentage"
              ? `${value} ${percentage}`
              : props.labeltype === "currency" || props.labeltype === "eur"
              ? `${value} ${currency}`
              : `${value}`
          }
          variant="outlined"
          sx={{
            width: "100%",
            borderRadius: "5px",
            bgcolor:
              props.type === "importantNumber"
                ? value > 0
                  ? "rgba(0, 245, 159, 0.2)"
                  : "rgba(251, 93, 137, 0.2)"
                : undefined,
          }}
          color={
            props.type === "importantNumber" ? assignColor(value, 0) : "default"
          }
        ></Chip>
      </TableCell>
    );
  };

  const CellMap = {
    title: TitleCell,
    number: NumberCell,
    importantNumber: NumberCell,
  };

  return (
    <Box sx={{ width: "100%" }}>
      <DataTableToolbar
        numSelected={selected.length}
        selected={selected}
        handleLayout={handleLayout}
        source={"portfolio"}
        soldCount={soldCount}
        showSold={showSold}
        handleShowSold={handleShowSold}
        onToggleFilter={() => setFilterOpen(!filterOpen)}
        filterActive={filterOpen || isFiltered(filters)}
      />
      <TableFilters
        open={filterOpen}
        config={FILTERS}
        rows={listedRows}
        filters={filters}
        onChange={changeFilters}
        shown={visibleRows.length}
        total={listedRows.length}
      />
      <TableContainer
      // sx={{
      //   background: theme.palette.customGradientBackground,
      // }}
      >
        <Table aria-labelledby="tableTitle" size="medium">
          <EnhancedTableHead
            numSelected={selected.length}
            order={order}
            orderBy={orderBy}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            rowCount={visibleRows.length}
            headCells={cells}
          />
          <TableBody>
            {[
              ...visibleRows.filter((r) => !r.isSold).sort(getComparator(order, orderBy)),
              ...visibleRows.filter((r) => r.isSold).sort(getComparator(order, orderBy)),
            ]
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, index) => {
                const isItemSelected = isSelected(row.id);
                const labelId = `enhanced-table-checkbox-${index}`;
                return (
                  <TableRow
                    hover
                    role="checkbox"
                    aria-checked={isItemSelected}
                    tabIndex={-1}
                    key={row.id}
                    selected={isItemSelected}
                    sx={
                      row.isSold
                        ? {
                            opacity: 0.6,
                            background: "transparent",
                            "& td:first-of-type": {
                              borderLeft: "3px dashed rgba(178, 186, 194, 0.5)",
                            },
                          }
                        : { background: theme.palette.customGradientBackground }
                    }
                  >
                    <TableCell padding="checkbox" sx={{ padding: 0 }}>
                      <Checkbox
                        onClick={(event) => handleClick(event, row)}
                        color="secondary"
                        checked={isItemSelected}
                        inputProps={{
                          "aria-labelledby": labelId,
                        }}
                      />
                    </TableCell>
                    {cells.map((cell) => {
                      if (row.isSold && OPEN_ONLY.includes(cell.id)) {
                        return (
                          <TableCell key={cell.id} {...cell.cellProps} align="right" sx={{ padding: { xs: 0, lg: 2 } }}>
                            <Chip label="—" variant="outlined" sx={{ width: "100%", borderRadius: "5px", borderStyle: "dashed" }} />
                          </TableCell>
                        );
                      }
                      if (row[cell.id] !== undefined) {
                        const Cell = CellMap[cell.type];
                        let value = row[cell.id];
                        const props = { ...cell.cellProps };
                        //Sold holdings show the profit % of their sales
                        //instead of today's change.
                        if (
                          row.isSold &&
                          cell.id === "dailyChange" &&
                          row.saleChange !== undefined
                        ) {
                          value = row.saleChange;
                          props.title = "Profit % at sale";
                        }
                        if (cell.type === "importantNumber") {
                          props.type = cell.type;
                        }
                        if (cell.labeltype) {
                          props.labeltype = cell.labeltype;
                        }
                        return (
                          <Cell
                            key={cell.id}
                            props={props}
                            chipProps={{ ...cell.chipProps }}
                            row={row}
                            value={value}
                          />
                        );
                      } else {
                        return null;
                      }
                    })}
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography
        variant="h6"
        component="span"
        color="text.secondary"
        sx={{ paddingTop: 2, paddingLeft: 2 }}
      >
        {/* Last updated: {portfolioUpdated} */}
      </Typography>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={visibleRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      {dialog.dialogOpen ? <Asset ticker={dialog.ticker} /> : ""}
    </Box>
  );
};

export default EnhancedTable;
