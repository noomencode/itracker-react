import React from "react";
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  LinearProgress,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";

//The frame of every dialog: a header with an icon, title and subtitle, the
//content, and the buttons at the bottom. Fills the screen on phones.
//With onSubmit the dialog is a form, so Enter and a submit button send it.
//tone "danger" colours the icon red, for deleting. tone "plain" shows the
//icon as it is, without a frame.
const AppDialog = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
  tone,
  actions,
  onSubmit,
  noValidate = true,
  busy,
  maxWidth = "sm",
  children,
  contentSx,
}) => {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));
  const titleId = React.useId();
  const accent = tone === "danger" ? "251, 93, 137" : "0, 245, 159";

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth={maxWidth}
      fullScreen={isPhone}
      aria-labelledby={titleId}
      PaperProps={
        onSubmit
          ? { component: "form", onSubmit, noValidate, autoComplete: "off" }
          : undefined
      }
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 1.75,
          px: 3,
          pt: 2.5,
          pb: 2,
          position: "relative",
        }}
      >
        {icon && tone === "plain" ? (
          icon
        ) : icon ? (
          <Box
            sx={{
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: `rgb(${accent})`,
              bgcolor: `rgba(${accent}, 0.12)`,
              border: `1px solid rgba(${accent}, 0.25)`,
              "& svg": { fontSize: 22 },
            }}
          >
            {icon}
          </Box>
        ) : null}
        <Box sx={{ minWidth: 0, flexGrow: 1, pt: icon ? 0.25 : 0 }}>
          <Typography
            id={titleId}
            component="h2"
            sx={{
              fontFamily: "Montserrat, Inter, sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
              lineHeight: 1.3,
            }}
          >
            {title}
          </Typography>
          {subtitle ? (
            <Box
              sx={{
                color: "text.secondary",
                fontSize: "0.85rem",
                mt: 0.25,
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              {subtitle}
            </Box>
          ) : null}
        </Box>
        <IconButton
          aria-label="Close"
          onClick={onClose}
          disabled={busy}
          size="small"
          sx={{ mt: -0.25, mr: -1, color: "text.secondary" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
        {busy ? (
          <LinearProgress
            color="secondary"
            sx={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2 }}
          />
        ) : null}
      </Box>
      <DialogContent
        dividers
        sx={{ px: 3, py: 2.5, borderBottom: actions ? undefined : "none", ...contentSx }}
      >
        {children}
      </DialogContent>
      {actions ? <DialogActions>{actions}</DialogActions> : null}
    </Dialog>
  );
};

//A small heading inside a dialog, to divide it into parts.
export const DialogSection = ({ title, action, children, sx }) => (
  <Box sx={{ "&:not(:first-of-type)": { mt: 3 }, ...sx }}>
    <Box sx={{ display: "flex", alignItems: "center", mb: 1.25, gap: 1 }}>
      <Typography
        sx={{
          color: "text.secondary",
          fontSize: "0.72rem",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          flexGrow: 1,
        }}
      >
        {title}
      </Typography>
      {action}
    </Box>
    {children}
  </Box>
);

export default AppDialog;
