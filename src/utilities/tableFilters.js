//Filtering for the tables: a text search and choices ("facets") such as the
//type or the year.
//config: { searchFields: ["name", ...], facets: [{ id, label, options(rows), test(row, value) }] }
//filters: { search: "", facets: { [id]: value } }; a missing value means all.

export const emptyFilters = { search: "", facets: {} };

export const isFiltered = (filters) =>
  Boolean(filters.search.trim()) ||
  Object.values(filters.facets).some((value) => value !== undefined);

export const applyTableFilters = (rows, filters, config) => {
  const query = filters.search.trim().toLowerCase();
  return rows.filter((row) => {
    if (
      query &&
      !config.searchFields.some((field) =>
        String(row[field] ?? "").toLowerCase().includes(query)
      )
    ) {
      return false;
    }
    return config.facets.every((facet) => {
      const value = filters.facets[facet.id];
      return value === undefined || facet.test(row, value);
    });
  });
};

//Options from the values found in the rows, sorted.
export const optionsFrom = (rows, field, { descending = false } = {}) =>
  [...new Set(rows.map((r) => r[field]).filter((v) => v !== undefined && v !== null && v !== ""))]
    .sort((a, b) => (descending ? (a < b ? 1 : -1) : a < b ? -1 : 1))
    .map((value) => ({ value, label: String(value) }));
