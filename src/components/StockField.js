import * as React from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import axios from "axios";
import TickerBadge from "./TickerBadge";

//Search for a stock, ETF or cryptocurrency by name or ticker.
export default function StockField(props) {
  const { handleNewAsset, autoFocus } = props;

  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState([]);
  const [inputValue, setInputValue] = React.useState("");
  const [value, setValue] = React.useState(null);
  const [searching, setSearching] = React.useState(false);
  const [searchError, setSearchError] = React.useState("");

  React.useEffect(() => {
    let active = true;
    setSearchError("");

    if (inputValue === "" || inputValue === (value?.shortname || value?.longname)) {
      setSearching(false);
      return undefined;
    }
    setSearching(true);
    const timeoutId = setTimeout(async () => {
      try {
        const searchResult = await axios.post("/api/assets/search", {
          query: inputValue,
        });
        //Ignore results of an older search.
        if (active) setOptions(searchResult.data);
      } catch (error) {
        if (active) setSearchError("Search is not available right now.");
      }
      if (active) setSearching(false);
    }, 500);
    return () => {
      clearTimeout(timeoutId);
      active = false;
    };
  }, [inputValue, value]);

  React.useEffect(() => {
    if (!open) {
      setOptions([]);
    }
  }, [open]);

  return (
    <Autocomplete
      size="small"
      fullWidth
      open={open}
      onOpen={() => {
        setOpen(true);
      }}
      onClose={() => {
        setOpen(false);
      }}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      onChange={async (event, newValue) => {
        setOptions(newValue ? [newValue, ...options] : options);
        setValue(newValue);
        if (newValue?.symbol) {
          try {
            const quoteData = await axios.get(
              `/api/assets/quote/${newValue.symbol}`
            );
            handleNewAsset(newValue, quoteData.data);
          } catch (error) {
            //The asset can be added without its current price.
            handleNewAsset(newValue, undefined);
          }
        } else {
          handleNewAsset(undefined, undefined);
        }
      }}
      filterOptions={(x) => x}
      isOptionEqualToValue={(option, value) => option.symbol === value.symbol}
      getOptionLabel={(option) => option.shortname || option.longname || option.symbol || ""}
      renderOption={(props, option) => (
        <Box
          component="li"
          {...props}
          key={option.symbol || option.key}
          sx={{ display: "flex", alignItems: "center", gap: 1.5, py: "8px !important" }}
        >
          <TickerBadge ticker={option.symbol} size={30} />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ fontSize: "0.9rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {option.shortname || option.longname}
            </Box>
            <Box sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
              {[option.symbol, option.exchDisp, option.typeDisp].filter(Boolean).join(" · ")}
            </Box>
          </Box>
        </Box>
      )}
      value={value}
      options={options}
      loading={searching}
      loadingText="Searching…"
      noOptionsText={
        searchError ||
        (inputValue ? "Nothing found. Try the ticker, such as AAPL or IWDA.AS." : "Type a name or ticker")
      }
      renderInput={(params) => (
        <TextField
          required
          id="name"
          label="Asset"
          name="name"
          placeholder="Search by name or ticker"
          autoFocus={autoFocus}
          {...params}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <InputAdornment position="start" sx={{ ml: 0.5 }}>
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: (
              <React.Fragment>
                {searching ? <CircularProgress color="secondary" size={16} /> : null}
                {params.InputProps.endAdornment}
              </React.Fragment>
            ),
          }}
        />
      )}
    />
  );
}
