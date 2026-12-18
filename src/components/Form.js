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

  console.log(formContext, formType);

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

  const showError = (text) =>
    setMessage({ show: true, severity: "error", message: text });

  //Calculated on submit, because currency may be unknown while typing.
  const dataWithSpentInEur = (body) => {
    const original = formType === "Edit" ? selectedItem[0] : undefined;
    if (original && body.spent === original.spent) return body;
    return {
      ...body,
      spentInEur: currency === "USD" ? body.spent * currencyRate : body.spent,
    };
  };

  const dataForDividend = () => {
    const { dividend, dividendDate } = formValues;
    return {
      ...formValues,
      profit: dividend,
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
      expense && expenseInEur
        ? expenseInEur / expense
        : currency === "USD"
        ? currencyRate
        : 1;
    return {
      ...body,
      expenseInEur: parseFloat((body.expense * rate).toFixed(2)),
    };
  };

  const dataForNewTransaction = () => {
    const { type, transactionAmount, transactionExpense } = formValues;
    const { sharesAmount, spent } = selectedItem[0];
    //Older holdings may miss the amount in EUR, estimate it from today's rate.
    const spentInEur = Number.isFinite(parseFloat(selectedItem[0].spentInEur))
      ? selectedItem[0].spentInEur
      : currency === "USD"
      ? spent * currencyRate
      : spent;

    //Determines whether to add or deduct
    const multiplier = type === "Buy" ? 1 : -1;
    const newAmount = (
      parseFloat(sharesAmount) +
      multiplier * parseFloat(transactionAmount)
    ).toFixed(2);

    const transactionExpenseInEur =
      currency === "USD"
        ? transactionExpense * currencyRate
        : transactionExpense;

    const newSpent = (
      parseFloat(spent) +
      multiplier * parseFloat(transactionExpense)
    ).toFixed(2);
    const newSpentInEur = (
      parseFloat(spentInEur) +
      multiplier * parseFloat(transactionExpenseInEur)
    ).toFixed(2);

    const price = (
      parseFloat(transactionExpense) / parseFloat(transactionAmount)
    ).toFixed(2);

    const transactionBody = {
      ...formValues,
      sharesAmount: newAmount,
      spent: newSpent,
      transactionExpenseInEur,
      spentInEur: newSpentInEur,
      price,
    };

    return transactionBody;
  };

  console.log("formvalues", formValues);
  console.log("selected", selectedItem);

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
      console.log("submitting edit", body);
      if (formContext === "watchlist") dispatch(editWatchlistAsset(body));
      else if (formContext === "portfolio")
        dispatch(editPortfolioAsset(dataWithSpentInEur(body)));
      else if (formContext === "transactions")
        dispatch(editTransaction(dataForEditedTransaction(body)));
    } else if (
      formType === "Add" &&
      selectedItem?.length === 1 &&
      formContext === "transactions"
    ) {
      //Need some function that creates data for this and need two dispatches..
      const transactionsBody = dataForNewTransaction();
      console.log("submitting new transaction", parseData(transactionsBody));
      const isCreated = await dispatch(createTransaction(transactionsBody));
      //Holdings must not change if transaction was not saved.
      if (!isCreated) return showError("Transaction was not saved.");
      const isUpdated = await dispatch(editPortfolioAsset(transactionsBody));
      if (!isUpdated)
        showError("Transaction was saved, but the holding was not updated.");
    } else if (
      formType === "Add" &&
      selectedItem?.length === 1 &&
      formContext === "dividend"
    ) {
      //dispatch addDividend here / first add dividend to transactions, then to asset, pretty much like transaction works.
      const dividendBody = dataForDividend();
      console.log("submitting dividend", dividendBody);
      const isCreated = await dispatch(createTransaction(dividendBody));
      if (!isCreated) return showError("Dividend was not saved.");
      const isUpdated = await dispatch(editPortfolioAsset(dividendBody));
      if (!isUpdated)
        showError("Dividend was saved, but the holding was not updated.");
    } else if (formType === "Add") {
      console.log("submitting add", body);
      dispatch(createAsset(dataWithSpentInEur(body), formContext));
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
                  label="Date of transaction"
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
                    <InputAdornment position="end">{currency}</InputAdornment>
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
