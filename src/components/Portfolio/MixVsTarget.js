import React from "react";
import Box from "@mui/material/Box";
import { Link } from "react-router-dom";
import Panel from "../Insights/Panel";
import { colorsFor } from "../../utilities/chartColors";

const GROUPS = ["Dividend", "Index", "Value", "Speculation", "N/A"];
//The same colours as the allocation card's descriptions.
const COLORS = colorsFor(GROUPS);
const labelOf = (group) => (group === "N/A" ? "Not described" : group);

//The mix of open holdings by their description, next to the targets.
const MixVsTarget = ({ portfolio }) => {
  const values = {};
  for (const h of portfolio?.assets || []) {
    if (!(Number(h.sharesAmount) > 1e-9)) continue;
    const group = GROUPS.includes(h.customType) ? h.customType : "N/A";
    values[group] = (values[group] || 0) + h.sharesAmount * (h.asset?.priceInEur || 0);
  }
  const total = Object.values(values).reduce((sum, v) => sum + v, 0);
  if (!total) return null;
  const targets = Object.fromEntries((portfolio.targets || []).map((t) => [t.group, t.percent]));
  const hasTargets = Object.keys(targets).length > 0;
  const groups = GROUPS.filter((g) => values[g] > 0 || targets[g] > 0);

  return (
    <Panel
      title={hasTargets ? "Mix vs target" : "Your mix"}
      action={
        <Box component={Link} to="/insights" sx={{ fontSize: "0.8rem", color: "secondary.main" }}>
          {hasTargets ? "Details" : "Set targets"}
        </Box>
      }
    >
      <Box sx={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", gap: "2px" }}>
        {groups
          .filter((g) => values[g] > 0)
          .map((g) => (
            <Box key={g} sx={{ width: `${(values[g] / total) * 100}%`, bgcolor: COLORS[g] }} />
          ))}
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 1,
          mt: 1.5,
          fontSize: "0.8rem",
          color: "text.secondary",
        }}
      >
        {groups.map((g) => {
          const now = ((values[g] || 0) / total) * 100;
          return (
            <Box key={g} component="span" sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <Box component="span" sx={{ width: 8, height: 8, borderRadius: 999, bgcolor: COLORS[g], flexShrink: 0 }} />
              {`${labelOf(g)} ${Math.round(now)} %${hasTargets ? ` / ${targets[g] || 0}` : ""}`}
            </Box>
          );
        })}
      </Box>
    </Panel>
  );
};

export default MixVsTarget;
