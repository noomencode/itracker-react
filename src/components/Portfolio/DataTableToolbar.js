import React, { useState } from "react";
import PropTypes from "prop-types";
import { alpha } from "@mui/material/styles";
import { useDispatch } from "react-redux";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { Button, Menu, MenuItem } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useSearchParams } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import FilterListIcon from "@mui/icons-material/FilterList";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import ConfirmationDialog from "../ConfirmationDialog";
import Message from "../Message";
import { deletePortfolioAssets } from "../../actions/portfolioActions";
import Switch from "@mui/material/Switch";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Typography from "@mui/material/Typography";
import Form from "../Form";
import { formFields } from "../../utilities/formFields";

const DataTableToolbar = (props) => {
  const {
    numSelected,
    selected,
    handleLayout,
    source,
    soldCount,
    showSold,
    handleShowSold,
    onToggleFilter,
    filterActive,
    openCount,
  } = props;
  const [searchParams, setSearchParams] = useSearchParams();
  const toolbarRef = React.useRef(null);
  const initialFormState = { open: false, type: "", itemType: "" };
  const [form, setForm] = useState(initialFormState);
  const [layoutSwitch, setLayoutSwitch] = useState(false);
  const [confirmationDialogVisible, setConfirmationDialogVisible] =
    useState(false);
  const [error, setError] = useState({ isError: false, message: "" });
  const dispatch = useDispatch();

  const [menuAnchorEl, setMenuAnchorEl] = useState(null);

  React.useEffect(() => {
    if (numSelected === 0) {
      setForm(initialFormState);
    }
  }, [numSelected]);

  //The add button of the phone navigation links here with ?add=asset.
  React.useEffect(() => {
    if (searchParams.get("add") === "asset") {
      setForm({ open: true, type: "Add", itemType: "asset" });
      searchParams.delete("add");
      setSearchParams(searchParams, { replace: true });
      setTimeout(() => toolbarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    }
  }, [searchParams, setSearchParams]);

  const handleMenuOpen = (event) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const handleMenuItemClick = (type) => {
    setForm({ open: true, type: "Add", itemType: type });
    handleMenuClose();
  };

  const handleShowForm = () => {
    // if (form.open && form.type === "Edit") {
    if (form.open) {
      setForm(initialFormState);
    } else {
      setForm({ open: true, type: "Edit" });
    }
  };

  const handleDeleteDialog = () => {
    setConfirmationDialogVisible(true);
  };

  const handleDialogClose = () => {
    if (confirmationDialogVisible) {
      setConfirmationDialogVisible(false);
    }
  };

  const handleSubmit = () => {
    setConfirmationDialogVisible(false);
    dispatch(deletePortfolioAssets(selected));
  };

  const renderForm = (form) => {
    if (form.open) {
      if (form.type === "Edit") {
        return (
          <Form
            key={`${form.type}-${form.itemType}-${selected[0]?.id}`}
            formType="Edit"
            formContext={source}
            formTitle="Edit asset"
            selectedItem={selected}
            fields={formFields[source].edit}
            handleClose={handleShowForm}
          />
        );
      } else if (form.type === "Add" && form.itemType === "asset") {
        return (
          <Form
            key={`${form.type}-${form.itemType}-${selected[0]?.id}`}
            formType="Add"
            formContext={source}
            formTitle={"Add asset"}
            selectedItem={selected}
            fields={formFields[source].add}
            handleClose={handleShowForm}
          />
        );
      } else if (form.type === "Add" && form.itemType === "transactions") {
        return (
          <Form
            key={`${form.type}-${form.itemType}-${selected[0]?.id}`}
            formType="Add"
            formContext={form.itemType}
            formTitle={"Add transaction"}
            selectedItem={selected}
            fields={formFields[form.itemType].add}
            handleClose={handleShowForm}
          />
        );
      } else if (form.type === "Add" && form.itemType === "dividend") {
        return (
          <Form
            key={`${form.type}-${form.itemType}-${selected[0]?.id}`}
            formType="Add"
            formContext={form.itemType}
            formTitle={"Add dividend"}
            selectedItem={selected}
            fields={formFields[form.itemType].add}
            handleClose={handleShowForm}
          />
        );
      }
    }
  };

  return (
    <Box>
      {error.isError ? (
        <Message severity="error" message={error.message} />
      ) : null}
      <Toolbar
        ref={toolbarRef}
        sx={{
          pl: { xs: 2, sm: 2.5 },
          pr: { xs: 1.5, sm: 2 },
          py: 1.5,
          gap: 1,
          flexWrap: "wrap",
          scrollMarginTop: 80,
          ...(numSelected > 0 && {
            bgcolor: (theme) =>
              alpha(
                theme.palette.primary.main,
                theme.palette.action.activatedOpacity
              ),
          }),
        }}
      >
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, mr: "auto" }}>
          <Typography variant="h5" component="h2" sx={{ fontSize: "1.1rem" }}>
            {numSelected > 0 ? `${numSelected} selected` : "Holdings"}
          </Typography>
          {numSelected === 0 && openCount !== undefined ? (
            <Typography variant="body2" color="text.secondary">
              {`${openCount} open${soldCount ? ` · ${soldCount} sold` : ""}`}
            </Typography>
          ) : null}
        </Box>
        <Menu
          anchorEl={menuAnchorEl}
          open={Boolean(menuAnchorEl)}
          onClose={handleMenuClose}
        >
          {numSelected === 1 ? (
            [
              <MenuItem
                key={1}
                value="Add new transaction"
                onClick={() => handleMenuItemClick("transactions")}
              >
                Add new transaction
              </MenuItem>,
              <MenuItem
                key={2}
                value="Add dividend"
                onClick={() => handleMenuItemClick("dividend")}
              >
                Add dividend
              </MenuItem>,
            ]
          ) : (
            <MenuItem
              value="Add new asset"
              onClick={() => handleMenuItemClick("asset")}
            >
              Add new asset
            </MenuItem>
          )}
        </Menu>
        {numSelected === 1 ? (
          <Tooltip title="Edit list">
            <IconButton color="secondary" onClick={() => handleShowForm()}>
              <ModeEditIcon />
            </IconButton>
          </Tooltip>
        ) : null}
        {numSelected > 0 ? (
          <Tooltip title="Delete">
            <IconButton color="error" onClick={() => handleDeleteDialog()}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title="Filter list">
            <IconButton
              color="secondary"
              onClick={onToggleFilter}
              sx={filterActive ? { bgcolor: "rgba(0, 245, 159, 0.15)" } : undefined}
            >
              <FilterListIcon />
            </IconButton>
          </Tooltip>
        )}
        <FormGroup sx={{ ml: 1, display: { xs: "none", md: "flex" } }}>
          <FormControlLabel
            control={
              <Switch
                size="small"
                color="secondary"
                checked={layoutSwitch}
                onChange={() => {
                  setLayoutSwitch(!layoutSwitch);
                  handleLayout(!layoutSwitch);
                }}
              />
            }
            label={<Typography variant="h6">Small layout</Typography>}
          />
        </FormGroup>
        {soldCount ? (
          <FormGroup sx={{ ml: 1 }}>
            <Tooltip title="Holdings that were sold entirely. Their profit from sales and dividends stays in your totals.">
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    color="secondary"
                    checked={Boolean(showSold)}
                    onChange={() => handleShowSold(!showSold)}
                  />
                }
                label={<Typography variant="h6">Show sold ({soldCount})</Typography>}
              />
            </Tooltip>
          </FormGroup>
        ) : null}
        <Button
          variant="contained"
          color="secondary"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleMenuOpen}
          sx={{ color: "#04121f", px: 2 }}
        >
          {numSelected === 1 ? "Add to asset" : "Add"}
        </Button>
      </Toolbar>
      {renderForm(form)}
      {confirmationDialogVisible ? (
        <ConfirmationDialog
          handleConfirm={handleSubmit}
          handleDialogClose={handleDialogClose}
          dialogOpen={confirmationDialogVisible}
          selectedAssets={selected}
        />
      ) : null}
    </Box>
  );
};

DataTableToolbar.propTypes = {
  numSelected: PropTypes.number.isRequired,
};

export default DataTableToolbar;
