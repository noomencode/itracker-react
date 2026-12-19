import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Checkbox from "@mui/material/Checkbox";
import useMediaQuery from "@mui/material/useMediaQuery";
import TickerBadge from "../TickerBadge";
import { handleAssetDialog } from "../../actions/assetActions";
import Asset from "../Asset/Asset";
import { getComparator } from "../../utilities/sortingFunctions";
import EnhancedTableHead from "../EnhancedTableHead";
import DataTableToolbar from "./DataTableToolbar";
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
        minWidth: { lg: 250 },
        width: "26%",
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
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));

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

  const subtitleOf = (row) =>
    [
      row.customType && row.customType !== "N/A" ? row.customType : null,
      row.isSold ? null : `${parseFloat(row.sharesAmount.toFixed(2))} shares`,
    ]
      .filter(Boolean)
      .join(" · ");

  const SoldBadge = () => (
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
  );

  const TitleCell = ({ row, labelId, value, props }) => (
    <TableCell
      {...props}
      id={labelId}
      scope="row"
      sx={{ ...props.sx, padding: { xs: "10px 8px", lg: "12px 16px" }, cursor: "pointer", "&:hover .asset-name": { color: "secondary.main" } }}
      onClick={() => dispatch(handleAssetDialog(true, row.ticker))}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <TickerBadge ticker={row.ticker} />
        <Box sx={{ minWidth: 0 }}>
          <Box className="asset-name" sx={{ fontWeight: 600, fontSize: "0.9rem", transition: "color 0.15s" }}>
            {value}
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary", fontSize: "0.75rem", fontWeight: 400 }}>
            {subtitleOf(row)}
            {row.isSold ? <SoldBadge /> : null}
          </Box>
        </Box>
      </Box>
    </TableCell>
  );

  //Numbers as plain text: results in green or red, the rest in white.
  const formatValue = (value, labeltype, currency) => {
    if (labeltype === "eur" && typeof value === "number") {
      return `${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
    }
    if (labeltype === "percentage") return `${value} %`;
    if (labeltype === "currency" || labeltype === "eur") return `${value} ${currency}`;
    return `${value}`;
  };

  const NumberCell = ({ row, value, props, bar }) => {
    //For example profit % can't be calculated if nothing was spent.
    const isMissing =
      typeof value === "number" ? !Number.isFinite(value) : value === "NaN";
    const currency =
      props.labeltype === "eur" ? "€" : currencySymbol(row.currency);
    const isResult = props.type === "importantNumber";
    const number = Number(value);
    const { labeltype, type, ...cellProps } = props;
    const text = isMissing
      ? "N/A"
      : `${isResult && number > 0 ? "+" : ""}${formatValue(value, labeltype, currency)}`;
    return (
      <TableCell
        {...cellProps}
        align="right"
        sx={{
          ...cellProps.sx,
          px: { xs: 1, lg: 2 },
          whiteSpace: "nowrap",
          fontWeight: isResult ? 600 : 400,
          color: isMissing
            ? "text.secondary"
            : isResult
            ? number > 0
              ? "secondary.main"
              : number < 0
              ? "error.main"
              : "text.secondary"
            : "text.primary",
        }}
      >
        {bar && !isMissing ? (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1 }}>
            {text}
            <Box component="span" sx={{ width: 44, height: 6, borderRadius: 3, bgcolor: "rgba(255,255,255,0.08)", overflow: "hidden", display: "block" }}>
              <Box component="span" sx={{ width: `${Math.min(Math.max(number, 0), 100)}%`, height: 6, bgcolor: "secondary.main", display: "block" }} />
            </Box>
          </Box>
        ) : (
          text
        )}
      </TableCell>
    );
  };

  const pageRows = [
    ...visibleRows.filter((r) => !r.isSold).sort(getComparator(order, orderBy)),
    ...visibleRows.filter((r) => r.isSold).sort(getComparator(order, orderBy)),
  ].slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  //On phones the holdings are a list: name, value and today's change.
  const PhoneList = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1, px: 1.5, pb: 1.5 }}>
      {pageRows.map((row) => {
        const selectedRow = isSelected(row.id);
        const change = Number(row.isSold && row.saleChange !== undefined ? row.saleChange : row.dailyChange);
        return (
          <Box
            key={row.id}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              p: 1,
              pr: 1.5,
              borderRadius: "14px",
              bgcolor: "rgba(255,255,255,0.03)",
              border: selectedRow ? "1px solid" : "1px solid transparent",
              borderColor: selectedRow ? "secondary.main" : "transparent",
              opacity: row.isSold ? 0.65 : 1,
            }}
          >
            <Checkbox
              size="small"
              color="secondary"
              checked={selectedRow}
              onClick={(event) => handleClick(event, row)}
              inputProps={{ "aria-label": `Select ${row.name}` }}
              sx={{ p: 0.5 }}
            />
            <Box
              component="button"
              type="button"
              onClick={() => dispatch(handleAssetDialog(true, row.ticker))}
              sx={{
                all: "unset",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexGrow: 1,
                minWidth: 0,
              }}
            >
              <TickerBadge ticker={row.ticker} size={40} />
              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Box sx={{ fontWeight: 600, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {row.name}
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary", fontSize: "0.75rem" }}>
                  {subtitleOf(row)}
                  {row.isSold ? <SoldBadge /> : null}
                </Box>
              </Box>
              <Box sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                <Box sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
                  {row.isSold
                    ? formatValue(row.totalReturn, "eur", "€")
                    : formatValue(row.worth, "eur", "€")}
                </Box>
                <Box sx={{ fontSize: "0.75rem", color: change > 0 ? "secondary.main" : change < 0 ? "error.main" : "text.secondary" }}>
                  {Number.isFinite(change) ? `${change > 0 ? "+" : ""}${change.toFixed(2)} %` : "N/A"}
                </Box>
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );

  const CellMap = {
    title: TitleCell,
    number: NumberCell,
    importantNumber: NumberCell,
  };

  return (
    <Box
      sx={{
        width: "100%",
        borderRadius: "16px",
        background: theme.palette.customGradientBackground,
        border: theme.palette.cardBorder,
        overflow: "hidden",
      }}
    >
      <DataTableToolbar
        numSelected={selected.length}
        selected={selected}
        handleLayout={handleLayout}
        source={"portfolio"}
        soldCount={soldCount}
        openCount={rows.length - soldCount}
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
      {isPhone ? (
        <PhoneList />
      ) : (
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
            {pageRows.map((row, index) => {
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
                        : undefined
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
                          <TableCell key={cell.id} {...cell.cellProps} align="right" sx={{ ...cell.cellProps?.sx, px: { xs: 1, lg: 2 }, color: "text.secondary" }}>
                            —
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
                            bar={cell.id === "portfolioPercentage"}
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
      )}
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
