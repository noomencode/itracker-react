import * as React from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Checkbox from "@mui/material/Checkbox";
import Tooltip from "@mui/material/Tooltip";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import EnhancedTableToolbar from "../EnhancedTableToolbar";
import EnhancedTableHead from "../EnhancedTableHead";
import TableFilters from "../TableFilters";
import TickerBadge from "../TickerBadge";
import { formatPrice } from "../../utilities/formatPrice";
import {
  applyTableFilters,
  emptyFilters,
  isFiltered,
  optionsFrom,
} from "../../utilities/tableFilters";

const FILTERS = {
  searchFields: ["name", "ticker", "comment"],
  searchLabel: "Search by name, ticker or comment",
  facets: [
    {
      id: "type",
      label: "Type",
      options: (rows) => optionsFrom(rows, "customType"),
      test: (row, value) => row.customType === value,
    },
    {
      id: "target",
      label: "Target",
      options: () => [{ value: "reached", label: "At or below target" }],
      test: (row) => row.targetPrice !== null && row.price !== null && row.price <= row.targetPrice,
    },
  ],
};

const headCells = [
  { id: "name", numeric: false, disablePadding: true, label: "Asset" },
  { id: "price", numeric: true, label: "Price" },
  { id: "change", numeric: true, label: "Today" },
  { id: "targetPrice", numeric: true, label: "Target" },
  { id: "toTarget", numeric: true, label: "To target" },
  { id: "range", numeric: false, label: "52-week range" },
  { id: "forwardPE", numeric: true, label: "Fwd P/E" },
  { id: "trailingPE", numeric: true, label: "P/E" },
  { id: "priceToBook", numeric: true, label: "P/B" },
  { id: "dividendYield", numeric: true, label: "Div. yield" },
  { id: "comment", numeric: false, label: "Comment" },
];

const currencySymbols = { EUR: "€", SEK: "€", USD: "$", GBP: "£", GBp: "p" };
const withCurrency = (value, currency) =>
  value === null ? "—" : `${formatPrice(value)} ${currencySymbols[currency] || currency || ""}`.trim();
const ratio = (value) => (value === null ? "—" : value.toFixed(2));
const signed = (value) =>
  value === null ? "—" : `${value > 0 ? "+" : ""}${value.toFixed(2)} %`;
const signColor = (value) =>
  value === null || value === 0 ? "text.secondary" : value > 0 ? "secondary.main" : "error.main";
const atTarget = (row) =>
  row.targetPrice !== null && row.price !== null && row.price <= row.targetPrice;

//Sorts by a column; rows without a value always come last.
const sortRows = (rows, order, orderBy) => {
  const key = orderBy === "range" ? "rangePosition" : orderBy;
  const valueOf = (row) => {
    if (key === "rangePosition") return rangePosition(row);
    const value = row[key];
    return value === "" ? null : value;
  };
  return rows.slice().sort((a, b) => {
    const x = valueOf(a);
    const y = valueOf(b);
    if (x === null || x === undefined) return y === null || y === undefined ? 0 : 1;
    if (y === null || y === undefined) return -1;
    const result =
      typeof x === "string" ? x.localeCompare(y) : x < y ? -1 : x > y ? 1 : 0;
    return order === "asc" ? result : -result;
  });
};

//Where the price is between the 52-week low (0) and high (1).
const rangePosition = (row) => {
  const { fiftyTwoWeekLow: low, fiftyTwoWeekHigh: high, price } = row;
  if (low === null || high === null || price === null || high <= low) return null;
  return Math.min(Math.max((price - low) / (high - low), 0), 1);
};

//A line from the 52-week low to the high, with a dot at the price now.
const RangeBar = ({ row }) => {
  const position = rangePosition(row);
  if (position === null) return <Box sx={{ color: "text.secondary" }}>—</Box>;
  return (
    <Tooltip
      title={`Low ${formatPrice(row.fiftyTwoWeekLow)} · now ${formatPrice(row.price)} · high ${formatPrice(row.fiftyTwoWeekHigh)}`}
      placement="top"
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "0.75rem", color: "text.secondary" }}>
        <Box component="span" sx={{ minWidth: 36, textAlign: "right" }}>
          {formatPrice(row.fiftyTwoWeekLow)}
        </Box>
        <Box sx={{ position: "relative", width: 72, height: 4, borderRadius: 2, bgcolor: "rgba(194, 224, 255, 0.12)" }}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: `${position * 100}%`,
              width: 10,
              height: 10,
              borderRadius: "50%",
              bgcolor: "secondary.main",
              border: "2px solid #13253b",
              transform: "translate(-50%, -50%)",
            }}
          />
        </Box>
        <Box component="span" sx={{ minWidth: 36 }}>
          {formatPrice(row.fiftyTwoWeekHigh)}
        </Box>
      </Box>
    </Tooltip>
  );
};

//How far the price is from the target; a badge once it is reached.
const ToTarget = ({ row }) => {
  if (row.toTarget === null) return <Box component="span" sx={{ color: "text.secondary" }}>—</Box>;
  if (atTarget(row)) {
    return (
      <Box
        component="span"
        sx={{
          px: 1,
          py: 0.25,
          borderRadius: "8px",
          fontSize: "0.75rem",
          fontWeight: 600,
          color: "secondary.main",
          bgcolor: "rgba(0, 245, 159, 0.12)",
          border: "1px solid rgba(0, 245, 159, 0.3)",
          whiteSpace: "nowrap",
        }}
      >
        At target
      </Box>
    );
  }
  return <Box component="span">{`${row.toTarget > 0 ? "+" : ""}${row.toTarget.toFixed(1)} %`}</Box>;
};

const subtitleOf = (row) =>
  [row.ticker, row.customType && row.customType !== "N/A" ? row.customType : null]
    .filter(Boolean)
    .join(" · ");

//Values shown as placeholders must not end up in the edit form.
const editableValue = (value) =>
  value === null || value === undefined || value === "N/A" ? "" : value;
const selectionOf = (row) => ({
  name: row.name,
  ticker: row.ticker,
  id: row.id,
  customType: row.customType,
  targetPrice: editableValue(row.targetPrice),
  comment: editableValue(row.comment),
});

export default function WatchlistTable(props) {
  const { rows: allRows } = props;
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [filters, setFilters] = React.useState(emptyFilters);
  const rows = applyTableFilters(allRows, filters, FILTERS);
  //Closest to the target first.
  const [order, setOrder] = React.useState("desc");
  const [orderBy, setOrderBy] = React.useState("toTarget");
  const [selected, setSelected] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleSelectAllClick = (event) => {
    setSelected(event.target.checked ? rows.map(selectionOf) : []);
  };

  const handleClick = (event, row) => {
    const isChosen = selected.some((r) => r.id === row.id);
    setSelected(
      isChosen ? selected.filter((r) => r.id !== row.id) : [...selected, selectionOf(row)]
    );
  };

  const isSelected = (id) => selected.some((r) => r.id === id);
  const pageRows = sortRows(rows, order, orderBy).slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  const reachedCount = allRows.filter(atTarget).length;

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
      <EnhancedTableToolbar
        numSelected={selected.length}
        selected={selected}
        source={"watchlist"}
        title="Watchlist"
        subtitle={`${allRows.length} ${allRows.length === 1 ? "asset" : "assets"}${
          reachedCount ? ` · ${reachedCount} at target` : ""
        }`}
        onToggleFilter={() => setFilterOpen(!filterOpen)}
        filterActive={filterOpen || isFiltered(filters)}
      />
      <TableFilters
        open={filterOpen}
        config={FILTERS}
        rows={allRows}
        filters={filters}
        onChange={(value) => {
          setFilters(value);
          setSelected([]);
          setPage(0);
        }}
        shown={rows.length}
        total={allRows.length}
      />
      {isPhone ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, px: 1.5, pb: 1.5 }}>
          {pageRows.map((row) => {
            const chosen = isSelected(row.id);
            return (
              <Box
                key={row.id}
                onClick={(event) => handleClick(event, row)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  p: 1,
                  pr: 1.5,
                  borderRadius: "14px",
                  cursor: "pointer",
                  bgcolor: "rgba(255,255,255,0.03)",
                  border: "1px solid",
                  borderColor: chosen ? "secondary.main" : "transparent",
                }}
              >
                <Checkbox
                  size="small"
                  color="secondary"
                  checked={chosen}
                  inputProps={{ "aria-label": `Select ${row.name}` }}
                  sx={{ p: 0.5 }}
                />
                <TickerBadge ticker={row.ticker} size={40} />
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Box sx={{ fontWeight: 600, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {row.name}
                  </Box>
                  <Box sx={{ color: "text.secondary", fontSize: "0.75rem", display: "flex", gap: 0.75, alignItems: "center", flexWrap: "wrap" }}>
                    {row.targetPrice !== null ? (
                      <>
                        {`Target ${withCurrency(row.targetPrice, row.currency)}`}
                        <ToTarget row={row} />
                      </>
                    ) : (
                      subtitleOf(row)
                    )}
                  </Box>
                </Box>
                <Box sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <Box sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
                    {withCurrency(row.price, row.currency)}
                  </Box>
                  <Box sx={{ fontSize: "0.75rem", color: signColor(row.change) }}>
                    {signed(row.change)}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      ) : (
        <TableContainer>
          <Table sx={{ minWidth: 1000 }} aria-label="Watchlist">
            <EnhancedTableHead
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={rows.length}
              headCells={headCells}
            />
            <TableBody>
              {pageRows.map((row, index) => {
                const chosen = isSelected(row.id);
                const labelId = `watchlist-row-${index}`;
                return (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, row)}
                    role="checkbox"
                    aria-checked={chosen}
                    tabIndex={-1}
                    key={row.id}
                    selected={chosen}
                    sx={{ cursor: "pointer", "& td": { whiteSpace: "nowrap" } }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="secondary"
                        checked={chosen}
                        inputProps={{ "aria-labelledby": labelId }}
                      />
                    </TableCell>
                    <TableCell id={labelId} sx={{ pl: 0 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <TickerBadge ticker={row.ticker} />
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ fontWeight: 600, fontSize: "0.9rem", maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis" }}>
                            {row.name}
                          </Box>
                          <Box sx={{ color: "text.secondary", fontSize: "0.75rem" }}>
                            {subtitleOf(row)}
                          </Box>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {withCurrency(row.price, row.currency)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: signColor(row.change) }}>
                      {signed(row.change)}
                    </TableCell>
                    <TableCell align="right" sx={{ color: row.targetPrice === null ? "text.secondary" : "text.primary" }}>
                      {withCurrency(row.targetPrice, row.currency)}
                    </TableCell>
                    <TableCell align="right">
                      <ToTarget row={row} />
                    </TableCell>
                    <TableCell>
                      <RangeBar row={row} />
                    </TableCell>
                    <TableCell align="right">{ratio(row.forwardPE)}</TableCell>
                    <TableCell align="right">{ratio(row.trailingPE)}</TableCell>
                    <TableCell align="right">{ratio(row.priceToBook)}</TableCell>
                    <TableCell align="right">
                      {row.dividendYield === null ? "—" : `${row.dividendYield.toFixed(2)} %`}
                    </TableCell>
                    <TableCell sx={{ color: "text.secondary", fontSize: "0.85rem" }}>
                      {row.comment ? (
                        <Tooltip title={row.comment} placement="top-start">
                          <Box sx={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" }}>
                            {row.comment}
                          </Box>
                        </Tooltip>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50]}
        component="div"
        count={rows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />
    </Box>
  );
}
