const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const { Redis } = require("@upstash/redis");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const redis = Redis.fromEnv();
const basePack = require("./questions.json");

const LB_ALL = "smartgk:leaderboard";
const REMOTE_PACKS = "smartgk:remote_packs";
const REPORTS_KEY = "smartgk:reports";
const APK_URL = "https://github.com/marcuswillimas29-hash/smartgk/releases/latest/download/smartgk.apk";
const LATEST_APK_VERSION = "1.4";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function getMergedPack() {
  const out = JSON.parse(JSON.stringify(basePack));
  try {
    const remote = await redis.get(REMOTE_PACKS);
    if (remote && typeof remote === "object") {
      for (const c of Object.keys(remote)) {
        if (!out[c]) out[c] = [];
        for (const item of remote[c]) {
          if (Array.isArray(item) && item.length === 5 && new Set(item.slice(1)).size >= 4) {
            if (!out[c].some((e) => e[0] === item[0])) out[c].push(item);
          }
        }
      }
    }
  } catch (e) {
    console.error("merge remote packs error:", e.message);
  }
  return out;
}

app.get("/app.js", (req, res) => {
  res.set("Cache-Control", "no-store, max-age=0");
  res.type("application/javascript");
  res.sendFile(path.join(__dirname, "../www/app.js"));
});

app.get("/app", (req, res) => {
  res.set("Cache-Control", "no-store, max-age=0");
  res.sendFile(path.join(__dirname, "../www/index.html"));
});

app.get("/", (req, res) => res.redirect("/app"));

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    time: Date.now(),
    upstash: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
  });
});

app.get("/api/questions", async (req, res) => {
  try {
    const packs = await getMergedPack();
    res.json({ packs });
  } catch (e) {
    res.status(500).json({ error: "questions failed" });
  }
});

app.get("/api/daily", async (req, res) => {
  try {
    const date = todayKey();
    const cacheKey = `smartgk:daily:${date}`;
    let questions = await redis.get(cacheKey);

    if (!questions) {
      const pack = await getMergedPack();
      let seed = Number(date.replaceAll("-", ""));
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const all = Object.values(pack).flat();
      questions = [...all].sort(() => rnd() - 0.5).slice(0, 5);
      await redis.set(cacheKey, questions, { ex: 86400 });
    }
    res.json({ date, questions });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "daily failed" });
  }
});

async function getList(key) {
  const raw = await redis.get(key);
  return Array.isArray(raw) ? raw : [];
}

app.post("/api/score", async (req, res) => {
  const { name, score, total } = req.body || {};
  if (!name || typeof score !== "number" || typeof total !== "number") {
    return res.status(400).json({ error: "name, score, total required" });
  }

  try {
    const entry = {
      name: String(name).slice(0, 24),
      score,
      total,
      at: Date.now(),
    };

    const all = await getList(LB_ALL);
    all.push(entry);
    all.sort((a, b) => b.score - a.score || b.at - a.at);
    const top100 = all.slice(0, 100);
    await redis.set(LB_ALL, top100);

    const dKey = `smartgk:lb:daily:${todayKey()}`;
    const daily = await getList(dKey);
    daily.push(entry);
    daily.sort((a, b) => b.score - a.score || b.at - a.at);
    await redis.set(dKey, daily.slice(0, 100), { ex: 172800 });

    res.json({ ok: true, top: top100.slice(0, 10) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "score failed" });
  }
});

app.get("/api/leaderboard", async (req, res) => {
  try {
    const scope = req.query.scope === "daily" ? "daily" : "all";
    const key = scope === "daily" ? `smartgk:lb:daily:${todayKey()}` : LB_ALL;
    const list = await getList(key);
    res.json({ scope, top: list.slice(0, 10) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "leaderboard failed" });
  }
});

app.post("/api/sync", async (req, res) => {
  const { uid, data } = req.body || {};
  if (!uid || !data || typeof data !== "object") {
    return res.status(400).json({ error: "uid and data required" });
  }
  try {
    const key = `smartgk:sync:${String(uid).slice(0, 40)}`;
    await redis.set(key, { data, updatedAt: Date.now() });
    res.json({ ok: true, uid });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "sync save failed" });
  }
});

app.get("/api/sync", async (req, res) => {
  const uid = req.query.uid;
  if (!uid) return res.status(400).json({ error: "uid required" });
  try {
    const key = `smartgk:sync:${String(uid).slice(0, 40)}`;
    const saved = await redis.get(key);
    if (!saved) return res.status(404).json({ error: "not found" });
    res.json({ ok: true, uid, data: saved.data || saved, updatedAt: saved.updatedAt || null });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "sync load failed" });
  }
});

app.post("/api/report", async (req, res) => {
  const { category, question, answer, reason } = req.body || {};
  if (!question) return res.status(400).json({ error: "question required" });
  try {
    const list = await getList(REPORTS_KEY);
    list.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      category: category || "Unknown",
      question: String(question).slice(0, 300),
      answer: String(answer || "").slice(0, 120),
      reason: String(reason || "Reported").slice(0, 200),
      at: Date.now(),
    });
    await redis.set(REPORTS_KEY, list.slice(-200));
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "report failed" });
  }
});

app.get("/api/reports", async (req, res) => {
  try {
    const list = await getList(REPORTS_KEY);
    res.json({ reports: list.slice().reverse().slice(0, 50) });
  } catch (e) {
    res.status(500).json({ error: "reports failed" });
  }
});

app.post("/api/admin/questions", async (req, res) => {
  const { category, item } = req.body || {};
  if (!category || !Array.isArray(item) || item.length !== 5) {
    return res.status(400).json({ error: "category and 5-item array required" });
  }
  const clean = item.map((x) => String(x || "").trim());
  if (clean.some((x) => !x) || new Set(clean.slice(1)).size < 4) {
    return res.status(400).json({ error: "question and 4 different answers required" });
  }
  try {
    const remote = (await redis.get(REMOTE_PACKS)) || {};
    (remote[category] ??= []).push(clean);
    await redis.set(REMOTE_PACKS, remote);
    res.json({ ok: true, count: remote[category].length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "admin add failed" });
  }
});


app.get("/download", (req, res) => res.redirect(APK_URL));

app.get("/api/app-info", (req, res) => {
  res.json({
    ok: true,
    latestVersion: LATEST_APK_VERSION,
    apkUrl: APK_URL,
    notes: "Smart GK latest APK"
  });
});


const LIVE_PLAYERS = "smartgk:live_players";
const LIVE_FEED = "smartgk:live_feed";

app.post("/api/live/ping", async (req, res) => {
  const { uid, name, avatar, score, streak, right, total, current, category, event } = req.body || {};
  if (!uid && !name) return res.status(400).json({ error: "uid or name required" });
  try {
    const now = Date.now();
    let live = await getList(LIVE_PLAYERS);
    live = live.filter((p) => now - (p.lastSeen || 0) < 120000);

    const key = String(uid || name).slice(0, 48);
    const existing = live.find((p) => p.uid === key);
    const entry = {
      uid: key,
      name: String(name || (existing && existing.name) || "Guest").slice(0, 24),
      avatar: String(avatar || (existing && existing.avatar) || "🎓").slice(0, 16),
      score: typeof score === "number" ? score : 0,
      streak: typeof streak === "number" ? streak : 0,
      right: typeof right === "number" ? right : 0,
      total: typeof total === "number" ? total : 0,
      current: typeof current === "number" ? current : 0,
      category: String(category || "Quiz").slice(0, 24),
      lastSeen: now,
    };
    if (existing) Object.assign(existing, entry);
    else live.push(entry);

    live.sort((a, b) => (b.score - a.score) || (b.streak - a.streak) || (b.lastSeen - a.lastSeen));
    live = live.slice(0, 50);
    await redis.set(LIVE_PLAYERS, live);

    if (event === "start" || event === "correct" || event === "finish") {
      let feed = await getList(LIVE_FEED);
      let text = "";
      if (event === "start") text = "started a " + entry.category + " quiz";
      else if (event === "correct") text = "hit " + entry.score + " pts • 🔥 x" + entry.streak + " (" + entry.category + ")";
      else if (event === "finish") text = "finished " + entry.category + " with " + entry.score + " pts!";

      feed.unshift({
        name: entry.name,
        avatar: entry.avatar,
        score: entry.score,
        streak: entry.streak,
        category: entry.category,
        text: text,
        at: now,
      });
      feed = feed.slice(0, 25);
      await redis.set(LIVE_FEED, feed);
    }

    res.json({ ok: true, activeCount: live.length });
  } catch (e) {
    console.error("live ping error:", e);
    res.status(500).json({ error: "live ping failed" });
  }
});

app.get("/api/live", async (req, res) => {
  try {
    const now = Date.now();
    const [liveRaw, feedRaw, allList, dailyList] = await Promise.all([
      getList(LIVE_PLAYERS),
      getList(LIVE_FEED),
      getList(LB_ALL),
      getList("smartgk:lb:daily:" + todayKey()),
    ]);

    const active = liveRaw
      .filter((p) => now - (p.lastSeen || 0) < 120000)
      .sort((a, b) => (b.score - a.score) || (b.streak - a.streak) || (b.lastSeen - a.lastSeen))
      .slice(0, 20);

    res.json({
      ok: true,
      now: now,
      active: active,
      feed: feedRaw.slice(0, 20),
      top_all: allList.slice(0, 10),
      top_daily: dailyList.slice(0, 10),
    });
  } catch (e) {
    console.error("live get error:", e);
    res.status(500).json({ error: "live failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("SmartGK API v2 on", port));
