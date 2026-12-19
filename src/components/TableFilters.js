import React from "react";
import {
  Box,
  Button,
  Chip,
  Collapse,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { emptyFilters, isFiltered } from "../utilities/tableFilters";

//The filter bar under a table's toolbar: a search field and a row of choices
//for each facet. shown and total are row counts.
const TableFilters = ({ open, config, rows, filters, onChange, shown, total }) => {
  const setFacet = (id, value) =>
    onChange({ ...filters, facets: { ...filters.facets, [id]: value } });

  return (
    <Collapse in={open} unmountOnExit>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
          px: 2,
          pb: 2,
        }}
      >
        <TextField
          size="small"
          color="secondary"
          placeholder={config.searchLabel || "Search by name or ticker"}
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          autoFocus
          sx={{ minWidth: 240 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        {config.facets.map((facet) => {
          const options = facet.options(rows);
          if (!options.length) return null;
          const current = filters.facets[facet.id];
          return (
            <Box key={facet.id} sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap" }}>
              <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
                {facet.label}:
              </Typography>
              <Chip
                size="small"
                label="All"
                color={current === undefined ? "secondary" : "default"}
                variant={current === undefined ? "filled" : "outlined"}
                onClick={() => setFacet(facet.id, undefined)}
              />
              {options.map((option) => (
                <Chip
                  key={String(option.value)}
                  size="small"
                  label={option.label}
                  color={current === option.value ? "secondary" : "default"}
                  variant={current === option.value ? "filled" : "outlined"}
                  onClick={() =>
                    setFacet(facet.id, current === option.value ? undefined : option.value)
                  }
                />
              ))}
            </Box>
          );
        })}
        <Typography variant="body2" color="text.secondary" sx={{ ml: "auto" }}>
          Showing {shown} of {total}
        </Typography>
        {isFiltered(filters) ? (
          <Button size="small" color="secondary" onClick={() => onChange(emptyFilters)}>
            Clear filters
          </Button>
        ) : null}
      </Box>
    </Collapse>
  );
};

export default TableFilters;
