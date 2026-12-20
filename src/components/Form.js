import * as React from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormLabel,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import PaymentsIcon from "@mui/icons-material/Payments";
import VisibilityIcon from "@mui/icons-material/Visibility";
import StockField from "./StockField";
import AppDialog from "./AppDialog";
import TickerBadge from "./TickerBadge";
import { createAsset } from "../actions/assetActions";
import { editPortfolioAsset } from "../actions/portfolioActions";
import { useDispatch } from "react-redux";
import { editWatchlistAsset } from "../actions/watchlistActions";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  createTransaction,
  editTransaction,
} from "../actions/transactionActions";

import axios from "axios";
import dayjs from "dayjs";

//Words for the dialog, by what is added or changed.
const ICONS = {
  transactions: <SwapHorizIcon />,
  dividend: <PaymentsIcon />,
  watchlist: <VisibilityIcon />,
};
const submitLabel = (formType, formContext) => {
  if (formType === "Edit") return "Save changes";
  if (formContext === "transactions") return "Save transaction";
  if (formContext === "dividend") return "Save dividend";
  if (formContext === "watchlist") return "Add to watchlist";
  return "Add to portfolio";
};

//Dates are sent as the calendar day picked ("2026-07-10"). Sending the
//picker's local midnight would arrive as the previous day in UTC.
const withDays = (data) => {
  const result = { ...data };
  for (const key of ["date", "dividendDate"]) {
    if (result[key] && typeof result[key] === "object") {
      result[key] = dayjs(result[key]).format("YYYY-MM-DD");
    }
  }
  return result;
};

const Form = (props) => {
  const {
    formType,
    formContext,
    formTitle,
    fields,
    selectedItem,
    handleClose,
  } = props;
  const [message, setMessage] = React.useState({
    show: false,
    severity: "",
    message: "",
  });

  const dispatch = useDispatch();
  //Creates dynamic state object from props
  const initialState = {};
  fields.forEach((field) => {
    if (field.type !== "Asset") {
      if (field.type === "Dropdown" || field.type === "Segmented") {
        initialState[field.name] =
          selectedItem?.[0]?.[field.name] || field.defaultSelect || "";
      } else if (formType === "Edit") {
        initialState[field.name] = selectedItem?.[0]?.[field.name] || "";
      } else if (field.type === "Date" && formType === "Add") {
        initialState[field.name] = new Date();
      } else initialState[field.name] = "";
      initialState.ticker = selectedItem?.[0]?.ticker || "";
      initialState.id = selectedItem?.[0]?.id || undefined;
      initialState.name = selectedItem?.[0]?.name || undefined;
    }
  });
  const [formValues, setFormValues] = React.useState(initialState);
  const [quote, setQuote] = React.useState({});
  const initialCurrency = selectedItem?.[0]?.currency || "";
  const [currency, setCurrency] = React.useState(initialCurrency);
  const [currencyRate, setCurrencyRate] = React.useState(undefined);
  //Prices of Swedish assets are converted to EUR, so amounts are in EUR too.
  //London prices are in pence.
  const displayCurrency =
    currency === "SEK" ? "EUR" : currency === "GBp" ? "pence (GBp)" : currency;

  React.useEffect(() => {
    getCurrencyRate();
  }, []);

  React.useEffect(() => {
    if (formContext === "transactions" && formType === "Add") {
      setFormValues({
        ...formValues,
        price:
          formValues.transactionAmount > 0 && formValues.transactionExpense > 0
            ? parseFloat(
                (
                  formValues.transactionExpense / formValues.transactionAmount
                ).toFixed(2)
              )
            : 0.0,
      });
    }
  }, [
    formValues.transactionAmount,
    formValues.transactionExpense,
    formContext,
  ]);

  //When editing, recalculate price only if the amount or expense was changed.
  React.useEffect(() => {
    if (formContext !== "transactions" || formType !== "Edit") return;
    const { sharesAmount, expense } = formValues;
    const original = selectedItem?.[0];
    const isChanged =
      parseFloat(sharesAmount) !== original?.sharesAmount ||
      parseFloat(expense) !== original?.expense;
    const price =
      isChanged && sharesAmount > 0 && expense > 0
        ? parseFloat((expense / sharesAmount).toFixed(2))
        : original?.price || "";
    setFormValues((values) => ({ ...values, price }));
  }, [
    formValues.sharesAmount,
    formValues.expense,
    formContext,
    formType,
    selectedItem,
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues({ ...formValues, [name]: value });
  };

  const handleAssetChange = (asset, assetQuote) => {
    setFormValues({
      ...formValues,
      name: asset?.shortname || "",
      ticker: asset?.symbol || "",
    });
    setQuote(assetQuote || {});
    setCurrency(assetQuote?.currency || "");
  };

  const parseData = (formValues) => {
    const parsedData = {};
    for (const key in formValues) {
      //Dates are objects that also pass as numbers, they must be kept as is.
      if (typeof formValues[key] !== "object" && !isNaN(formValues[key])) {
        parsedData[key] = parseFloat(formValues[key]);
      } else {
        parsedData[key] = formValues[key];
      }
    }
    return parsedData;
  };

  const getCurrencyRate = async () => {
    try {
      const rate = await axios.get(`/api/assets/currency/EUR=X`);
      setCurrencyRate(rate.data.price);
      return rate.data.price;
    } catch (error) {
      return undefined;
    }
  };

  //Rate to EUR for EUR and USD amounts. Amounts in other currencies are
  //converted on the server, so this gives undefined for them.
  const eurRateFor = (amountCurrency) =>
    !amountCurrency || amountCurrency === "EUR"
      ? 1
      : amountCurrency === "USD"
      ? currencyRate
      : undefined;
  const toEur = (amount) => {
    const rate = eurRateFor(currency);
    return rate ? amount * rate : undefined;
  };

  const showError = (text) =>
    setMessage({ show: true, severity: "error", message: text });

  //Calculated on submit, because currency may be unknown while typing.
  //Only numbers that were changed are sent: a holding whose numbers are set
  //by hand starts over from them, without its earlier transactions.
  const dataWithSpentInEur = (body) => {
    const original = formType === "Edit" ? selectedItem[0] : undefined;
    const same = (a, b, tolerance) =>
      Math.abs((Number(a) || 0) - (Number(b) || 0)) <= tolerance;
    const result = { ...body };
    if (original && same(body.sharesAmount, original.sharesAmount, 1e-8)) {
      delete result.sharesAmount;
    }
    if (original && same(body.spent, original.spent, 0.005)) {
      delete result.spent;
      delete result.spentInEur;
      return result;
    }
    return { ...result, spentInEur: toEur(body.spent) };
  };

  const dataForDividend = () => {
    const { dividend, dividendDate } = formValues;
    //In EUR. For other currencies than EUR and USD the server converts it.
    const inEur = toEur(dividend);
    return {
      ...formValues,
      dividend,
      profit: inEur === undefined ? undefined : parseFloat(inEur.toFixed(2)),
      date: dividendDate,
      type: "Dividend",
    };
  };

  const dataForEditedTransaction = (body) => {
    const { expense, expenseInEur } = selectedItem[0];
    if (!body.expense || body.expense === expense) {
      return { ...body, expenseInEur };
    }
    //Keep the exchange rate from the time of the transaction, if it is known.
    const rate =
      expense && expenseInEur ? expenseInEur / expense : eurRateFor(currency);
    return {
      ...body,
      expenseInEur: rate
        ? parseFloat((body.expense * rate).toFixed(2))
        : undefined,
    };
  };

  //The server changes the holding and calculates profit from sales.
  const dataForNewTransaction = () => {
    const { transactionExpense } = formValues;
    const transactionExpenseInEur = toEur(transactionExpense);
    return { ...formValues, transactionExpenseInEur };
  };

  //Prevents saving the same thing twice when the button is clicked again.
  const isSaving = React.useRef(false);
  const [saving, setSaving] = React.useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving.current) return;
    isSaving.current = true;
    setSaving(true);
    try {
      await submit();
    } finally {
      isSaving.current = false;
      setSaving(false);
    }
  };

  const submit = async () => {

    //Check values and if value could be a number, parse it.
    const body = parseData(formValues);
    setMessage({ show: false, severity: "", message: "" });

    //Amounts in USD are saved in EUR too, that needs the exchange rate.
    const needsRate =
      currency === "USD" &&
      ["portfolio", "transactions"].includes(formContext) &&
      !currencyRate;
    if (needsRate && !(await getCurrencyRate())) {
      showError("Exchange rate is not available, nothing was saved. Please try again later.");
      return;
    }

    //true when saved, otherwise the error message. The form closes when saved.
    let result;
    let failText = "Nothing was saved";
    if (formType === "Edit" && selectedItem?.length === 1) {
      if (formContext === "watchlist")
        result = await dispatch(editWatchlistAsset(body));
      else if (formContext === "portfolio")
        result = await dispatch(editPortfolioAsset(dataWithSpentInEur(body)));
      else if (formContext === "transactions") {
        result = await dispatch(
          editTransaction(withDays(dataForEditedTransaction(body)))
        );
      }
    } else if (
      formType === "Add" &&
      selectedItem?.length === 1 &&
      formContext === "transactions"
    ) {
      const transactionsBody = dataForNewTransaction();
      result = await dispatch(createTransaction(withDays(transactionsBody)));
      failText = "Transaction was not saved";
    } else if (
      formType === "Add" &&
      selectedItem?.length === 1 &&
      formContext === "dividend"
    ) {
      //Saved as a transaction, the server adds it to the holding.
      const dividendBody = dataForDividend();
      result = await dispatch(createTransaction(withDays(dividendBody)));
      failText = "Dividend was not saved";
    } else if (formType === "Add") {
      if (!formValues.ticker) {
        showError("Choose an asset from the search results first.");
        return;
      }
      result = await dispatch(
        createAsset(withDays(dataWithSpentInEur(body)), formContext)
      );
      failText = "Asset was not added";
    }
    if (result === true) handleClose?.();
    else
      showError(
        typeof result === "string" && result ? `${failText}: ${result}` : `${failText}.`
      );
  };

  //Half a row for small fields on wider screens, a full row otherwise.
  const width = (field) =>
    field.size === "small" ? { xs: 12, sm: 6 } : { xs: 12 };

  const renderField = (field) => {
    const textFieldProps = {
      fullWidth: true,
      variant: "outlined",
      size: "small",
      type: field.inputType === "number" ? "number" : undefined,
      label: field.label,
      onChange: handleInputChange,
      value: formValues[field.name] ?? "",
      required: field.required,
      id: field.id,
      name: field.name,
      inputProps:
        field.inputType === "number" || field.type === "Expense"
          ? { inputMode: "decimal", step: "any", min: 0 }
          : undefined,
    };
    switch (field.type) {
      case "Asset":
        return formType === "Edit" ? (
          <TextField {...textFieldProps} />
        ) : (
          <StockField handleNewAsset={handleAssetChange} autoFocus />
        );
      case "Text":
        return <TextField {...textFieldProps} />;
      case "Number":
        return <TextField {...textFieldProps} />;
      case "TargetPrice":
        return (
          <TextField
            {...textFieldProps}
            helperText={
              quote.regularMarketPrice
                ? `Now ${quote.regularMarketPrice} ${displayCurrency}`
                : undefined
            }
            InputProps={
              displayCurrency
                ? {
                    endAdornment: (
                      <InputAdornment position="end">{displayCurrency}</InputAdornment>
                    ),
                  }
                : undefined
            }
          />
        );
      case "Dropdown":
        return (
          <TextField {...textFieldProps} select>
            {field.menuItems.map((i) => (
              <MenuItem key={i} value={i}>
                {i}
              </MenuItem>
            ))}
          </TextField>
        );
      case "Segmented":
        return (
          <Box>
            <FormLabel
              id={`${field.id}-label`}
              sx={{ display: "block", fontSize: "0.75rem", mb: 0.5, ml: 0.25 }}
            >
              {field.label}
            </FormLabel>
            <ToggleButtonGroup
              exclusive
              fullWidth
              size="small"
              aria-labelledby={`${field.id}-label`}
              value={formValues[field.name]}
              onChange={(e, value) => {
                if (value) setFormValues({ ...formValues, [field.name]: value });
              }}
              sx={{ height: 40 }}
            >
              {field.menuItems.map((i) => (
                <ToggleButton key={i} value={i}>
                  {i}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
        );
      case "Date":
        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label={field.label || "Date"}
              value={formValues[field.name] || null}
              onChange={(newValue) => {
                setFormValues({ ...formValues, [field.name]: newValue });
              }}
              disableFuture
              inputFormat="YYYY-MM-DD"
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  size="small"
                  required
                  id={field.id}
                  name={field.name}
                />
              )}
            />
          </LocalizationProvider>
        );
      case "Disabled": {
        //Calculated from the amount and the number of shares.
        const value = Number(formValues[field.name]);
        return (
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              px: 1.75,
              py: 1.25,
              borderRadius: "10px",
              border: "1px dashed rgba(194, 224, 255, 0.16)",
              bgcolor: "rgba(194, 224, 255, 0.03)",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {field.label}
            </Typography>
            <Typography sx={{ fontWeight: 600 }}>
              {value > 0 ? `${value} ${displayCurrency || ""}`.trim() : "—"}
            </Typography>
          </Box>
        );
      }
      case "Expense":
        return (
          <TextField
            {...textFieldProps}
            InputProps={
              displayCurrency
                ? {
                    endAdornment: (
                      <InputAdornment position="end">{displayCurrency}</InputAdornment>
                    ),
                  }
                : undefined
            }
          />
        );
      default:
        return null;
    }
  };

  //Who the form is about: the chosen asset, or the one being changed.
  const item = selectedItem?.[0];
  const subject =
    formType === "Add" && formContext !== "transactions" && formContext !== "dividend"
      ? formValues.ticker
        ? { name: formValues.name, ticker: formValues.ticker }
        : null
      : item
      ? { name: item.name, ticker: item.ticker }
      : null;
  const subtitle = subject ? (
    <>
      <TickerBadge ticker={subject.ticker} size={22} />
      <Box component="span" sx={{ color: "text.primary", fontWeight: 500 }}>
        {subject.name}
      </Box>
      {subject.ticker ? <Box component="span">{subject.ticker}</Box> : null}
      {formType === "Add" && quote.regularMarketPrice ? (
        <Box component="span">{`· ${quote.regularMarketPrice} ${displayCurrency}`}</Box>
      ) : null}
    </>
  ) : formType === "Add" ? (
    "Search by name or ticker, then fill in the details."
  ) : null;

  const needsAsset = fields.some((f) => f.type === "Asset") && formType === "Add";

  return (
    <AppDialog
      open
      onClose={() => handleClose?.()}
      title={formTitle}
      subtitle={subtitle}
      icon={formType === "Edit" ? <EditIcon /> : ICONS[formContext] || <AddIcon />}
      onSubmit={handleSubmit}
      busy={saving}
      actions={
        <>
          <Button color="inherit" onClick={() => handleClose?.()} disabled={saving} sx={{ color: "text.secondary" }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            disabled={saving || (needsAsset && !formValues.ticker)}
            startIcon={
              saving ? <CircularProgress size={16} color="inherit" /> : null
            }
            sx={{ minWidth: 140 }}
          >
            {submitLabel(formType, formContext)}
          </Button>
        </>
      }
    >
      {message.show ? (
        <Alert severity={message.severity || "error"} sx={{ mb: 2 }}>
          {message.message}
        </Alert>
      ) : null}
      <Grid container spacing={2}>
        {fields.map((field) => (
          <Grid key={field.name} item {...width(field)}>
            {renderField(field)}
          </Grid>
        ))}
      </Grid>
    </AppDialog>
  );
};

export default Form;
