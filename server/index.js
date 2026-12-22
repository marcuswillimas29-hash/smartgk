const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const { Redis } = require("@upstash/redis");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const redis = Redis.fromEnv();

const pack = require("./questions.json");
const LB_KEY = "smartgk:leaderboard";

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

app.get("/api/questions", (req, res) => {
  res.json({ packs: pack });
});

app.get("/api/daily", async (req, res) => {
  try {
    const date = new Date().toISOString().slice(0, 10);
    const cacheKey = `smartgk:daily:${date}`;
    let questions = await redis.get(cacheKey);

    if (!questions) {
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

async function getLeaderboard() {
  const raw = await redis.get(LB_KEY);
  return Array.isArray(raw) ? raw : [];
}

app.post("/api/score", async (req, res) => {
  const { name, score, total } = req.body || {};
  if (!name || typeof score !== "number" || typeof total !== "number") {
    return res.status(400).json({ error: "name, score, total required" });
  }

  try {
    const list = await getLeaderboard();
    list.push({ name: String(name).slice(0, 24), score, total, at: Date.now() });
    list.sort((a, b) => b.score - a.score || b.at - a.at);
    const top100 = list.slice(0, 100);
    await redis.set(LB_KEY, top100);
    res.json({ ok: true, top: top100.slice(0, 10) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "score failed" });
  }
});

app.get("/api/leaderboard", async (req, res) => {
  try {
    const list = await getLeaderboard();
    res.json({ top: list.slice(0, 10) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "leaderboard failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("SmartGK API on", port));
