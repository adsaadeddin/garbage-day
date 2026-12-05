// Shared logic: works in Node and the browser.
// London, Ontario Zone D1: collection every Nth working day (weekends + holidays skipped).
(function (root) {
  const iso = (d) => d.toISOString().slice(0, 10);
  const utc = (s) => new Date(s + "T00:00:00Z");
  const addDay = (d) => { d.setUTCDate(d.getUTCDate() + 1); return d; };

  // All collection dates from anchorDate up to (and including) untilStr.
  function collectionDates(cfg, untilStr) {
    const hol = new Set(cfg.holidays || []);
    const out = [];
    const d = utc(cfg.anchorDate);
    while (iso(d) <= untilStr) {
      out.push(iso(d));
      let k = 0;
      while (k < cfg.workdaysBetween) {
        addDay(d);
        const w = d.getUTCDay();
        if (w !== 0 && w !== 6 && !hol.has(iso(d))) k++;
      }
    }
    return out;
  }

  function describe(cfg, dateStr) {
    if (cfg.overrides && cfg.overrides[dateStr]) return cfg.overrides[dateStr];
    const known = (cfg.garbageDates || []).length > 0;
    if (!known) return cfg.every + " (check calendar: garbage week?)";
    return cfg.garbageDates.includes(dateStr) ? cfg.every + " + GARBAGE" : cfg.every + " (no garbage)";
  }

  function collectionOn(cfg, dateStr) {
    return collectionDates(cfg, dateStr).includes(dateStr) ? describe(cfg, dateStr) : null;
  }

  function upcoming(cfg, fromStr, count) {
    const end = iso(new Date(utc(fromStr).getTime() + 120 * 864e5));
    return collectionDates(cfg, end)
      .filter((s) => s >= fromStr)
      .slice(0, count)
      .map((date) => ({ date, what: describe(cfg, date) }));
  }

  const api = { collectionOn, upcoming, iso };
  if (typeof module !== "undefined") module.exports = api;
  else root.Schedule = api;
})(this);
