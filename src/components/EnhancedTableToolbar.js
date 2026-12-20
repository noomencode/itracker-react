import React, { useState } from "react";
import PropTypes from "prop-types";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import FilterListIcon from "@mui/icons-material/FilterList";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import Form from "./Form";
import Message from "./Message";
import { formFields } from "../utilities/formFields";
import ConfirmationDialog from "./ConfirmationDialog";
import { useDispatch } from "react-redux";
import { deleteWatchlistAssets } from "../actions/watchlistActions";
import { deletePortfolioAssets } from "../actions/portfolioActions";
import { deleteTransaction } from "../actions/transactionActions";

function EnhancedTableToolbar(props) {
  const { numSelected, selected, source, onToggleFilter, filterActive } = props;
  const dispatch = useDispatch();
  const [error, setError] = useState({ isError: false, message: "" });
  const [showForm, setShowForm] = useState(false);
  const [confirmationDialogVisible, setConfirmationDialogVisible] =
    useState(false);

  const handleDeleteDialog = () => {
    setConfirmationDialogVisible(true);
  };

  const handleShowForm = () => {
    setShowForm(!showForm);
  };

  const handleDialogClose = () => {
    setConfirmationDialogVisible(false);
  };

  const handleDelete = async () => {
    setConfirmationDialogVisible(false);
    setError({ isError: false, message: "" });
    if (source === "watchlist") dispatch(deleteWatchlistAssets(selected));
    else if (source === "portfolio") dispatch(deletePortfolioAssets(selected));
    else if (source === "transactions") {
      const result = await dispatch(deleteTransaction(selected));
      if (result !== true) setError({ isError: true, message: result });
    }
  };

  React.useEffect(() => {
    if (numSelected === 0 && showForm) {
      handleShowForm();
    }
  }, [numSelected]);

  return (
    <Box>
      {error.isError ? (
        <Message severity="error" message={error.message} />
      ) : null}
      <Toolbar
        sx={{
          pl: { sm: 2 },
          pr: { xs: 1, sm: 1 },
          ...(numSelected > 0 && {
            bgcolor: (theme) =>
              alpha(
                theme.palette.primary.main,
                theme.palette.action.activatedOpacity
              ),
          }),
        }}
      >
        {numSelected === 0 && source === "watchlist" ? (
          <Tooltip title="Add to watchlist">
            <IconButton color="secondary" onClick={() => handleShowForm()}>
              <AddCircleIcon />
            </IconButton>
          </Tooltip>
        ) : null}

        {numSelected === 1 ? (
          <Tooltip title="Edit">
            <IconButton color="secondary" onClick={() => handleShowForm()}>
              <ModeEditIcon />
            </IconButton>
          </Tooltip>
        ) : null}
        {numSelected !== 0 ? (
          <Tooltip title="Delete">
            <IconButton color="error" onClick={() => handleDeleteDialog()}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        ) : null}
        <Tooltip title="Filter list">
          <IconButton
            color="secondary"
            onClick={onToggleFilter}
            sx={filterActive ? { bgcolor: "rgba(0, 245, 159, 0.15)" } : undefined}
          >
            <FilterListIcon />
          </IconButton>
        </Tooltip>
      </Toolbar>
      {showForm && numSelected === 1 ? (
        <Form
          key={selected[0].id}
          formType="Edit"
          formContext={source}
          formTitle="Edit asset"
          selectedItem={selected}
          fields={formFields[source].edit}
          handleClose={handleShowForm}
        />
      ) : showForm && numSelected === 0 ? (
        <Form
          formType="Add"
          formContext={source}
          formTitle="Add to watchlist"
          fields={formFields["watchlist"].add}
          handleClose={handleShowForm}
        />
      ) : null}
      {confirmationDialogVisible ? (
        <ConfirmationDialog
          handleConfirm={handleDelete}
          handleDialogClose={handleDialogClose}
          dialogOpen={confirmationDialogVisible}
          selectedAssets={selected}
          itemName={source === "transactions" ? "transaction" : "asset"}
        />
      ) : null}
    </Box>
  );
}

EnhancedTableToolbar.propTypes = {
  numSelected: PropTypes.number.isRequired,
};

export default EnhancedTableToolbar;
