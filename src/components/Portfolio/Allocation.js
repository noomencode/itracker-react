import React, { useState } from "react";
import { Box, ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material";
import Panel from "../Insights/Panel";
import { colorsFor, SERIES_COLORS } from "../../utilities/chartColors";

const VIEWS = [
  { id: "region", label: "Region" },
  { id: "type", label: "Type" },
  { id: "customType", label: "Description" },
];

const formatEur = (value) => `${Math.round(value).toLocaleString("en-US")} €`;

//The value of open holdings by region, type or description, largest first.
//Past seven groups the smallest are put together as "Other".
const groupValues = (holdings, view) => {
  const values = {};
  for (const h of holdings) {
    if (!(Number(h.sharesAmount) > 1e-9)) continue;
    const raw = view === "customType" ? h.customType : h.asset?.[view];
    const group = !raw || raw === "N/A" ? "Not described" : raw;
    values[group] = (values[group] || 0) + h.sharesAmount * (h.asset?.priceInEur || 0);
  }
  let groups = Object.entries(values)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const named = groups.filter((g) => g.name !== "Not described");
  if (named.length > SERIES_COLORS.length) {
    const kept = named.slice(0, SERIES_COLORS.length - 1);
    const other = groups.filter((g) => !kept.includes(g));
    groups = [...kept, { name: "Other", value: other.reduce((s, g) => s + g.value, 0) }];
  }
  const total = groups.reduce((sum, g) => sum + g.value, 0);
  return { groups, total };
};

//One whole split into parts: a thin bar, and the parts listed under it with
//their share and value.
export const SplitBar = ({ groups, total, colors }) => (
  <>
    <Box
      role="img"
      aria-label={groups.map((g) => `${g.name} ${((g.value / total) * 100).toFixed(1)} %`).join(", ")}
      sx={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", gap: "2px" }}
    >
      {groups.map((g) => (
        <Tooltip
          key={g.name}
          title={`${g.name}: ${((g.value / total) * 100).toFixed(1)} % · ${formatEur(g.value)}`}
          placement="top"
        >
          <Box sx={{ width: `${(g.value / total) * 100}%`, bgcolor: colors[g.name], minWidth: 2 }} />
        </Tooltip>
      ))}
    </Box>
    <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 1.5, p: 0 }}>
      {groups.map((g) => {
        const share = (g.value / total) * 100;
        return (
          <Box
            component="li"
            key={g.name}
            sx={{
              display: "grid",
              gridTemplateColumns: "10px minmax(0, 1fr) auto auto",
              alignItems: "center",
              columnGap: 1.25,
              py: 0.6,
              fontSize: "0.85rem",
              "& + &": { borderTop: "1px solid rgba(194, 224, 255, 0.05)" },
            }}
          >
            <Box sx={{ width: 10, height: 10, borderRadius: "3px", bgcolor: colors[g.name] }} />
            <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.name}</Box>
            <Box sx={{ color: "text.secondary", fontSize: "0.8rem", textAlign: "right" }}>{formatEur(g.value)}</Box>
            <Box sx={{ fontWeight: 600, textAlign: "right", minWidth: 52 }}>{`${share.toFixed(1)} %`}</Box>
          </Box>
        );
      })}
    </Box>
  </>
);

const Allocation = (props) => {
  const [view, setView] = useState(() => localStorage.getItem("allocation-view") || "region");
  const holdings = props.assets?.[0]?.assets || [];
  const { groups, total } = groupValues(holdings, view);
  const colors = colorsFor(groups.map((g) => g.name));
  const largest = groupValues(holdings, "region").groups[0];

  const changeView = (event, next) => {
    if (!next) return;
    localStorage.setItem("allocation-view", next);
    setView(next);
  };

  return (
    <Panel
      title="Portfolio allocation"
      collapsible
      storageKey="allocation"
      summary={
        largest && total
          ? `${largest.name} ${Math.round((largest.value / groupValues(holdings, "region").total) * 100)} %`
          : null
      }
    >
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={view}
        onChange={changeView}
        aria-label="Group holdings by"
        sx={{ mb: 2, "& .MuiToggleButton-root": { py: 0.4, fontSize: "0.8rem" } }}
      >
        {VIEWS.map((v) => (
          <ToggleButton key={v.id} value={v.id}>
            {v.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {total > 0 ? (
        <SplitBar groups={groups} total={total} colors={colors} />
      ) : (
        <Box sx={{ color: "text.secondary", fontSize: "0.85rem" }}>No open holdings to show.</Box>
      )}
    </Panel>
  );
};

export default Allocation;
