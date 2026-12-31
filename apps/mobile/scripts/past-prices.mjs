// Builds src/data/past-prices.ts from the Reserve Bank of India's published tables.
//   node scripts/past-prices.mjs           writes the file
//   node scripts/past-prices.mjs --check   fails if the file no longer matches the RBI
//   Add a folder to read saved pages (23989.html and so on) and not the website.
import { readFileSync, writeFileSync } from "node:fs";

// Oldest first, because a newer edition can correct an older one.
const MONTHLY = [17306, 17948, 20567, 21259, 23989];
const YEARLY = [17817, 22512, 23212];
const MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
const FILE = new URL("../src/data/past-prices.ts", import.meta.url);

const args = process.argv.slice(2);
const check = args.includes("--check");
const folder = args.find((arg) => !arg.startsWith("--"));

async function page(id) {
  if (folder) return readFileSync(`${folder}/${id}.html`, "utf8");
  const response = await fetch(`https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=${id}`, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  if (!response.ok) throw new Error(`RBI page ${id} answered ${response.status}`);
  return response.text();
}

const cellsOf = (html) =>
  [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gis)].map(([, row]) =>
    [...row.matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gis)].map(([, cell]) =>
      cell.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(),
    ),
  );

/** "28562.73" rupees for 10 grams is 285627 paise a gram. */
function paisePerGram(text) {
  const match = /^(\d+)\.(\d{2})$/.exec(text.replaceAll(",", ""));
  if (!match) throw new Error(`Not a price: "${text}"`);
  return Math.floor((Number(match[1] + match[2]) + 5) / 10) || fail("a price of zero");
}

function fail(message) {
  throw new Error(message);
}

const months = {};
for (const html of await Promise.all(MONTHLY.map(page))) {
  let year = null;
  let sum = [];
  for (const [label = "", mumbai = ""] of cellsOf(html)) {
    const start = /^(\d{4})-\d{2}$/.exec(label);
    if (start) {
      year = Number(start[1]);
      sum = [];
      continue;
    }
    const at = MONTHS.indexOf(label.slice(0, 3));
    if (year !== null && at >= 0) {
      const price = paisePerGram(mumbai);
      sum.push(price);
      months[`${at < 9 ? year : year + 1}-${String(((at + 3) % 12) + 1).padStart(2, "0")}`] = price;
    } else if (year !== null && label === "Average") {
      // The RBI's own average catches a misread row. Theirs is weighted by days, so allow 1%.
      const mean = sum.reduce((a, b) => a + b, 0) / sum.length;
      if (Math.abs(mean / paisePerGram(mumbai) - 1) > 0.01) fail(`${year}: months average ${mean}, RBI says ${mumbai}`);
      year = null;
    }
  }
}

const financialYears = {};
for (const html of await Promise.all(YEARLY.map(page))) {
  for (const [label = "", mumbai = ""] of cellsOf(html)) {
    const start = /^(\d{4})-\d{2}$/.exec(label);
    // From April 2012 there are monthly averages.
    if (start && Number(start[1]) < 2012) financialYears[start[1]] = paisePerGram(mumbai);
  }
}

const sorted = (prices) => Object.keys(prices).sort().map((key) => [key, prices[key]]);
const monthList = sorted(months);
for (let i = 0; i < monthList.length; i += 1) {
  const expected = `${2012 + Math.floor((i + 3) / 12)}-${String(((i + 3) % 12) + 1).padStart(2, "0")}`;
  if (monthList[i][0] !== expected) fail(`Expected ${expected}, found ${monthList[i][0]}`);
}
if (sorted(financialYears).length !== 36) fail("Expected 36 years, 1976 to 2011");

const lines = (list) => list.map(([key, price]) => `    "${key}": ${price},`).join("\n");
const text = `// Built by scripts/past-prices.mjs. Don't edit by hand.
import type { PriceHistory } from "@tola/core";

/**
 * Average prices in Mumbai, in paise per gram. Source: Reserve Bank of India, Handbook of
 * Statistics on Indian Economy, "Average Price of Gold and Silver in Domestic and Foreign Markets".
 */
export const PAST_PRICES: PriceHistory = {
  months: {
${lines(monthList)}
  },
  /** April to March, by the year it starts. */
  financialYears: {
${lines(sorted(financialYears))}
  },
};
`;

if (check) {
  if (readFileSync(FILE, "utf8").replaceAll("\r\n", "\n") !== text) fail("past-prices.ts doesn't match the RBI's tables");
  console.log("past-prices.ts matches the RBI's tables");
} else {
  writeFileSync(FILE, text);
  console.log(`${monthList.length} months, ${monthList[0][0]} to ${monthList.at(-1)[0]}, and 36 years`);
}
