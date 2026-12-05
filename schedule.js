// Shared logic: works in Node and the browser.
(function (root) {
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const iso = (d) => d.toISOString().slice(0, 10);
  const utc = (s) => new Date(s + "T00:00:00Z");

  // What is collected on a given date (YYYY-MM-DD), or null.
  function collectionOn(cfg, dateStr) {
    const d = utc(dateStr);
    if (DAYS[d.getUTCDay()] !== cfg.collectionWeekday) return null;
    if ((cfg.skipDates || []).includes(dateStr)) return null;
    const weeks = Math.round((d - utc(cfg.referenceDate)) / (7 * 864e5));
    const n = cfg.cycle.length;
    return cfg.cycle[((weeks % n) + n) % n];
  }

  function nextCollection(cfg, fromStr) {
    const d = utc(fromStr);
    for (let i = 0; i < 60; i++) {
      const s = iso(d);
      const what = collectionOn(cfg, s);
      if (what) return { date: s, what };
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return null;
  }

  const api = { collectionOn, nextCollection, iso };
  if (typeof module !== "undefined") module.exports = api;
  else root.Schedule = api;
})(this);
