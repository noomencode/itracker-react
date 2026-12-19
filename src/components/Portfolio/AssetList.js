import EnhancedTable from "./DataTable";
import React from "react";

const AssetList = (props) => {
  const { assets } = props;
  return <EnhancedTable assets={{ assets }} />;
};

export default AssetList;
