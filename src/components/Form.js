import * as React from "react";
import {
  Card,
  Box,
  TextField,
  MenuItem,
  Button,
  Typography,
  Grid,
  IconButton,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import StockField from "./StockField";
import { createAsset } from "../actions/assetActions";
import { editPortfolioAsset } from "../actions/portfolioActions";
import { useDispatch } from "react-redux";
import Message from "./Message";
import { editWatchlistAsset } from "../actions/watchlistActions";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  createTransaction,
  editTransaction,
} from "../actions/transactionActions";
import { useTheme } from "@mui/material/styles";

import InputAdornment from "@mui/material/InputAdornment";

import axios from "axios";
import dayjs from "dayjs";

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
  const theme = useTheme();

  const dispatch = useDispatch();
  //Creates dynamic state object from props
  const initialState = {};
  fields.forEach((field) => {
    if (field.type !== "Asset") {
      if (field.type === "Dropdown") {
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

    if (formType === "Edit" && selectedItem?.length === 1) {
      if (formContext === "watchlist") dispatch(editWatchlistAsset(body));
      else if (formContext === "portfolio")
        dispatch(editPortfolioAsset(dataWithSpentInEur(body)));
      else if (formContext === "transactions") {
        const result = await dispatch(
          editTransaction(withDays(dataForEditedTransaction(body)))
        );
        if (result !== true) showError(result);
      }
    } else if (
      formType === "Add" &&
      selectedItem?.length === 1 &&
      formContext === "transactions"
    ) {
      //Need some function that creates data for this and need two dispatches..
      const transactionsBody = dataForNewTransaction();
      const result = await dispatch(
        createTransaction(withDays(transactionsBody))
      );
      if (result !== true) showError(`Transaction was not saved: ${result}`);
    } else if (
      formType === "Add" &&
      selectedItem?.length === 1 &&
      formContext === "dividend"
    ) {
      //dispatch addDividend here / first add dividend to transactions, then to asset, pretty much like transaction works.
      const dividendBody = dataForDividend();
      const result = await dispatch(createTransaction(withDays(dividendBody)));
      if (result !== true) showError(`Dividend was not saved: ${result}`);
    } else if (formType === "Add") {
      dispatch(createAsset(withDays(dataWithSpentInEur(body)), formContext));
    }
  };

  const renderField = (fields) =>
    fields.map((field) => {
      const TextFieldProps = {
        sx: { width: { lg: "100%" } },
        color: "secondary",
        variant: "outlined",
        size: "small",
        type: field.inputType === "number" ? field.inputType : undefined,
        label: field.label,
        onChange: handleInputChange,
        value: formValues[field.name],
        required: field.required,
        id: field.id,
        name: field.name,
      };
      switch (field.type) {
        case "Asset":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              {" "}
              {formType === "Edit" ? (
                <TextField
                  {...TextFieldProps}
                  inputMode="decimal"
                  min={0}
                  defaultValue={
                    selectedItem ? selectedItem[0]?.name : undefined
                  }
                />
              ) : (
                <StockField handleNewAsset={handleAssetChange} />
              )}
            </Grid>
          );
        case "Text":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              <TextField {...TextFieldProps} />
            </Grid>
          );
        case "Number":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              <TextField {...TextFieldProps} />
            </Grid>
          );
        case "TargetPrice":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              <TextField
                {...TextFieldProps}
                helperText={
                  quote.regularMarketPrice
                    ? `Current price: ${quote.regularMarketPrice}`
                    : undefined
                }
              />
            </Grid>
          );
        case "Dropdown":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              <TextField {...TextFieldProps} select>
                {field.menuItems.map((i) => {
                  return (
                    <MenuItem key={i} value={i}>
                      {i}
                    </MenuItem>
                  );
                })}
              </TextField>
            </Grid>
          );
        case "Date":
          return (
            <Grid key={field.name} item lg={2} xs={12}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  color="secondary"
                  size="small"
                  label={field.label || "Date of transaction"}
                  value={formValues[field.name]}
                  onChange={(newValue) => {
                    setFormValues({ ...formValues, [field.name]: newValue });
                  }}
                  renderInput={(params) => <TextField {...params} />}
                  variant="outlined"
                  required
                  id="transactionDate"
                  name="transactionDate"
                ></DatePicker>
              </LocalizationProvider>
            </Grid>
          );
        case "Disabled":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              <TextField {...TextFieldProps} disabled />
            </Grid>
          );
        case "Expense":
          return (
            <Grid
              key={field.name}
              item
              lg={field.size === "small" ? 3 : 4}
              xs={12}
            >
              <TextField
                {...TextFieldProps}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {displayCurrency}
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          );
        default:
          return null;
      }
    });

  return (
    <Box
      sx={{
        background: theme.palette.customGradientBackground,
        p: 1,
        borderRadius: "5px",
      }}
    >
      {message.show ? (
        <Message severity={message.severity} message={message.message} />
      ) : null}
      <Box
        sx={{
          m: 2,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Typography
          sx={{ mr: 1 }}
          variant="h5"
          color="text.primary"
          gutterBottom
        >
          {formTitle}
        </Typography>
        {formType === "Edit" ? (
          <Chip
            sx={{ borderRadius: "4px" }}
            variant="outlined"
            label={selectedItem[0]?.name || "You need to select an asset first"}
          />
        ) : formType === "Add" && formValues.ticker ? (
          <Grid item lg={1} xs={12}>
            <Chip
              color="secondary"
              sx={{ borderRadius: "4px", width: { lg: "100%" } }}
              variant="outlined"
              label={formValues.ticker}
            />
          </Grid>
        ) : null}
        <Box sx={{ flexGrow: 1 }}></Box>
        <IconButton onClick={() => handleClose?.()}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        component="form"
        sx={{
          m: 2,
        }}
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
      >
        <Grid container spacing={2}>
          {renderField(fields)}
          <Grid item lg={2} xs={12}>
            <Button
              startIcon={formType === "Add" ? <AddIcon /> : <EditIcon />}
              sx={{
                ml: 1,
                ":hover": {
                  bgcolor: "#000000",
                  color: "secondary.main",
                },
              }}
              type="submit"
              disabled={saving}
              color="inherit"
              variant="outlined"
            >
              {formType === "Add" ? "Add" : "Update"}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default Form;
