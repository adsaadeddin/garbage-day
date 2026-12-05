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
// Hand the message to the email step in the workflow.
const garbage = what && what.includes("GARBAGE");
const subject = garbage ? "Bin day tomorrow - GARBAGE week!" : "Bin day tomorrow";
if (process.env.GITHUB_OUTPUT) {
  require("fs").appendFileSync(process.env.GITHUB_OUTPUT, `send=true\nsubject=${subject}\nbody=${msg}\n`);
}

// Phone push via ntfy (topic kept in a GitHub secret so it stays private).
const topic = process.env.NTFY_TOPIC;
if (!topic) { console.log("No NTFY_TOPIC, skipping push."); process.exit(0); }
const headers = { Title: subject, Tags: "wastebasket", Priority: "high" };

fetch(`https://ntfy.sh/${topic}`, { method: "POST", body: msg, headers }).then((r) => {
  console.log(r.ok ? `Sent: ${msg}` : `Failed: ${r.status}`);
  if (!r.ok) process.exit(1);
});
