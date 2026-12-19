import * as React from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Checkbox from "@mui/material/Checkbox";
import EnhancedTableToolbar from "../EnhancedTableToolbar";
import TableFilters from "../TableFilters";
import {
  applyTableFilters,
  emptyFilters,
  isFiltered,
  optionsFrom,
} from "../../utilities/tableFilters";

import EnhancedTableHead from "../EnhancedTableHead";
import { getComparator } from "../../utilities/sortingFunctions";
import { useTheme } from "@mui/material/styles";

const FILTERS = {
  searchFields: ["name", "ticker"],
  facets: [
    {
      id: "type",
      label: "Type",
      //"Split 10:1" is listed as Split.
      options: (rows) =>
        optionsFrom(rows.map((r) => ({ type: String(r.type).split(" ")[0] })), "type"),
      test: (row, value) => String(row.type).split(" ")[0] === value,
    },
    {
      id: "year",
      label: "Year",
      options: (rows) =>
        optionsFrom(rows.map((r) => ({ year: String(r.day).slice(0, 4) })), "year", { descending: true }),
      test: (row, value) => String(row.day).slice(0, 4) === value,
    },
  ],
};

const headCells = [
  {
    id: "name",
    type: "title",
    numeric: false,
    disablePadding: true,
    label: "Asset",
  },
  {
    id: "sharesAmount",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "Amount",
  },
  {
    id: "price",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "Price",
  },
  {
    id: "total",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "Total",
  },
  {
    id: "totalEur",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "In EUR",
  },
  {
    id: "profit",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "Profit (EUR)",
  },
  {
    id: "day",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "Date",
  },
  {
    id: "type",
    type: "number",
    numeric: true,
    disablePadding: false,
    label: "Type",
  },
];

const TitleCell = ({ value, labelId }) => (
  <TableCell component="th" id={labelId} scope="row" padding="none">
    {value}
  </TableCell>
);

const NumberCell = ({ value }) => <TableCell align="right">{value}</TableCell>;

const CellMap = {
  title: TitleCell,
  number: NumberCell,
};

export default function TransactionsTable(props) {
  const { rows: allRows } = props;
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [filters, setFilters] = React.useState(emptyFilters);
  const rows = applyTableFilters(allRows, filters, FILTERS);
  const [order, setOrder] = React.useState("desc");
  const [orderBy, setOrderBy] = React.useState("day");
  const [selected, setSelected] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const theme = useTheme();

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = rows.map((n) => {
        return {
          name: n.name,
          ticker: n.ticker,
          currency: n.currency,
          id: n.id,
          sharesAmount: n.sharesAmount,
          price: n.price,
          date: n.date,
          type: n.type,
          expense: n.expense,
          expenseInEur: n.expenseInEur,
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
      currency,
      sharesAmount,
      price,
      date,
      type,
      expense,
      expenseInEur,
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
        price: price,
        date: date,
        type: type,
        expense: expense,
        expenseInEur: expenseInEur,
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

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

  return (
    <Box sx={{ width: "100%" }}>
      {/* <Paper sx={{ width: "100%", mb: 2 }}> */}
      <EnhancedTableToolbar
        numSelected={selected.length}
        selected={selected}
        source={"transactions"}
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
      <TableContainer>
        <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle" size="large">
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
            {rows
              .slice()
              .sort(getComparator(order, orderBy))
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, index) => {
                const isItemSelected = isSelected(row.id);
                const labelId = `enhanced-table-checkbox-${index}`;

                return (
                  <TableRow
                    hover
                    onClick={(event) => handleClick(event, row)}
                    role="checkbox"
                    aria-checked={isItemSelected}
                    tabIndex={-1}
                    key={row.key}
                    selected={isItemSelected}
                    sx={{ background: theme.palette.customGradientBackground }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="secondary"
                        checked={isItemSelected}
                        inputProps={{
                          "aria-labelledby": labelId,
                        }}
                      />
                    </TableCell>
                    {headCells.map((cell) => {
                      const Cell = CellMap[cell.type];
                      //0 is a real value, for example a sale without profit.
                      if (row[cell.id] || row[cell.id] === 0) {
                        const value = row[cell.id];
                        return (
                          <Cell key={cell.id} {...cell.props} value={value} />
                        );
                      } else {
                        return (
                          <Cell key={cell.id} {...cell.props} value={"N/A"} />
                        );
                      }
                    })}
                  </TableRow>
                );
              })}
            {emptyRows > 0 && (
              <TableRow
                style={{
                  height: 53 * emptyRows,
                }}
              >
                <TableCell colSpan={6} />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={rows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      {/* </Paper> */}
    </Box>
  );
}
