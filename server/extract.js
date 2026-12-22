const fs = require("fs");
const path = require("path");
const vm = require("vm");

const candidates = [
  path.join(process.env.HOME, "Downloads/index.html"),
  path.join(process.env.HOME, "quizapp/www/index.html"),
  path.join(process.env.HOME, "quizapp/android/app/src/main/assets/public/index.html"),
];

const htmlPath = candidates.find((p) => fs.existsSync(p));
if (!htmlPath) throw new Error("index.html not found in Downloads or quizapp");

const html = fs.readFileSync(htmlPath, "utf8");
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) throw new Error("No <script> block found");

let code = match[1];
const cutIdx = code.indexOf("function importer");
if (cutIdx > 0) code = code.slice(0, cutIdx);

const sandbox = {
  document: {
    getElementById: () => ({}),
    documentElement: { className: "" },
    createElement: () => ({}),
  },
  localStorage: {
    getItem: () => null,
    setItem: () => {},
  },
  window: {},
  console,
};

vm.createContext(sandbox);
vm.runInContext(code + "\n;globalThis.__bank = bank;", sandbox);
const bank = sandbox.__bank;

const outPath = path.join(__dirname, "questions.json");
fs.writeFileSync(outPath, JSON.stringify(bank, null, 2));
console.log("Wrote questions.json:", Object.fromEntries(Object.entries(bank).map(([k, v]) => [k, v.length])));
