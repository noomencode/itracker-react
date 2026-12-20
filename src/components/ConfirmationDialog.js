import * as React from "react";
import { Box, Button, Typography } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import AppDialog from "./AppDialog";
import TickerBadge from "./TickerBadge";

//Asks before doing something that cannot be undone. Without a title it asks
//to delete the selected items, which are listed by name.
//itemName: what the items are, such as "asset" or "transaction".
export default function ConfirmationDialog(props) {
  const {
    dialogOpen,
    handleDialogClose,
    handleConfirm,
    selectedAssets = [],
    itemName = "item",
    title,
    description,
    confirmLabel,
    destructive = true,
  } = props;
  const count = selectedAssets.length;
  const plural = count === 1 ? itemName : `${itemName}s`;

  return (
    <AppDialog
      open={Boolean(dialogOpen)}
      onClose={handleDialogClose}
      maxWidth="xs"
      tone={destructive ? "danger" : undefined}
      icon={destructive ? <DeleteOutlineIcon /> : <HelpOutlineIcon />}
      title={title || `Delete ${count === 1 ? `this ${itemName}` : `${count} ${plural}`}?`}
      subtitle={
        title ? undefined : "This cannot be undone."
      }
      actions={
        <>
          <Button onClick={handleDialogClose} sx={{ color: "text.secondary" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={destructive ? "error" : "secondary"}
            onClick={handleConfirm}
            autoFocus
            sx={destructive ? { color: "#fff" } : undefined}
          >
            {confirmLabel || "Delete"}
          </Button>
        </>
      }
    >
      {description ? (
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      ) : null}
      {count ? (
        <Box
          sx={{
            mt: description ? 2 : 0,
            maxHeight: 260,
            overflowY: "auto",
            borderRadius: "10px",
            border: "1px solid rgba(194, 224, 255, 0.08)",
            bgcolor: "rgba(6, 17, 30, 0.4)",
          }}
        >
          {selectedAssets.map((a, index) => (
            <Box
              key={a.id || index}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                px: 1.5,
                py: 1,
                "& + &": { borderTop: "1px solid rgba(194, 224, 255, 0.06)" },
              }}
            >
              <TickerBadge ticker={a.ticker || a.name} size={26} />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                >
                  {a.name}
                </Typography>
                {a.day || a.type ? (
                  <Typography variant="caption" color="text.secondary">
                    {[a.type, a.day].filter(Boolean).join(" · ")}
                  </Typography>
                ) : null}
              </Box>
            </Box>
          ))}
        </Box>
      ) : null}
    </AppDialog>
  );
}
