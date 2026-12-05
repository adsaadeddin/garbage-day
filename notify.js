// Runs every evening: if tomorrow is collection day, send a push via ntfy.sh.
const cfg = require("./config.json");
const { collectionOn, iso } = require("./schedule.js");

const londonToday = new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
const t = new Date(londonToday + "T00:00:00Z");
t.setUTCDate(t.getUTCDate() + 1);
const tomorrow = iso(t);
const what = collectionOn(cfg, tomorrow);

if (!what && !process.argv.includes("--test")) {
  console.log(`No collection on ${tomorrow}.`);
  process.exit(0);
}

const msg = what ? `Put out tonight: ${what}` : "Test notification - setup works!";
// Kept in GitHub secrets so they stay private in a public repo.
const topic = process.env.NTFY_TOPIC;
if (!topic) { console.error("NTFY_TOPIC secret not set"); process.exit(1); }
const headers = { Title: "Bin day tomorrow!", Tags: "wastebasket", Priority: "high" };
if (process.env.NOTIFY_EMAIL) headers.Email = process.env.NOTIFY_EMAIL;

fetch(`https://ntfy.sh/${topic}`, { method: "POST", body: msg, headers }).then((r) => {
  console.log(r.ok ? `Sent: ${msg}` : `Failed: ${r.status}`);
  if (!r.ok) process.exit(1);
});
