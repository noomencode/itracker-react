import React from "react";
import { Box, Collapse, Tooltip, Typography } from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTheme } from "@mui/material/styles";

//Whether a collapsible card was left open, kept between visits.
const readOpen = (key, fallback) => {
  if (!key) return fallback;
  const saved = localStorage.getItem(`panel-open-${key}`);
  return saved === null ? fallback : saved === "true";
};

//A titled card, with an optional help text and buttons on the right.
//collapsible: the title opens and closes it; summary is shown beside the
//title while it is closed. storageKey remembers whether it was open.
//open/onOpenChange let the parent open it, for example to show a form.
const Panel = ({
  title,
  help,
  action,
  children,
  collapsible,
  defaultOpen = false,
  storageKey,
  summary,
  open: openProp,
  onOpenChange,
  sx,
}) => {
  const theme = useTheme();
  const [openState, setOpenState] = React.useState(() =>
    readOpen(storageKey, defaultOpen)
  );
  const open = !collapsible || (openProp ?? openState);
  const toggle = () => {
    const next = !open;
    setOpenState(next);
    if (storageKey) localStorage.setItem(`panel-open-${storageKey}`, String(next));
    onOpenChange?.(next);
  };

  const heading = (
    <Typography variant="h5" component="h2" color="text.primary">
      {title}
    </Typography>
  );

  return (
    <Box
      sx={{
        background: theme.palette.customGradientBackground,
        border: theme.palette.cardBorder,
        borderRadius: "16px",
        p: 2.5,
        mb: 1,
        ...(collapsible && !open ? { pb: 2 } : null),
        ...sx,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: open ? 1.5 : 0,
          minHeight: 30,
        }}
      >
        {collapsible ? (
          <Box
            component="button"
            type="button"
            onClick={toggle}
            aria-expanded={open}
            sx={{
              all: "unset",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexGrow: 1,
              minWidth: 0,
              borderRadius: "8px",
              "&:focus-visible": { outline: "2px solid", outlineColor: "secondary.main", outlineOffset: 4 },
              "&:hover .panel-chevron": { color: "text.primary" },
            }}
          >
            {heading}
            {!open && summary ? (
              <Box
                component="span"
                sx={{
                  ml: "auto",
                  color: "text.secondary",
                  fontSize: "0.8rem",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {summary}
              </Box>
            ) : (
              <Box sx={{ flexGrow: 1 }} />
            )}
            <ExpandMoreIcon
              className="panel-chevron"
              fontSize="small"
              sx={{
                color: "text.secondary",
                transition: "transform 150ms, color 150ms",
                transform: open ? "rotate(180deg)" : "none",
                flexShrink: 0,
              }}
            />
          </Box>
        ) : (
          <>
            {heading}
            {help ? null : <Box sx={{ flexGrow: 1 }} />}
          </>
        )}
        {help ? (
          <Tooltip title={help}>
            <HelpOutlineIcon fontSize="small" sx={{ color: "text.secondary" }} />
          </Tooltip>
        ) : null}
        {help && !collapsible ? <Box sx={{ flexGrow: 1 }} /> : null}
        {open ? action : null}
      </Box>
      {collapsible ? (
        <Collapse in={open} unmountOnExit>
          {children}
        </Collapse>
      ) : (
        children
      )}
    </Box>
  );
};

export default Panel;
