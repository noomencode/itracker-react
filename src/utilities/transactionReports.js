//Reports made from the transactions list. Amounts are in EUR.

const yearOf = (t) => new Date(t.date).getFullYear();
const amount = (value) => Number(value) || 0;

//Per year: money put into purchases, money from sales, what the sold shares
//cost, profit from sales and dividends. Newest year first.
export const yearlySummary = (transactions) => {
  const years = {};
  for (const t of transactions || []) {
    const year = yearOf(t);
    if (!Number.isFinite(year)) continue;
    const y = (years[year] ??= {
      year,
      bought: 0,
      sold: 0,
      soldCost: 0,
      realizedProfit: 0,
      dividends: 0,
    });
    if (t.type === "Buy") y.bought += amount(t.expenseInEur);
    if (t.type === "Sell") {
      y.sold += amount(t.expenseInEur);
      y.soldCost += amount(t.costInEur);
      y.realizedProfit += amount(t.profit);
    }
    if (t.type === "Dividend") y.dividends += amount(t.profit);
  }
  return Object.values(years).sort((a, b) => b.year - a.year);
};

//Spreadsheets run text starting with these characters as formulas.
const csvCell = (value) => {
  let text = value === undefined || value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text) && !/^-?\d/.test(text)) text = `'${text}`;
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const transactionsCsv = (transactions) => {
  const header = [
    "Date",
    "Type",
    "Asset",
    "Ticker",
    "Currency",
    "Shares",
    "Amount",
    "Amount in EUR",
    "Price",
    "Cost of sold shares in EUR",
    "Profit or dividend in EUR",
  ];
  const rows = [...(transactions || [])]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((t) => [
      new Date(t.date).toISOString().slice(0, 10),
      t.type,
      t.asset?.name,
      t.asset?.ticker,
      t.asset?.currency,
      t.amount,
      t.expense,
      t.expenseInEur,
      t.price,
      t.costInEur,
      t.profit,
    ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
};

export const downloadText = (text, fileName, type = "text/csv") => {
  //The BOM makes Excel read the file as UTF-8.
  const blob = new Blob(["\ufeff", text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
