const fs = require("fs");
const path = require("path");

const filePath = path.join(process.env.HOME, "Downloads/index.html");
if (!fs.existsSync(filePath)) throw new Error("index.html not found in ~/Downloads");

let html = fs.readFileSync(filePath, "utf8");
if (html.includes("/* ===== Online API =====")) {
  console.log("Already patched:", filePath);
  process.exit(0);
}

const apiBlock = `
/* ===== Online API ===== */
const API_BASE = "__API_BASE__";
let online = false;
let lastNotice = "";

const remote = load("remote", {});
for (const c in remote) {
  if (bank[c]) bank[c].push(...remote[c]);
}

async function api(path, opts = {}, ms = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(API_BASE + path, { ...opts, signal: ctrl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

async function pullRemoteQuestions() {
  try {
    const data = await api("/api/questions");
    const packs = data.packs || {};
    let added = 0;

    for (const [c, list] of Object.entries(packs)) {
      if (!bank[c]) continue;
      for (const item of list) {
        if (!Array.isArray(item) || item.length !== 5) continue;
        if (new Set(item.slice(1)).size < 4) continue;
        if (bank[c].some((e) => e[0] === item[0])) continue;

        bank[c].push(item);
        (remote[c] ??= []).push(item);
        added++;
      }
    }

    save("remote", remote);
    online = true;
    return added;
  } catch {
    online = false;
    return -1;
  }
}

pullRemoteQuestions().then((n) => {
  if (n > 0 && app.querySelector("h2")?.textContent === "Pick a category") home();
});
`;

const newHome = `function home(){
  clear("Pick a category");
  if (lastNotice) { add("p", lastNotice); lastNotice = ""; }
  btn("Go back",()=>{document.getElementById("start").hidden=false});

  btn(online ? "Online: update questions" : "Offline: try update questions", async (b) => {
    b.disabled = true;
    b.textContent = "Checking server...";
    const n = await pullRemoteQuestions();
    lastNotice = n > 0 ? \`Added \${n} new questions.\` : n === 0 ? "You are already up to date." : "Server unavailable. Using offline questions.";
    home();
  });

  for(const c in bank)btn(\`\${c}: \${bank[c].length} questions \`,()=>chooseLevel(c,pools(c),home,(l,k)=>start(k,fresh(k,l))));
  btn("Mixed challenge",()=>{
    const lists=[[],[],[]];
    for(const c in bank)pools(c).forEach((l,i)=>lists[i].push(...l));
    lists[1].push(...mine);
    chooseLevel("Mixed",lists,home,(l,k)=>start(k,fresh(k,l)));
  },"main");
  btn("Study and practise",studyMenu,"main");

  btn("Daily quiz", async () => {
    try {
      const d = await api("/api/daily");
      if (d.questions?.length) {
        start("Daily", d.questions);
        return;
      }
      throw new Error("empty");
    } catch {
      let s = Number(new Date().toLocaleDateString("en-CA").replaceAll("-",""));
      const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
      start("Daily", mix(Object.values(bank).flat(),rnd).slice(0,5));
    }
  });

  btn("Leaderboard", async () => {
    clear("Leaderboard");
    try {
      const d = await api("/api/leaderboard");
      if (!d.top?.length) add("p","No scores yet.");
      d.top.forEach((s,i)=>add("p",\`\${i+1}. \${s.name} — \${s.score}/\${s.total}\`));
    } catch {
      add("p","Server unavailable. Try again later.");
    }
    btn("Go back", home, "main");
  });

  if(mine.length)btn(\`My questions (\${mine.length})\`,()=>start("Mine",mix(mine)));
  btn("Add a question",editor);
  btn("Import questions",importer);
  btn("Change background",backgrounds);
  btn("My statistics",showStats);
  btn("My progress",progress);
  if(mistakes.length)btn(\`Retry my mistakes (\${mistakes.length})\`,()=>start("Mistakes",mix(mistakes).slice(0,10),true));
  btn(\`Sound and vibration: \${sound?"on":"off"}\`,()=>{sound=!sound;save("sound",sound);home()});
  btn("Light or dark mode",()=>{const dark=!document.documentElement.classList.contains("dark");save("theme",dark?"dark":"");chosen="Default";save("bg",chosen);paint()});
}
function start(`;

const newEnd = `function end(){
  const n=G.list.length;
  if(G.practice)return G.name==="Mistakes"?home():studyMenu();
  stats.games++;stats.right+=G.right;stats.total+=n;
  stats.best[G.name]=Math.max(stats.best[G.name]||0,G.score);save("stats",stats);

  clear(\`\${G.score} points\`);
  add("p",\`You got \${G.right} of \${n} correct.\`);
  if(G.missed.length){add("h2","Review your misses");G.missed.forEach(([q,a])=>add("p",\`\${q} Answer: \${a}\`))}

  if (G.score > 0) {
    add("h2","Online leaderboard");
    const inp = add("input");
    inp.placeholder = "Your name (optional)";
    const msg = add("p");

    btn("Submit score", async () => {
      const name = inp.value.trim();
      if (!name) { msg.textContent = "Enter a name first."; return; }
      try {
        const res = await api("/api/score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, score: G.score, total: n })
        });
        msg.textContent = \`Submitted. Top: \${res.top[0]?.name || "—"} (\${res.top[0]?.score ?? "—"})\`;
      } catch {
        msg.textContent = "Could not submit. Server unavailable.";
      }
    });
  }

  btn("Go back",home,"main");
}
function showStats(`;

if (!html.includes('const extra=load("extra",{});')) {
  throw new Error("Could not find extra/load anchor");
}

html = html.replace(
  /(for\(const c in extra\)bank\[c\]\?\.push\(\.\.\.extra\[c\]\);\n)/,
  `$1${apiBlock}\n`
);

const beforeHome = html;
html = html.replace(/function home\(\)\{[\s\S]*?\n\}\nfunction start\(/, newHome);

const beforeEnd = html;
html = html.replace(/function end\(\)\{[\s\S]*?\n\}\nfunction showStats\(/, newEnd);

if (html === beforeHome || html === beforeEnd) {
  throw new Error("Replacement failed; index.html structure may have changed");
}

fs.writeFileSync(filePath, html);
console.log("Patched OK:", filePath);
