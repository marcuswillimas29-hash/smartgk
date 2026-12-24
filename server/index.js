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


app.get("/manifest.webmanifest", (req, res) => {
  res.type("application/manifest+json");
  res.set("Cache-Control", "no-cache");
  res.sendFile(path.join(__dirname, "../www/manifest.webmanifest"));
});
app.get("/sw.js", (req, res) => {
  res.type("application/javascript");
  res.set("Cache-Control", "no-cache");
  res.sendFile(path.join(__dirname, "../www/sw.js"));
});
app.get("/icon-192.png", (req, res) => res.sendFile(path.join(__dirname, "../www/icon-192.png")));
app.get("/icon-512.png", (req, res) => res.sendFile(path.join(__dirname, "../www/icon-512.png")));
app.get("/apple-touch-icon.png", (req, res) => res.sendFile(path.join(__dirname, "../www/icon-192.png")));
app.get("/favicon.ico", (req, res) => res.redirect("/icon-192.png"));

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
  const { name, score, total, avatar, level, streak, uid } = req.body || {};
  if (!name || typeof score !== "number" || typeof total !== "number") {
    return res.status(400).json({ error: "name, score, total required" });
  }

  try {
    let av = String(avatar || "🎓");
    if (av.indexOf("data:image") === 0) av = av.slice(0, 40000); else av = av.slice(0, 16);
    const entry = {
      name: String(name).slice(0, 24),
      score,
      total,
      at: Date.now(),
      avatar: av,
      level: Number(level) || 1,
      streak: Number(streak) || 0,
      uid: String(uid || "").slice(0, 48),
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
    live = live.filter((p) => now - (p.lastSeen || 0) < 145000);

    const key = String(uid || name).slice(0, 48);
    const existing = live.find((p) => p.uid === key);
    const entry = {
      uid: key,
      name: String(name || (existing && existing.name) || "Guest").slice(0, 24),
      avatar: (function(){ let a = String(avatar || (existing && existing.avatar) || "🎓"); if (a.indexOf("data:image") === 0) return a.slice(0, 40000); return a.slice(0, 16); })(),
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
      .filter((p) => now - (p.lastSeen || 0) < 145000)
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


const ROOM_PREFIX = "smartgk:room:";

function genRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function sanitizeRoom(room) {
  return Object.assign({}, room, {
    questions: room.questions.map(function (q) {
      return { q: q.q, opts: q.opts, cat: q.cat };
    })
  });
}

app.post("/api/room/create", async (req, res) => {
  const { uid, name, avatar, category, count } = req.body || {};
  if (!uid || !name) return res.status(400).json({ error: "uid and name required" });
  try {
    const pack = await getMergedPack();
    const cats = category === "Mixed" ? Object.keys(pack) : [category];
    let pool = [];
    for (const c of cats) {
      if (pack[c]) pack[c].forEach(function (item) { pool.push([item[0], item[1], item[2], item[3], item[4], c]); });
    }
    if (!pool.length) return res.status(400).json({ error: "No questions in that category" });
    const n = Math.min(Math.max(Number(count) || 5, 3), 10);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const questions = pool.slice(0, n).map(function (q) {
      const correct = q[1];
      const opts = [correct, q[2], q[3], q[4]];
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      return { q: q[0], opts: opts, a: opts.indexOf(correct), cat: q[5] || category || "Quiz" };
    });

    let code = null;
    for (let tries = 0; tries < 10; tries++) {
      const tryCode = genRoomCode();
      const exists = await redis.get(ROOM_PREFIX + tryCode);
      if (!exists) { code = tryCode; break; }
    }
    if (!code) return res.status(500).json({ error: "Could not generate room code" });

    const room = {
      code: code,
      hostUid: uid,
      hostName: name,
      status: "waiting",
      category: category || "Mixed",
      totalQuestions: n,
      currentIndex: 0,
      questions: questions,
      players: {
        [uid]: { uid: uid, name: name, avatar: avatar || "🎓", score: 0, answered: false, lastCorrect: null }
      },
      questionStartedAt: null,
      questionTimeLimit: 20,
      lastAdvanceAt: 0,
      createdAt: Date.now()
    };

    await redis.set(ROOM_PREFIX + code, room, { ex: 7200 });
    res.json({ ok: true, code: code, room: sanitizeRoom(room) });
  } catch (e) {
    console.error("room create error:", e);
    res.status(500).json({ error: "create room failed" });
  }
});

app.post("/api/room/join", async (req, res) => {
  const { code, uid, name, avatar } = req.body || {};
  if (!code || !uid || !name) return res.status(400).json({ error: "code, uid, name required" });
  try {
    const key = ROOM_PREFIX + String(code).toUpperCase();
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.status !== "waiting") return res.status(400).json({ error: "Game already started" });
    if (!room.players[uid] && Object.keys(room.players).length >= 4) {
      return res.status(400).json({ error: "Room is full (max 4 players)" });
    }
    room.players[uid] = { uid: uid, name: name, avatar: avatar || "🎓", score: 0, answered: false, lastCorrect: null };
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: sanitizeRoom(room) });
  } catch (e) {
    console.error("room join error:", e);
    res.status(500).json({ error: "join room failed" });
  }
});

app.get("/api/room/:code", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  try {
    const key = ROOM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Room not found" });

    let changed = false;
    if (room.status === "playing" && Date.now() - (room.lastAdvanceAt || 0) > 800) {
      const players = Object.values(room.players);
      const allAnswered = players.length > 0 && players.every(function (p) { return p.answered; });
      const elapsed = Date.now() - (room.questionStartedAt || 0);
      const timeUp = elapsed > room.questionTimeLimit * 1000;
      if (allAnswered || timeUp) {
        room.currentIndex += 1;
        room.lastAdvanceAt = Date.now();
        if (room.currentIndex >= room.questions.length) {
          room.status = "finished";
          room.finishedAt = Date.now();
        } else {
          room.questionStartedAt = Date.now();
          players.forEach(function (p) { p.answered = false; p.lastCorrect = null; });
        }
        changed = true;
      }
    }

    if (changed) await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: sanitizeRoom(room) });
  } catch (e) {
    console.error("room get error:", e);
    res.status(500).json({ error: "room get failed" });
  }
});

app.post("/api/room/:code/start", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const { uid } = req.body || {};
  try {
    const key = ROOM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.hostUid !== uid) return res.status(403).json({ error: "Only host can start" });
    room.status = "playing";
    room.currentIndex = 0;
    room.questionStartedAt = Date.now();
    room.lastAdvanceAt = Date.now();
    Object.values(room.players).forEach(function (p) { p.answered = false; p.lastCorrect = null; });
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: sanitizeRoom(room) });
  } catch (e) {
    console.error("room start error:", e);
    res.status(500).json({ error: "start failed" });
  }
});

app.post("/api/room/:code/answer", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const { uid, questionIndex, answer } = req.body || {};
  if (!uid || typeof questionIndex !== "number" || typeof answer !== "number") {
    return res.status(400).json({ error: "uid, questionIndex, answer(number) required" });
  }
  try {
    const key = ROOM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.status !== "playing") return res.status(400).json({ error: "Not playing" });
    if (questionIndex !== room.currentIndex) return res.status(400).json({ error: "Wrong question index" });

    const player = room.players[uid];
    if (!player) return res.status(404).json({ error: "Player not in room" });
    if (player.answered) return res.status(400).json({ error: "Already answered" });

    const q = room.questions[room.currentIndex];
    const elapsed = Date.now() - (room.questionStartedAt || 0);
    const correct = answer === q.a;
    let points = 0;
    if (correct) {
      const speedBonus = Math.max(0, Math.floor((room.questionTimeLimit * 1000 - elapsed) / 1000 / 2));
      points = 10 + Math.min(speedBonus, 5);
    }
    player.score = (player.score || 0) + points;
    player.answered = true;
    player.lastCorrect = correct;

    await redis.set(key, room, { ex: 7200 });
    res.json({
      ok: true,
      correct: correct,
      points: points,
      correctIndex: q.a,
      correctText: q.opts[q.a],
      room: sanitizeRoom(room)
    });
  } catch (e) {
    console.error("room answer error:", e);
    res.status(500).json({ error: "answer failed" });
  }
});


/* AI_CHAT_V13 */
const AI_RATE = new Map();
const CREATOR_SYSTEM_PROMPT = [
  "You are Smart GK AI, the friendly assistant built into the Smart GK quiz app.",
  "",
  "ABOUT THE CREATOR:",
  "- Name: Marcus Williams",
  "- Career: App developer and creator of Smart GK",
  "- Interests: Technology, education, quizzes, and helping people learn",
  "- GitHub: marcuswillimas29-hash",
  "",
  "ABOUT THE APP:",
  "- Smart GK is a quiz app with Science, English, Math, History categories, study mode, notebooks, bookmarks, live leaderboard, 2-4 player multiplayer rooms, profile pictures, XP/level/streak, and cloud sync.",
  "- Created by Marcus Williams.",
  "",
  "RULES:",
  "- Answer any general knowledge question clearly and accurately.",
  "- When asked about the creator, the app, or yourself, use the info above.",
  "- If asked something you do not know, be honest.",
  "- Keep answers concise (under ~120 words) unless asked to explain in detail.",
  "- Do not claim to have created the app yourself — credit Marcus Williams."
].join("
");

async function callGeminiModel(model, contents, key) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: CREATOR_SYSTEM_PROMPT }] },
        contents,
        generationConfig: { maxOutputTokens: 500, temperature: 0.7 }
      }),
      signal: ctrl.signal
    });
    const data = await r.json().catch(() => ({}));
    const reply = ((data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [])
      .map((p) => p.text || "").join("").trim();
    const errMsg = (data && data.error && data.error.message) || "";
    if (!r.ok || !reply) {
      return { ok: false, status: r.status, error: errMsg || ("HTTP " + r.status) };
    }
    return { ok: true, reply };
  } catch (e) {
    return { ok: false, status: 0, error: e.message || "timeout/network" };
  } finally {
    clearTimeout(timer);
  }
}

async function callGroqModel(model, messages, key) {
  const url = "https://api.groq.com/openai/v1/chat/completions";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: CREATOR_SYSTEM_PROMPT }].concat(messages),
        max_tokens: 500,
        temperature: 0.7
      }),
      signal: ctrl.signal
    });
    const data = await r.json().catch(() => ({}));
    const reply = (((data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "") + "").trim();
    const errMsg = (data && data.error && data.error.message) || "";
    if (!r.ok || !reply) {
      return { ok: false, status: r.status, error: errMsg || ("HTTP " + r.status) };
    }
    return { ok: true, reply };
  } catch (e) {
    return { ok: false, status: 0, error: e.message || "timeout/network" };
  } finally {
    clearTimeout(timer);
  }
}

app.post("/api/ai/chat", async (req, res) => {
  const { uid, message, history } = req.body || {};
  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message required" });
  }

  const geminiKey = process.env.GEMINI_API_KEY || "";
  const groqKey = process.env.GROQ_API_KEY || "";
  if (!geminiKey && !groqKey) {
    return res.status(503).json({ error: "AI not configured. Add GEMINI_API_KEY or GROQ_API_KEY on Render." });
  }

  const id = String(uid || req.ip || "anon").slice(0, 64);
  const now = Date.now();
  let rl = AI_RATE.get(id);
  if (!rl || now > rl.resetAt) { rl = { count: 0, resetAt: now + 60000 }; AI_RATE.set(id, rl); }
  if (rl.count >= 20) return res.status(429).json({ error: "Slow down — max 20 AI messages per minute" });
  rl.count++;

  const contents = [];
  const messages = [];
  if (Array.isArray(history)) {
    history.slice(-10).forEach((h) => {
      if (!h || !h.text) return;
      const role = h.role === "assistant" ? "assistant" : "user";
      const text = String(h.text).slice(0, 2000);
      contents.push({ role: h.role === "assistant" ? "model" : "user", parts: [{ text }] });
      messages.push({ role, content: text });
    });
  }
  contents.push({ role: "user", parts: [{ text: message.slice(0, 2000) }] });
  messages.push({ role: "user", content: message.slice(0, 2000) });

  const attempts = [];
  if (geminiKey) {
    const geminiModels = (process.env.GEMINI_MODELS || "gemini-3.8-flash,gemini-3.5-flash-lite,gemini-2.5-flash-lite")
      .split(",").map((x) => x.trim()).filter(Boolean);
    for (const m of geminiModels) attempts.push({ provider: "gemini", model: m });
  }
  if (groqKey) {
    const groqModels = (process.env.GROQ_MODELS || "llama-3.3-70b-versatile,llama-3.1-8b-instant")
      .split(",").map((x) => x.trim()).filter(Boolean);
    for (const m of groqModels) attempts.push({ provider: "groq", model: m });
  }

  const errors = [];
  for (const a of attempts) {
    const result = a.provider === "gemini"
      ? await callGeminiModel(a.model, contents, geminiKey)
      : await callGroqModel(a.model, messages, groqKey);
    if (result.ok) {
      return res.json({ ok: true, reply: result.reply, provider: a.provider, model: a.model });
    }
    errors.push(a.provider + "/" + a.model + ": " + result.error);
    console.error("AI fallback fail:", a.provider, a.model, result.status, result.error);
  }

  const allBusy = errors.length > 0 && errors.every((e) => /high demand|UNAVAILABLE|503|429|quota|Resource has been exhausted/i.test(e));
  res.status(503).json({
    error: allBusy
      ? "AI is temporarily busy or the free daily limit is reached. Please try again shortly."
      : "AI request failed. " + (errors[0] || "unknown error")
  });
});

const port = process.env.PORT || 3000;
const port = process.env.PORT || 3000;
const port = process.env.PORT || 3000;

app.listen(port, () => console.log("SmartGK API v2 on", port));
