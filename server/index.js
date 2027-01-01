const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const { Redis } = require("@upstash/redis");

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.text({ type: "text/plain", limit: "10mb" }));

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

let __packCache93 = null;
let __packCache93At = 0;

async function getMergedPack() {
  const now = Date.now();
  if (__packCache93 && now - __packCache93At < 120000) return __packCache93;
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
  __packCache93 = out;
  __packCache93At = now;
  return out;
}

/* PACK_CACHE_V88 */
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

/* LEADERBOARD_UNIQUE_V1 */
function lbMergeEntry(list, entry) {
  // Match by uid first; fallback to lowercased name for legacy entries without uid
  const uid = (entry.uid || "").trim();
  const lname = String(entry.name || "").trim().toLowerCase();
  let idx = -1;
  if (uid) {
    idx = list.findIndex(function (e) { return e && String(e.uid || "") === uid; });
  }
  if (idx === -1 && lname) {
    idx = list.findIndex(function (e) {
      return e && !e.uid && String(e.name || "").trim().toLowerCase() === lname;
    });
  }
  if (idx >= 0) {
    const prev = list[idx];
    const prevScore = Number(prev.score) || 0;
    const newScore = Number(entry.score) || 0;
    if (newScore >= prevScore) {
      // Keep the better/newer record but preserve best score if legacy is higher
      list[idx] = Object.assign({}, prev, entry, {
        score: Math.max(prevScore, newScore),
        total: newScore >= prevScore ? entry.total : prev.total
      });
    }
  } else {
    list.push(entry);
  }
  list.sort(function (a, b) { return (b.score || 0) - (a.score || 0) || (a.at || 0) - (b.at || 0); });
  return list;
}

app.post("/api/score", async (req, res) => {
  const { name, score, total, avatar, level, streak, uid } = req.body || {};
  if (!name || typeof score !== "number" || typeof total !== "number") {
    return res.status(400).json({ error: "name, score, total required" });
  }
  try {
    let av = String(avatar || "G");
    if (av.indexOf("data:image") === 0) av = av.slice(0, 45000); else av = av.slice(0, 16);

    let uidStr = String(uid || "").trim();
    let nameStr = String(name || "").trim().slice(0, 24);
    let lname = nameStr.toLowerCase();
    if (lname === "icee" || lname === "icee williams") {
      nameStr = "Marcus Williams";
      lname = "marcus williams";
    }

    function applyToKey(key, ex) {
      return getList(key).then(function (list) {
        let idx = -1;
        if (uidStr) idx = list.findIndex(function (e) { return e && String(e.uid || "") === uidStr; });
        if (idx === -1) idx = list.findIndex(function (e) { return e && String(e.name || "").trim().toLowerCase() === lname; });

        const now = Date.now();
        if (idx >= 0) {
          const prev = list[idx];
          // Accumulate points and questions every game
          prev.score = (Number(prev.score) || 0) + score;
          prev.total = (Number(prev.total) || 0) + total;
          prev.at = now;
          prev.avatar = av;
          prev.level = Number(level) || prev.level || 1;
          prev.streak = Math.max(Number(streak) || 0, Number(prev.streak) || 0);
          prev.name = nameStr;
          if (uidStr) prev.uid = uidStr;
        } else {
          list.push({
            name: nameStr,
            score: score,
            total: total,
            at: now,
            lastSeen: now,
            avatar: av,
            level: Number(level) || 1,
            streak: Number(streak) || 0,
            uid: uidStr
          });
        }
        list.sort(function (a, b) { return (b.score || 0) - (a.score || 0) || (b.at || 0) - (a.at || 0); });
        const out = list.slice(0, 100);
        return ex ? redis.set(key, out, { ex: ex }).then(function () { return out; }) : redis.set(key, out).then(function () { return out; });
      });
    }

    const top100 = await applyToKey(LB_ALL);
    await applyToKey("smartgk:lb:daily:" + todayKey(), 172800);

    // Update live players list with avatar and score
    try {
      const liveKey = "smartgk:live_players";
      let live = await getList(liveKey);
      const now = Date.now();
      live = live.filter(function (p) { return now - (p.lastSeen || 0) < 120000; });
      const lid = uidStr || nameStr;
      const existing = live.find(function (p) { return p.uid === lid; });
      if (existing) {
        existing.name = nameStr; existing.avatar = av; existing.score = score; existing.streak = Number(streak) || existing.streak || 0; existing.lastSeen = now;
      } else {
        live.push({ uid: lid, name: nameStr, avatar: av, score: score, streak: Number(streak) || 0, right: 0, total: total, current: total, category: "Quiz", lastSeen: now });
      }
      live.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      await redis.set(liveKey, live.slice(0, 50));
    } catch (e) {}

    res.json({ ok: true, top: top100 });
  } catch (e) {
    console.error("score error:", e);
    res.status(500).json({ error: "score failed" });
  }
});
app.get("/api/leaderboard", async (req, res) => {
  try {
    const scope = req.query.scope === "daily" ? "daily" : "all";
    const key = scope === "daily" ? `smartgk:lb:daily:${todayKey()}` : LB_ALL;
    const list = await getList(key);
    const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 100));
    res.json({ scope, totalCount: list.length, top: list.slice(0, limit) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "leaderboard failed" });
  }
});

/* OLD_ROUTES_OFF */
app.use(["/api/sync", "/api/leaderboard/merge"], (req, res) => res.status(410).json({ error: "Please update the app" }));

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

/* ADMIN_GUARD */
app.use(["/api/reports", "/api/admin"], async (req, res, next) => {
  try {
    const u = await sgkSessionUser(req);
    if (u && u === process.env.ADMIN_USER) return next();
    res.status(403).json({ error: "Admin only" });
  } catch (e) { res.status(500).json({ error: "Auth check failed" }); }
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
    notes: "Smart GK latest APK",
    featureVersion: 106,
    featureNotes: "Voice notes fixed: proper data URL parsing (with codecs), old corrupted recordings recovered on GET, Range playback 206, mic permission in APK."
  });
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
  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const uid = body.uid, name = body.name, avatar = body.avatar;
  if (!uid || !name) return res.status(400).json({ error: "uid and name required" });

  let cats = [];
  if (Array.isArray(body.categories) && body.categories.length) {
    cats = body.categories.map(function (c) { return String(c).trim(); }).filter(Boolean);
  } else if (body.category && body.category !== "Mixed") {
    cats = [String(body.category).trim()];
  } else {
    cats = ["Mixed"];
  }
  if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];

  const n = Math.min(20, Math.max(1, Number(body.count) || 5));

  try {
    let pack;
    try {
      if (typeof getMergedPackFast === "function") {
        pack = await getMergedPack();
      } else if (typeof getMergedPack === "function") {
        pack = await getMergedPack();
      } else {
        throw new Error("No getMergedPack function defined on server");
      }
    } catch (packErr) {
      console.error("ROOM CREATE PACK ERROR:", packErr);
      throw new Error("Could not load question bank: " + (packErr.message || packErr));
    }

    const wanted = cats[0] === "Mixed" ? Object.keys(pack) : cats;
    let pool = [];
    for (const c of wanted) {
      if (pack[c]) pack[c].forEach(function (item) { pool.push([item[0], item[1], item[2], item[3], item[4], c]); });
    }
    if (!pool.length) throw new Error("No questions in selected categories: " + cats.join(","));

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }

    const questions = pool.slice(0, n).map(function (q) {
      const correct = q[1];
      const opts = [correct, q[2], q[3], q[4]];
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
      }
      return { q: q[0], opts: opts, a: opts.indexOf(correct), cat: q[5] || cats[0] || "Quiz" };
    });

    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let k = 0; k < 4; k++) code += chars[Math.floor(Math.random() * chars.length)];

    let av = String(avatar || "G");
    if (av.indexOf("data:image") === 0) av = av.slice(0, 45000); else av = av.slice(0, 16);

    const room = {
      code: code,
      hostUid: uid,
      hostName: name,
      hostAvatar: av,
      status: "waiting",
      category: cats[0] === "Mixed" ? "Mixed" : cats.join(", "),
      categories: cats,
      totalQuestions: n,
      currentIndex: 0,
      questions: questions,
      players: {
        [uid]: { uid: uid, name: name, avatar: av, score: 0, answered: false, lastCorrect: null }
      },
      questionStartedAt: null,
      questionTimeLimit: 20,
      lastAdvanceAt: 0,
      createdAt: Date.now()
    };

    await redis.set("smartgk:room:" + code, room, { ex: 7200 });

    let outRoom = room;
    try {
      if (typeof sanitizeRoom === "function") outRoom = sanitizeRoom(room);
    } catch (sanErr) {
      console.error("sanitizeRoom error (continuing with raw room):", sanErr);
    }

    res.json({ ok: true, code: code, room: outRoom });
  } catch (e) {
    console.error("ROOM CREATE ERROR FULL:", e);
    res.status(500).json({
      error: "create room failed",
      details: e.message || String(e),
      stack: e.stack || ""
    });
  }
});app.post("/api/room/join", async (req, res) => {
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

/* AI_TUTOR_VOICE_V25 */
const AI_RATE = new Map();
const CREATOR_BASE_PROMPT = `You are Smart GK AI, an intelligent, accurate, and friendly AI tutor built into the Smart GK quiz app.

ABOUT THE CREATOR (Marcus Williams):
- Full name: Marcus Williams
- School: DRIMS School System (Senior student)
- Started his technology journey in Grade 6 at DRIMS School System
- Nationality: Liberian citizen
- Career goal: Wants to become a Cybersecurity Specialist
- Passions: Loves technology and loves being around technology
- Hobbies: Practicing ethical hacking and drawing
- Best friend: Malee Kollie
- Interests: Technology, cybersecurity, ethical hacking, drawing, education, quizzes, and helping people learn
- GitHub: marcuswillimas29-hash

ABOUT SMART GK:
- App name: Smart GK
- Created / released on: December 20, 2026
- Creator: Marcus Williams
- Play Store: No, it is not on Google Play Store yet. It is shared directly by sending the APK link or scanning the QR code inside the app, and also available as an installable PWA web app.
- Download link: https://github.com/marcuswillimas29-hash/smartgk/releases/latest/download/smartgk.apk
- Features: Science, English, Math, History quizzes, study mode, notebooks, bookmarks, live leaderboard, multiplayer rooms, Team Mode (2-4 teams with private team chat and voice notes), Play with Robot (Level 1-100), profile pictures, XP/level/streak, cloud sync, accounts, and AI chat with image upload.

RULES:
- Be accurate, smart, and helpful like a top-tier AI assistant.
- When asked about Marcus Williams' school, say DRIMS School System and that he is a Senior student there.
- When asked when he started technology, say he started his technology journey in Grade 6 at DRIMS School System.
- When asked about his nationality, say he is a Liberian citizen.
- When asked about his career goal, say he wants to become a Cybersecurity Specialist.
- When asked about his hobbies, say he practices ethical hacking and loves drawing.
- When asked about his best friend, say his best friend is Malee Kollie.
- When asked when Smart GK was created, say December 20, 2026.
- When asked if it is on Play Store, say No, it is not on Play Store yet; it is shared via link and QR code.
- Answer in a natural, conversational way like a friendly human tutor.
- Do NOT use tables or charts. Never write Markdown tables (do not use | ... | rows).
- Use clean short paragraphs. Use bullet points only when listing steps or multiple items, and keep them short.
- Make answers easy to read on a phone screen. Avoid heavy formatting.
- For Math and Science, give clear step-by-step reasoning when asked or when deep mode is active.
- If an image is provided, read it carefully and answer the user's question about it.
- If you are unsure or do not know something, say so honestly.
- Never claim you created the app - always credit Marcus Williams.`;

function getSystemPrompt(deep) {
  const now = new Date();
  let dateStr = "", timeStr = "";
  try {
    dateStr = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
    timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  } catch (e) {
    dateStr = now.toUTCString();
  }
  let prompt = CREATOR_BASE_PROMPT +
    "\n\nCURRENT DATE AND TIME:\n- Today is " + dateStr + " (" + timeStr + " UTC).\n- Always use this as the real current date when asked.\n- You may use web search (when available) for recent news, sports, prices, weather, or current events.\n- If you are not sure about very recent events, say so honestly and give your best available knowledge.";

  if (deep) {
    prompt += "\n\nDEEP STEP-BY-STEP MODE:\n" +
      "- Give a clear, structured, step-by-step explanation.\n" +
      "- Show formulas, calculations, and reasoning for every step.\n" +
      "- For Math and Science, solve each step explicitly.\n" +
      "- Use simple, easy-to-follow language.\n" +
      "- End with a short summary or final answer.\n" +
      "- For study plans, break down by days/topics with actionable tasks.";
  }
  return prompt;
}

function parseImageData(image) {
  if (!image || typeof image !== "string") return null;
  const m = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!m) return null;
  const b64 = m[2].replace(/\s+/g, "");
  if (b64.length < 50 || b64.length > 6000000) return null;
  return { mime: m[1], b64: b64 };
}

async function geminiRequest(model, contents, key, timeoutMs, useSearch, wantsDeep) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort("timeout"), timeoutMs);
  try {
    const payload = {
      systemInstruction: { parts: [{ text: getSystemPrompt(wantsDeep) }] },
      contents: contents,
      generationConfig: {
        maxOutputTokens: wantsDeep ? 1000 : 500,
        temperature: 0.65
      }
    };
    if (useSearch) payload.tools = [{ google_search: {} }];
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    const data = await r.json().catch(() => ({}));
    const reply = ((data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [])
      .map((p) => p.text || "").join("").trim();
    const errMsg = (data && data.error && data.error.message) || "";
    if (!r.ok || !reply) {
      return { ok: false, status: r.status, error: errMsg || ("HTTP " + r.status) };
    }
    return { ok: true, reply: reply };
  } catch (e) {
    return { ok: false, status: 0, error: e.name === "AbortError" ? "timeout" : (e.message || "network error") };
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiModel(model, contents, key, timeoutMs, wantsDeep) {
  let res = await geminiRequest(model, contents, key, timeoutMs || 12000, true, wantsDeep);
  if (!res.ok && (res.status === 400 || /unknown name|invalid json|not supported|tool/i.test(res.error || ""))) {
    res = await geminiRequest(model, contents, key, Math.min(timeoutMs || 12000, 10000), false, wantsDeep);
  }
  return res;
}

async function callGroqModel(model, messages, key, timeoutMs, wantsDeep) {
  const url = "https://api.groq.com/openai/v1/chat/completions";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort("timeout"), timeoutMs || 12000);
  try {
    const sys = getSystemPrompt(wantsDeep);
    const allMsgs = [{ role: "system", content: sys }].concat(messages);
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key
      },
      body: JSON.stringify({
        model: model,
        messages: allMsgs,
        max_tokens: wantsDeep ? 1000 : 500,
        temperature: 0.65
      }),
      signal: ctrl.signal
    });
    const data = await r.json().catch(() => ({}));
    const reply = (((data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "") + "").trim();
    const errMsg = (data && data.error && data.error.message) || "";
    if (!r.ok || !reply) {
      return { ok: false, status: r.status, error: errMsg || ("HTTP " + r.status) };
    }
    return { ok: true, reply: reply };
  } catch (e) {
    return { ok: false, status: 0, error: e.name === "AbortError" ? "timeout" : (e.message || "network error") };
  } finally {
    clearTimeout(timer);
  }
}

app.post("/api/ai/chat", async (req, res) => {
  const { uid, message, history, image, deep } = req.body || {};
  const hasImage = Boolean(image);
  const textMsg = (typeof message === "string" ? message : "").trim();
  if (!textMsg && !hasImage) {
    return res.status(400).json({ error: "message or image required" });
  }

  const wantsDeep = Boolean(deep) || /step.?by.?step|walkthrough|how (do|to|does)|solve.*step|explain.*detail|teach me|why is|why does|study plan|coach/i.test(textMsg);

  const geminiKey = process.env.GEMINI_API_KEY || "";
  const groqKey = process.env.GROQ_API_KEY || "";
  if (!geminiKey && !groqKey) {
    return res.status(503).json({ error: "AI not configured. Add GEMINI_API_KEY or GROQ_API_KEY on Render." });
  }

  const id = String(uid || req.ip || "anon").slice(0, 64);
  const now = Date.now();
  let rl = AI_RATE.get(id);
  if (!rl || now > rl.resetAt) { rl = { count: 0, resetAt: now + 60000 }; AI_RATE.set(id, rl); }
  if (rl.count >= 20) return res.status(429).json({ error: "Slow down - max 20 AI messages per minute." });
  rl.count++;

  const parsedImg = parseImageData(image);
  const promptText = textMsg || "Describe this image and answer any question shown in it.";
  const userText = promptText.slice(0, 1800);

  const contents = [];
  const messages = [];
  if (Array.isArray(history)) {
    history.slice(-6).forEach((h) => {
      if (!h || !h.text) return;
      const role = h.role === "assistant" ? "assistant" : "user";
      const txt = String(h.text).slice(0, 1200);
      contents.push({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: txt }] });
      messages.push({ role: role, content: txt });
    });
  }

  if (parsedImg) {
    contents.push({
      role: "user",
      parts: [
        { text: userText },
        { inline_data: { mime_type: parsedImg.mime, data: parsedImg.b64 } }
      ]
    });
    messages.push({
      role: "user",
      content: [
        { type: "text", text: userText },
        { type: "image_url", image_url: { url: "data:" + parsedImg.mime + ";base64," + parsedImg.b64 } }
      ]
    });
  } else {
    contents.push({ role: "user", parts: [{ text: userText }] });
    messages.push({ role: "user", content: userText });
  }

  const baseTimeout = wantsDeep ? 18000 : 12000;
  const candidates = [];
  if (parsedImg) {
    if (geminiKey) {
      const gModels = (process.env.GEMINI_VISION_MODELS || "gemini-3.5-flash-lite,gemini-2.5-flash-lite,gemini-3.8-flash")
        .split(",").map((x) => x.trim()).filter(Boolean);
      gModels.forEach((m) => candidates.push({ provider: "gemini", model: m, timeout: baseTimeout + 2000 }));
    }
    if (groqKey) {
      candidates.push({ provider: "groq", model: process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b", timeout: baseTimeout + 2000 });
    }
  } else {
    if (groqKey) {
      const gq = (process.env.GROQ_MODELS || "openai/gpt-oss-20b,openai/gpt-120b-placeholder,openai/gpt-oss-120b,qwen/qwen3.8-27b")
        .split(",").map((x) => x.trim()).filter(Boolean)
        .filter((x) => x !== "openai/gpt-120b-placeholder");
      gq.forEach((m) => candidates.push({ provider: "groq", model: m, timeout: wantsDeep ? 14000 : 10000 }));
    }
    if (geminiKey) {
      const gm = (process.env.GEMINI_MODELS || "gemini-3.5-flash-lite,gemini-2.5-flash-lite,gemini-3.8-flash")
        .split(",").map((x) => x.trim()).filter(Boolean);
      gm.forEach((m) => candidates.push({ provider: "gemini", model: m, timeout: baseTimeout }));
    }
  }

  if (!candidates.length) {
    return res.status(503).json({ error: "No AI model configured." });
  }

  const runCandidate = (c) => (c.provider === "gemini"
    ? callGeminiModel(c.model, contents, geminiKey, c.timeout, wantsDeep)
    : callGroqModel(c.model, messages, groqKey, c.timeout, wantsDeep));

  const errors = [];
  try {
    const winner = await Promise.any(candidates.map(async (c) => {
      const r = await runCandidate(c);
      if (r.ok) return { ok: true, reply: r.reply, provider: c.provider, model: c.model, deep: wantsDeep };
      errors.push(c.provider + "/" + c.model + ": " + r.error);
      throw new Error(r.error || "failed");
    }));
    return res.json(winner);
  } catch (e) {
    if (!parsedImg && geminiKey) {
      const last = await callGeminiModel("gemini-3.8-flash", contents, geminiKey, baseTimeout, wantsDeep);
      if (last.ok) return res.json({ ok: true, reply: last.reply, provider: "gemini", model: "gemini-3.8-flash", deep: wantsDeep });
      errors.push("gemini/gemini-3.8-flash: " + last.error);
    }
  }

  const allTimeout = errors.length > 0 && errors.every((x) => /timeout|aborted|abort/i.test(x));
  const allBusy = errors.length > 0 && errors.every((x) => /high demand|UNAVAILABLE|503|429|quota|exhausted/i.test(x));
  let friendly = "AI request failed. Please try again.";
  if (allTimeout) friendly = "AI took too long to respond. Please try again.";
  else if (allBusy) friendly = "AI is temporarily busy or the free daily limit is reached. Please try again shortly.";
  else if (errors[0]) friendly = "AI request failed (" + errors[0] + ")";
  return res.status(504).json({ error: friendly });
});


/* AUTH_V1 */
const crypto = require("crypto");

function sgkHashPw(password, salt) {
  return crypto.scryptSync(String(password), String(salt), 32).toString("hex");
}
function sgkNewToken() {
  return crypto.randomBytes(24).toString("hex");
}
function sgkGenSyncCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "SGK-";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
function sgkAuthToken(req) {
  const raw = (req.headers && req.headers.authorization) || "";
  return raw.replace(/^Bearer\s+/i, "").trim();
}
async function sgkSessionUser(req) {
  const token = sgkAuthToken(req);
  if (!token) return null;
  try {
    const u = await redis.get("smartgk:sess:" + token);
    return u ? String(u) : null;
  } catch (e) { req.sgkDbDown = true; return null; }
}

app.post("/api/auth/register", async (req, res) => {
  const { username, password, name } = req.body || {};
  const u = String(username || "").trim().toLowerCase();
  const p = String(password || "");
  if (!/^[a-z0-9_.]{3,20}$/.test(u)) return res.status(400).json({ error: "Username must be 3-20 letters, numbers, dot or underscore" });
  if (p.length < 4) return res.status(400).json({ error: "Password must be at least 4 characters" });
  try {
    const key = "smartgk:acct:" + u;
    const existing = await redis.get(key);
    if (existing) return res.status(409).json({ error: "Username already taken" });
    const salt = crypto.randomBytes(12).toString("hex");
    const syncId = sgkGenSyncCode();
    const acct = {
      username: u,
      name: String(name || u).slice(0, 24),
      salt: salt,
      hash: sgkHashPw(p, salt),
      syncId: syncId,
      createdAt: Date.now()
    };
    await redis.set(key, acct);
    const token = sgkNewToken();
    await redis.set("smartgk:sess:" + token, u, { ex: 60 * 60 * 24 * 90 });
    res.json({ ok: true, token: token, username: u, name: acct.name, syncId: syncId });
  } catch (e) {
    console.error("auth register error:", e);
    res.status(500).json({ error: "Register failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body || {};
  const u = String(username || "").trim().toLowerCase();
  const p = String(password || "");
  try {
    const acct = await redis.get("smartgk:acct:" + u);
    if (!acct) return res.status(404).json({ error: "Account not found" });
    if (sgkHashPw(p, acct.salt) !== acct.hash) return res.status(401).json({ error: "Wrong password" });
    const token = sgkNewToken();
    await redis.set("smartgk:sess:" + token, u, { ex: 60 * 60 * 24 * 90 });
    res.json({ ok: true, token: token, username: acct.username, name: acct.name, syncId: acct.syncId });
  } catch (e) {
    console.error("auth login error:", e);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/api/auth/me", async (req, res) => {
  const u = await sgkSessionUser(req);
  if (!u) return res.status(req.sgkDbDown ? 503 : 401).json({ error: "Not logged in" });
  try {
    const acct = await redis.get("smartgk:acct:" + u);
    if (!acct) return res.status(401).json({ error: "Account not found" });
    res.json({ ok: true, username: acct.username, name: acct.name, syncId: acct.syncId });
  } catch (e) {
    res.status(500).json({ error: "Session check failed" });
  }
});

app.get("/api/auth/load", async (req, res) => {
  const u = await sgkSessionUser(req);
  if (!u) return res.status(401).json({ error: "Not logged in" });
  try {
    const acct = await redis.get("smartgk:acct:" + u);
    if (!acct) return res.status(401).json({ error: "Account not found" });
    const saved = await redis.get("smartgk:sync:" + acct.syncId);
    res.json({ ok: true, data: saved ? (saved.data || saved) : null });
  } catch (e) {
    res.status(500).json({ error: "Load failed" });
  }
});

app.post("/api/auth/claim-guest", async (req, res) => {
  const u = await sgkSessionUser(req);
  if (!u) return res.status(401).json({ error: "Not logged in" });
  try {
    const acct = await redis.get("smartgk:acct:" + u);
    if (!acct) return res.status(401).json({ error: "Account not found" });
    let old = String((req.body || {}).oldUid || "").trim();
    if (old === acct.syncId) old = "";
    if (old) {
      for (const k of await redis.keys("smartgk:acct:*")) {
        const a = await redis.get(k);
        if (a && a.syncId === old) { old = ""; break; }
      }
    }
    const day = "smartgk:lb:daily:" + new Date().toISOString().slice(0, 10);
    for (const key of [LB_ALL, day, "smartgk:live_players"]) {
      let list = await getList(key);
      let mine = list.find(e => e && e.uid === acct.syncId);
      const guest = old && list.find(e => e && e.uid === old);
      if (guest) {
        list = list.filter(e => e !== guest);
        if (!mine) list.push(Object.assign({}, guest, { uid: acct.syncId, name: acct.name }));
        else if (guest.score > mine.score) { mine.score = guest.score; mine.total = guest.total; }
      } else if (!mine && key === LB_ALL) {
        list.push({ uid: acct.syncId, name: acct.name, avatar: "G", score: 0, total: 0, level: 1, at: Date.now() });
      } else continue;
      await redis.set(key, list, { keepTtl: true });
    }
    res.json({ ok: true });
  } catch (e) {
    console.error("claim guest error:", e);
    res.status(500).json({ error: "Claim failed" });
  }
});

app.post("/api/auth/save", async (req, res) => {
  const u = await sgkSessionUser(req);
  if (!u) return res.status(401).json({ error: "Not logged in" });
  try {
    const acct = await redis.get("smartgk:acct:" + u);
    if (!acct) return res.status(401).json({ error: "Account not found" });
    const data = (req.body && req.body.data) || null;
    if (!data || typeof data !== "object") return res.status(400).json({ error: "data required" });
    await redis.set("smartgk:sync:" + acct.syncId, { data: data, updatedAt: Date.now() });
    res.json({ ok: true });
  } catch (e) {
    console.error("auth save error:", e);
    res.status(500).json({ error: "Save failed" });
  }
});

app.post("/api/auth/logout", async (req, res) => {
  const token = sgkAuthToken(req);
  if (token) { try { await redis.del("smartgk:sess:" + token); } catch (e) {} }
  res.json({ ok: true });
});

/* TEAM_MODE_V1 */
const TEAM_PREFIX = "smartgk:teamroom:";
const TEAMCODE_PREFIX = "smartgk:teamcode:";

function teamGenCode(len) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < (len || 4); i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}

function teamSanitize(room, viewerUid) {
  const out = {
    code: room.code,
    hostUid: room.hostUid,
    hostName: room.hostName,
    status: room.status,
    category: room.category,
    totalQuestions: room.totalQuestions,
    currentIndex: room.currentIndex,
    questionTimeLimit: room.questionTimeLimit,
    questionStartedAt: room.questionStartedAt,
    teamCount: room.teamCount,
    playersPerTeam: room.playersPerTeam,
    teams: {}
  };

  let viewerTeam = null;
  const vu = String(viewerUid || "").trim();
  for (const letter of Object.keys(room.teams || {})) {
    const t = room.teams[letter];
    if (!t || !t.members) continue;
    if (vu && Object.prototype.hasOwnProperty.call(t.members, vu)) { viewerTeam = letter; break; }
    if (vu && t.headUid && String(t.headUid) === vu) { viewerTeam = letter; break; }
  }
  if (!viewerTeam && vu && room.hostUid && String(room.hostUid) === vu) {
    const firstWithHead = Object.keys(room.teams || {}).find(function (k) { return room.teams[k] && room.teams[k].headUid && String(room.teams[k].headUid) === vu; });
    viewerTeam = firstWithHead || "A";
  }
  out.viewerTeam = viewerTeam;
  out.myTeam = viewerTeam;

  for (const letter of Object.keys(room.teams || {})) {
    const t = room.teams[letter];
    out.teams[letter] = {
      headUid: t.headUid,
      headName: t.headName,
      score: t.score || 0,
      answered: t.answer !== null && t.answer !== undefined,
      answerText: (t.answer !== null && t.answer !== undefined) ? t.answerText : null,
      correct: t.correct,
      members: Object.values(t.members || {}).map(function (mb) {
        return { uid: mb.uid, name: mb.name, avatar: mb.avatar };
      })
    };
    if (letter === viewerTeam || (vu && room.hostUid === vu)) {
      out.teams[letter].code = t.code;
    }
  }

  if (room.status === "playing" && room.questions && room.questions[room.currentIndex]) {
    const q = room.questions[room.currentIndex];
    out.currentQuestion = { q: q.q, opts: q.opts, cat: q.cat };
  }
  if (room.status === "finished") out.finishedAt = room.finishedAt;
  if (viewerTeam) {
    out.viewerTeam = viewerTeam;
    out.chat = (room.chat && room.chat[viewerTeam]) || [];
  }
  return out;
}

app.post("/api/team/create", async (req, res) => {
  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const uid = body.uid, name = body.name, avatar = body.avatar;
  if (!uid || !name) return res.status(400).json({ error: "uid and name required" });

  const tc = Math.min(4, Math.max(2, Number(body.teamCount) || 2));
  const ppt = Math.min(4, Math.max(1, Number(body.playersPerTeam) || 2));
  const n = Math.min(20, Math.max(1, Number(body.count) || 5));

  let cats = [];
  if (Array.isArray(body.categories) && body.categories.length) {
    cats = body.categories.map(function (c) { return String(c).trim(); }).filter(Boolean);
  } else if (body.category && body.category !== "Mixed") {
    cats = [String(body.category).trim()];
  } else {
    cats = ["Mixed"];
  }
  if (cats.indexOf("Mixed") >= 0) cats = ["Mixed"];

  try {
    const pack = await getMergedPack();
    const wanted = cats[0] === "Mixed" ? Object.keys(pack) : cats;
    let pool = [];
    for (const c of wanted) {
      if (pack[c]) pack[c].forEach(function (it) { pool.push([it[0], it[1], it[2], it[3], it[4], c]); });
    }
    if (!pool.length) return res.status(400).json({ error: "No questions in selected categories" });

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    const questions = pool.slice(0, n).map(function (q) {
      const correct = q[1];
      const opts = [correct, q[2], q[3], q[4]];
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
      }
      return { q: q[0], opts: opts, a: opts.indexOf(correct), cat: q[5] || cats[0] || "Quiz" };
    });

    let matchCode = null;
    for (let i = 0; i < 12; i++) {
      const c = teamGenCode(4);
      const exists = await redis.get(TEAM_PREFIX + c);
      if (!exists) { matchCode = c; break; }
    }
    if (!matchCode) return res.status(500).json({ error: "Could not generate code" });

    let av = String(avatar || "G");
    if (av.indexOf("data:image") === 0) av = av.slice(0, 45000); else av = av.slice(0, 16);

    const letters = ["A", "B", "C", "D"].slice(0, tc);
    const teams = {}, chat = {};
    for (const letter of letters) {
      const tcode = letter + "-" + teamGenCode(4);
      teams[letter] = {
        code: tcode,
        headUid: letter === "A" ? uid : null,
        headName: letter === "A" ? name : null,
        score: 0,
        members: letter === "A" ? { [uid]: { uid: uid, name: name, avatar: av, joinedAt: Date.now() } } : {},
        answer: null,
        answerText: null,
        answeredAt: null,
        correct: null
      };
      chat[letter] = [];
      await redis.set(TEAMCODE_PREFIX + tcode, { roomCode: matchCode, team: letter }, { ex: 7200 });
    }

    const room = {
      code: matchCode,
      hostUid: uid,
      hostName: name,
      status: "waiting",
      category: cats[0] === "Mixed" ? "Mixed" : cats.join(", "),
      categories: cats,
      totalQuestions: n,
      currentIndex: 0,
      questions: questions,
      teams: teams,
      chat: chat,
      teamCount: tc,
      playersPerTeam: ppt,
      questionStartedAt: null,
      questionTimeLimit: 25,
      lastAdvanceAt: 0,
      createdAt: Date.now()
    };

    await redis.set(TEAM_PREFIX + matchCode, room, { ex: 7200 });
    res.json({ ok: true, matchCode: matchCode, room: teamSanitize(room, uid) });
  } catch (e) {
    console.error("team create error:", e);
    res.status(500).json({ error: "create failed" });
  }
});
app.post("/api/team/join-head", async (req, res) => {
  const body = req.body || {};
  if (!body.matchCode || !body.uid || !body.name) return res.status(400).json({ error: "matchCode, uid, name required" });
  try {
    const key = TEAM_PREFIX + String(body.matchCode).toUpperCase();
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    if (room.status !== "waiting") return res.status(400).json({ error: "Game already started" });
    let assigned = null;
    for (const letter of Object.keys(room.teams).sort()) {
      const t = room.teams[letter];
      if (!t.headUid && Object.keys(t.members).length < room.playersPerTeam) { assigned = letter; break; }
    }
    if (!assigned) return res.status(400).json({ error: "No open team slots" });
    room.teams[assigned].headUid = body.uid;
    room.teams[assigned].headName = body.name;
    room.teams[assigned].members[body.uid] = { uid: body.uid, name: body.name, avatar: body.avatar || "G", joinedAt: Date.now() };
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, team: assigned, teamCode: room.teams[assigned].code, room: teamSanitize(room, body.uid) });
  } catch (e) {
    console.error("team join-head error:", e);
    res.status(500).json({ error: "join failed" });
  }
});

app.post("/api/team/join-member", async (req, res) => {
  const body = req.body || {};
  if (!body.teamCode || !body.uid || !body.name) return res.status(400).json({ error: "teamCode, uid, name required" });
  try {
    const tc = await redis.get(TEAMCODE_PREFIX + String(body.teamCode).toUpperCase());
    if (!tc) return res.status(404).json({ error: "Team code not found" });
    const key = TEAM_PREFIX + tc.roomCode;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    if (room.status !== "waiting") return res.status(400).json({ error: "Game already started" });
    const team = room.teams[tc.team];
    if (!team) return res.status(404).json({ error: "Team not found" });
    if (Object.keys(team.members).length >= room.playersPerTeam && !team.members[body.uid]) {
      return res.status(400).json({ error: "Team is full" });
    }
    team.members[body.uid] = { uid: body.uid, name: body.name, avatar: body.avatar || "G", joinedAt: Date.now() };
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, team: tc.team, room: teamSanitize(room, body.uid) });
  } catch (e) {
    console.error("team join-member error:", e);
    res.status(500).json({ error: "join failed" });
  }
});

app.get("/api/team/:code", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const uid = String(req.query.uid || "");
  try {
    const key = TEAM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });

    let changed = false;
    if (room.status === "playing" && Date.now() - (room.lastAdvanceAt || 0) > 800) {
      const teamVals = Object.values(room.teams);
      const allAnswered = teamVals.length > 0 && teamVals.every(function (t) { return t.answer !== null; });
      const elapsed = Date.now() - (room.questionStartedAt || 0);
      const timeUp = elapsed > room.questionTimeLimit * 1000;
      if (allAnswered || timeUp) {
        const q = room.questions[room.currentIndex];
        teamVals.forEach(function (t) {
          if (t.answer === q.a && t.correct === null) {
            const answeredAt = t.answeredAt || Date.now();
            const dt = Math.max(0, answeredAt - (room.questionStartedAt || Date.now()));
            const bonus = Math.max(0, Math.floor((room.questionTimeLimit * 1000 - dt) / 1000 / 2));
            t.score = (t.score || 0) + 10 + Math.min(bonus, 5);
            t.correct = true;
          } else if (t.correct === null) {
            t.correct = false;
          }
        });
        room.currentIndex += 1;
        room.lastAdvanceAt = Date.now();
        if (room.currentIndex >= room.questions.length) {
          room.status = "finished";
          room.finishedAt = Date.now();
        } else {
          room.questionStartedAt = Date.now();
          teamVals.forEach(function (t) {
            t.answer = null; t.answerText = null; t.answeredAt = null; t.correct = null;
          });
        }
        changed = true;
      }
    }

    if (changed) await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: teamSanitize(room, uid) });
  } catch (e) {
    console.error("team get error:", e);
    res.status(500).json({ error: "get failed" });
  }
});

app.post("/api/team/:code/start", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const uid = (req.body || {}).uid;
  try {
    const key = TEAM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    if (room.hostUid !== uid) return res.status(403).json({ error: "Only host can start" });
    const active = Object.values(room.teams).filter(function (t) { return Object.keys(t.members).length > 0; });
    if (active.length < 2) return res.status(400).json({ error: "Need at least 2 teams with players" });
    room.status = "playing";
    room.currentIndex = 0;
    room.questionStartedAt = Date.now();
    room.lastAdvanceAt = Date.now();
    Object.values(room.teams).forEach(function (t) {
      t.answer = null; t.answerText = null; t.answeredAt = null; t.correct = null;
    });
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: teamSanitize(room, uid) });
  } catch (e) {
    console.error("team start error:", e);
    res.status(500).json({ error: "start failed" });
  }
});

app.post("/api/team/:code/answer", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body || {};
  if (!body.uid || !body.teamLetter || typeof body.questionIndex !== "number" || typeof body.answer !== "number") {
    return res.status(400).json({ error: "uid, teamLetter, questionIndex, answer required" });
  }
  try {
    const key = TEAM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    if (room.status !== "playing") return res.status(400).json({ error: "Not playing" });
    if (body.questionIndex !== room.currentIndex) return res.status(400).json({ error: "Wrong question" });
    const team = room.teams[body.teamLetter];
    if (!team) return res.status(404).json({ error: "Team not found" });
    if (!team.members[body.uid]) return res.status(403).json({ error: "Not in team" });
    if (team.answer !== null) return res.status(400).json({ error: "Team already answered" });
    const q = room.questions[room.currentIndex];
    team.answer = body.answer;
    team.answerText = q.opts[body.answer];
    team.answeredAt = Date.now();
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: teamSanitize(room, body.uid) });
  } catch (e) {
    console.error("team answer error:", e);
    res.status(500).json({ error: "answer failed" });
  }
});

app.post("/api/team/:code/chat", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body || {};
  if (!body.uid || !body.teamLetter || !body.text) return res.status(400).json({ error: "uid, teamLetter, text required" });
  try {
    const key = TEAM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    const team = room.teams[body.teamLetter];
    if (!team || !team.members[body.uid]) return res.status(403).json({ error: "Not in team" });
    room.chat = room.chat || {};
    room.chat[body.teamLetter] = room.chat[body.teamLetter] || [];
    room.chat[body.teamLetter].push({ uid: body.uid, name: body.name || "?", text: String(body.text).slice(0, 200), at: Date.now() });
    room.chat[body.teamLetter] = room.chat[body.teamLetter].slice(-50);
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true });
  } catch (e) {
    console.error("team chat error:", e);
    res.status(500).json({ error: "chat failed" });
  }
});

app.post("/api/team/:code/voice/signal", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body || {};
  if (!body.from || !body.to || !body.teamLetter || !body.data) return res.status(400).json({ error: "from, to, teamLetter, data required" });
  try {
    const signalKey = "smartgk:voice:" + code + ":" + body.teamLetter + ":" + body.to;
    let list = await redis.get(signalKey);
    if (!Array.isArray(list)) list = [];
    list.push({ from: body.from, data: body.data, at: Date.now() });
    await redis.set(signalKey, list.slice(-30), { ex: 90 });
    res.json({ ok: true });
  } catch (e) {
    console.error("voice signal error:", e);
    res.status(500).json({ error: "signal failed" });
  }
});

app.get("/api/team/:code/voice/signals", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const uid = String(req.query.uid || "");
  const teamLetter = String(req.query.teamLetter || "");
  if (!uid || !teamLetter) return res.status(400).json({ error: "uid, teamLetter required" });
  try {
    const signalKey = "smartgk:voice:" + code + ":" + teamLetter + ":" + uid;
    const list = await redis.get(signalKey);
    if (Array.isArray(list) && list.length > 0) {
      await redis.del(signalKey);
      res.json({ ok: true, signals: list });
    } else {
      res.json({ ok: true, signals: [] });
    }
  } catch (e) {
    console.error("voice poll error:", e);
    res.status(500).json({ error: "poll failed" });
  }
});

/* TEAM_VOICE_NOTES_V1 */
const TEAMVOICE_PREFIX = "smartgk:teamvoice:";

app.post("/api/team/:code/voice", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body || {};
  if (!body.uid || !body.teamLetter || !body.audioBase64) {
    return res.status(400).json({ error: "uid, teamLetter, audioBase64 required" });
  }
  let mime = String(body.mime || "audio/webm").split(";")[0].slice(0, 60);
  let b64 = String(body.audioBase64 || "");
  const dm = b64.match(/^data:(audio\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dm) { mime = String(dm[1]).split(";")[0]; b64 = dm[2]; }
  b64 = b64.replace(/\s+/g, "");
  if (b64.length < 100 || b64.length > 450000) {
    return res.status(400).json({ error: "Voice note must be short (max ~15 seconds)" });
  }
  try {
    const key = TEAM_PREFIX + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    const team = room.teams && room.teams[body.teamLetter];
    if (!team || !team.members || !team.members[body.uid]) {
      return res.status(403).json({ error: "Not in that team" });
    }
    const voiceId = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await redis.set(TEAMVOICE_PREFIX + code + ":" + voiceId, { mime: mime, b64: b64, uid: body.uid, team: body.teamLetter, at: Date.now() }, { ex: 7200 });
    room.chat = room.chat || {};
    room.chat[body.teamLetter] = room.chat[body.teamLetter] || [];
    room.chat[body.teamLetter].push({
      type: "voice",
      voiceId: voiceId,
      uid: body.uid,
      name: String(body.name || (team.members[body.uid] && team.members[body.uid].name) || "Player").slice(0, 24),
      duration: Math.round(Number(body.duration) || 0),
      at: Date.now()
    });
    room.chat[body.teamLetter] = room.chat[body.teamLetter].slice(-40);
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, voiceId: voiceId });
  } catch (e) {
    console.error("team voice upload error:", e);
    res.status(500).json({ error: "voice upload failed" });
  }
});

app.get("/api/team/:code/voice/:id", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const id = String(req.params.id);
  try {
    const rec = await redis.get(TEAMVOICE_PREFIX + code + ":" + id);
    if (!rec || !rec.b64) return res.status(404).json({ error: "Voice note not found" });
    const buf = Buffer.from(rec.b64, "base64");
    res.set("Content-Type", rec.mime || "audio/webm");
    res.set("Cache-Control", "private, max-age=3600");
    res.send(buf);
  } catch (e) {
    console.error("team voice get error:", e);
    res.status(500).json({ error: "voice load failed" });
  }
});

/* DRAW_TIEBREAK_V1 */
function pickTieBreakQuestion(pack, category, existingQuestions) {
  const cats = (!category || category === "Mixed") ? Object.keys(pack) : [category];
  let pool = [];
  for (const c of cats) {
    if (pack[c]) pack[c].forEach(function (it) {
      if (Array.isArray(it) && it.length === 5) pool.push([it[0], it[1], it[2], it[3], it[4], c]);
    });
  }
  if (!pool.length) {
    for (const c of Object.keys(pack)) {
      if (pack[c]) pack[c].forEach(function (it) {
        if (Array.isArray(it) && it.length === 5) pool.push([it[0], it[1], it[2], it[3], it[4], c]);
      });
    }
  }
  if (!pool.length) return null;
  const existingSet = new Set((existingQuestions || []).map(function (q) { return q.q; }));
  let fresh = pool.filter(function (q) { return !existingSet.has(q[0]); });
  if (!fresh.length) fresh = pool;
  const q = fresh[Math.floor(Math.random() * fresh.length)];
  const correct = q[1];
  const opts = [correct, q[2], q[3], q[4]];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
  }
  return { q: q[0], opts: opts, a: opts.indexOf(correct), cat: q[5] || category || "Quiz" };
}

app.post("/api/room/:code/tiebreak", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const uid = (req.body || {}).uid;
  try {
    const key = "smartgk:room:" + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.hostUid !== uid) return res.status(403).json({ error: "Only host can start tie-breaker" });
    const pack = await getMergedPack();
    const q = pickTieBreakQuestion(pack, room.category, room.questions);
    if (!q) return res.status(400).json({ error: "No question available" });
    room.questions.push(q);
    room.status = "playing";
    room.currentIndex = room.questions.length - 1;
    room.questionStartedAt = Date.now();
    room.lastAdvanceAt = Date.now();
    Object.values(room.players || {}).forEach(function (p) {
      p.answered = false;
      p.lastCorrect = null;
    });
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: sanitizeRoom(room) });
  } catch (e) {
    console.error("room tiebreak error:", e);
    res.status(500).json({ error: "tiebreak failed" });
  }
});

app.post("/api/team/:code/tiebreak", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const uid = (req.body || {}).uid;
  try {
    const key = "smartgk:teamroom:" + code;
    const room = await redis.get(key);
    if (!room) return res.status(404).json({ error: "Match not found" });
    if (room.hostUid !== uid) return res.status(403).json({ error: "Only host can start tie-breaker" });
    const pack = await getMergedPack();
    const q = pickTieBreakQuestion(pack, room.category, room.questions);
    if (!q) return res.status(400).json({ error: "No question available" });
    room.questions.push(q);
    room.status = "playing";
    room.currentIndex = room.questions.length - 1;
    room.questionStartedAt = Date.now();
    room.lastAdvanceAt = Date.now();
    Object.values(room.teams || {}).forEach(function (t) {
      t.answer = null;
      t.answerText = null;
      t.answeredAt = null;
      t.correct = null;
    });
    await redis.set(key, room, { ex: 7200 });
    res.json({ ok: true, room: teamSanitize(room, uid) });
  } catch (e) {
    console.error("team tiebreak error:", e);
    res.status(500).json({ error: "tiebreak failed" });
  }
});


app.post("/api/leaderboard/cleanup", async (req, res) => {
  try {
    function dedupe(list) {
      const byUid = new Map();
      const byName = new Map();
      const out = [];
      // Sort by score desc so best entry wins
      const sorted = (list || []).slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      for (const e of sorted) {
        if (!e) continue;
        const uid = String(e.uid || "").trim();
        const key = uid ? ("uid:" + uid) : ("name:" + String(e.name || "").trim().toLowerCase());
        const map = uid ? byUid : byName;
        if (map.has(key)) continue;
        map.set(key, true);
        out.push(e);
      }
      // If an entry with uid and an older entry without uid share the same name, drop the legacy one
      const uidNames = new Set(out.filter(function (e) { return e.uid; }).map(function (e) { return String(e.name || "").trim().toLowerCase(); }));
      return out.filter(function (e) {
        if (e.uid) return true;
        return !uidNames.has(String(e.name || "").trim().toLowerCase());
      }).slice(0, 100);
    }

    const all = await getList(LB_ALL);
    const cleanedAll = dedupe(all);
    await redis.set(LB_ALL, cleanedAll);

    const dKey = `smartgk:lb:daily:${todayKey()}`;
    const daily = await getList(dKey);
    const cleanedDaily = dedupe(daily);
    await redis.set(dKey, cleanedDaily, { ex: 172800 });

    for (const k of ["smartgk:live_players", "smartgk:live_feed"]) {
      const arr = await getList(k);
      if (arr && arr.length) {
        const seen = new Set();
        const out = [];
        arr.forEach(function (e) {
          if (!e) return;
          const key = (e.uid || "") + "|" + String(e.name || "").trim().toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          out.push(e);
        });
        await redis.set(k, out.slice(0, 50));
      }
    }

    res.json({ ok: true, all_time_count: cleanedAll.length, daily_count: cleanedDaily.length });
  } catch (e) {
    console.error("cleanup error:", e);
    res.status(500).json({ error: "cleanup failed" });
  }
});

/* LIVE_ROUTES_V45 */
const LIVE_PLAYERS = "smartgk:live_players";
const LIVE_FEED = "smartgk:live_feed";

app.post("/api/live/ping", async (req, res) => {
  const { uid, name, avatar, score, streak, right, total, current, category, event } = req.body || {};
  if (!uid && !name) return res.status(400).json({ error: "uid or name required" });
  try {
    const now = Date.now();
    const liveKey = LIVE_PLAYERS;
    let live = await getList(liveKey);
    live = live.filter((p) => now - (p.lastSeen || 0) < 120000);

    const key = String(uid || name).slice(0, 48);
    const existing = live.find((p) => p.uid === key);

    let av = String(avatar || (existing && existing.avatar) || "🎓");
    if (av.indexOf("data:image") === 0) av = av.slice(0, 40000); else av = av.slice(0, 16);

    const entry = {
      uid: key,
      name: String(name || (existing && existing.name) || "Guest").slice(0, 24),
      avatar: av,
      score: typeof score === "number" ? score : 0,
      streak: typeof streak === "number" ? streak : 0,
      right: typeof right === "number" ? right : 0,
      total: typeof total === "number" ? total : 0,
      current: typeof current === "number" ? current : 0,
      category: String(category || (existing && existing.category) || "Quiz").slice(0, 24),
      lastSeen: now,
    };

    if (existing) Object.assign(existing, entry);
    else live.push(entry);

    live.sort((a, b) => (b.score || 0) - (a.score || 0) || (b.streak || 0) - (a.streak || 0) || (b.lastSeen || 0) - (a.lastSeen || 0));
    live = live.slice(0, 50);
    await redis.set(liveKey, live);

    if (event && event !== "playing" && event !== "heartbeat") {
      let feed = await getList(LIVE_FEED);
      let text = "";
      if (event === "start") text = "started a " + entry.category + " quiz";
      else if (event === "correct") text = "hit " + entry.score + " pts • 🔥 x" + entry.streak + " (" + entry.category + ")";
      else if (event === "wrong") text = "missed one in " + entry.category;
      else if (event === "finish") text = "finished " + entry.category + " with " + entry.score + " pts!";

      feed = feed.filter((f) => !(f.uid === key && (now - (f.at || 0)) < 2500));
      feed.unshift({
        uid: key,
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
      .sort((a, b) => (b.score || 0) - (a.score || 0) || (b.streak || 0) - (a.streak || 0) || (b.lastSeen || 0) - (a.lastSeen || 0))
      .slice(0, 20);

    res.json({
      ok: true,
      now: now,
      active: active,
      feed: feedRaw.slice(0, 20),
      top_all: allList.slice(0, 100),
      top_daily: dailyList.slice(0, 100),
      top_players: dailyList.slice(0, 100),
    });
  } catch (e) {
    console.error("live get error:", e);
    res.status(500).json({ error: "live failed" });
  }
});


/* LB_MERGE_GUEST_V47 */
app.post("/api/leaderboard/merge", async (req, res) => {
  const body = req.body || {};
  const newUid = String(body.uid || "").trim();
  const newName = String(body.name || "").trim();
  const oldUid = String(body.oldUid || "").trim();
  const oldNames = Array.isArray(body.oldNames) ? body.oldNames.map(function(x){ return String(x || "").trim().toLowerCase(); }).filter(Boolean) : [];

  if (!newUid && !newName) return res.status(400).json({ error: "uid or name required" });

  function shouldMerge(e) {
    if (!e) return false;
    const euid = String(e.uid || "").trim();
    const ename = String(e.name || "").trim().toLowerCase();
    if (oldUid && euid === oldUid) return true;
    if (oldNames.includes(ename)) return true;
    return false;
  }

  try {
    async function mergeList(key, ex) {
      let list = await getList(key);
      if (!list.length) return list;

      let target = null;
      if (newUid) target = list.find(function(e){ return e && String(e.uid || "") === newUid; });
      if (!target && newName) target = list.find(function(e){ return e && String(e.name || "").trim().toLowerCase() === newName.toLowerCase(); });

      let bestScore = target ? (target.score || 0) : 0;
      let bestTotal = target ? (target.total || 0) : 0;
      let bestAt = target ? (target.at || 0) : 0;

      const filtered = [];
      list.forEach(function(e){
        if (!e) return;
        if (shouldMerge(e)) {
          if ((e.score || 0) > bestScore) {
            bestScore = e.score || 0;
            bestTotal = e.total || bestTotal;
            bestAt = e.at || bestAt;
          }
          return;
        }
        filtered.push(e);
      });

      if (bestScore > 0 || target) {
        const merged = Object.assign({}, target || {}, {
          name: newName || (target && target.name) || "Player",
          uid: newUid || (target && target.uid) || "",
          score: bestScore,
          total: bestTotal,
          at: bestAt || Date.now()
        });
        filtered.push(merged);
      }

      filtered.sort(function(a, b){ return (b.score || 0) - (a.score || 0) || (a.at || 0) - (b.at || 0); });
      const out = filtered.slice(0, 100);
      if (ex) await redis.set(key, out, { ex: ex });
      else await redis.set(key, out);
      return out;
    }

    await mergeList(LB_ALL);
    await mergeList("smartgk:lb:daily:" + todayKey(), 172800);

    res.json({ ok: true });
  } catch (e) {
    console.error("merge error:", e);
    res.status(500).json({ error: "merge failed" });
  }
});


/* LB_AVATAR_UPDATE_V48 */
app.post("/api/leaderboard/avatar", async (req, res) => {
  const { uid, name, avatar } = req.body || {};
  if (!avatar) return res.status(400).json({ error: "avatar required" });
  let av = String(avatar);
  if (av.indexOf("data:image") === 0) av = av.slice(0, 45000); else av = av.slice(0, 16);
  const uidStr = String(uid || "").trim();
  const lname = String(name || "").trim().toLowerCase();

  async function updateKey(key) {
    let list = await getList(key);
    if (!Array.isArray(list) || !list.length) return;
    let changed = false;
    list.forEach(function (e) {
      if (!e) return;
      const matchUid = uidStr && String(e.uid || "") === uidStr;
      const matchName = lname && String(e.name || "").trim().toLowerCase() === lname;
      if (matchUid || matchName) { e.avatar = av; changed = true; }
    });
    if (changed) await redis.set(key, list);
  }

  try {
    await updateKey(LB_ALL);
    let keys = [];
    try { keys = await redis.keys("smartgk:lb:daily:*"); } catch (e) {}
    for (const k of keys || []) await updateKey(k);

    let live = await getList("smartgk:live_players");
    if (Array.isArray(live) && live.length) {
      let changed = false;
      live.forEach(function (p) {
        if (p && ((uidStr && p.uid === uidStr) || (lname && String(p.name || "").toLowerCase() === lname))) { p.avatar = av; changed = true; }
      });
      if (changed) await redis.set("smartgk:live_players", live);
    }

    res.json({ ok: true });
  } catch (e) {
    console.error("avatar update error:", e);
    res.status(500).json({ error: "avatar update failed" });
  }
});


/* PRESENCE_V56 */
app.post("/api/presence", async (req, res) => {
  const { uid, name, avatar } = req.body || {};
  if (!uid && !name) return res.status(400).json({ error: "uid or name required" });
  try {
    const key = "smartgk:presence:" + String(uid || name).slice(0, 48);
    await redis.set(key, { uid: uid || "", name: name || "", avatar: avatar || "G", at: Date.now() }, { ex: 900 });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: "presence failed" }); }
});

app.get("/api/presence", async (req, res) => {
  try {
    const now = Date.now();
    const keys = await redis.keys("smartgk:presence:*");
    const out = {};
    for (const k of keys || []) {
      const v = await redis.get(k);
      if (v && typeof v === "object") {
        const id = String(k).replace("smartgk:presence:", "");
        out[id] = { uid: v.uid || id, name: v.name || "", avatar: v.avatar || "G", at: v.at || 0 };
      }
    }
    res.json({ ok: true, now, presence: out });
  } catch (e) { res.status(500).json({ error: "presence failed" }); }
});

/* CHAT_V61 */
const CHAT_GLOBAL_KEY = "smartgk:chat:global";
const CHAT_DM_PREFIX = "smartgk:chat:dm:";
const CHAT_RATE = new Map();

function chatRateOk(uid) {
  const id = String(uid || "anon").slice(0, 48);
  const now = Date.now();
  let rl = CHAT_RATE.get(id);
  if (!rl || now > rl.resetAt) { rl = { count: 0, resetAt: now + 60000 }; CHAT_RATE.set(id, rl); }
  if (rl.count >= 20) return false;
  rl.count++;
  return true;
}

function chatClean(text) {
  return String(text || "").replace(/[<>]/g, "").trim().slice(0, 200);
}

function chatDmKey(a, b) {
  const x = String(a || "").slice(0, 48);
  const y = String(b || "").slice(0, 48);
  const pair = [x, y].sort().join("__");
  return CHAT_DM_PREFIX + pair;
}

/* CHAT_LOCK */
app.use("/api/chat", async (req, res, next) => {
  const get = req.method === "GET";
  if (req.method === "OPTIONS") return next();
  if (get && (req.path === "/players" || req.path.startsWith("/dm/voice/"))) return next();
  try {
    const u = await sgkSessionUser(req);
    if (!u) return res.status(401).json({ error: "Log in to chat" });
    const acct = await redis.get("smartgk:acct:" + u);
    const uid = String((get ? req.query.uid : (req.body || {}).uid) || "");
    if (!acct || uid !== acct.syncId) return res.status(403).json({ error: "Not allowed" });
    next();
  } catch (e) {
    res.status(500).json({ error: "Auth check failed" });
  }
});

app.get("/api/chat/global", async (req, res) => {
  try {
    const list = await getList(CHAT_GLOBAL_KEY);
    res.json({ ok: true, messages: list.slice(-80) });
  } catch (e) {
    res.status(500).json({ error: "global chat failed" });
  }
});

app.post("/api/chat/global", async (req, res) => {
  const body = req.body || {};
  const text = chatClean(body.text);
  if (!body.uid || !body.name || !text) return res.status(400).json({ error: "uid, name, text required" });
  if (!chatRateOk(body.uid)) return res.status(429).json({ error: "Slow down - max 20 messages/min" });
  try {
    let list = await getList(CHAT_GLOBAL_KEY);
    list.push({
      uid: String(body.uid).slice(0, 48),
      name: String(body.name).slice(0, 24),
      avatar: String(body.avatar || "G").slice(0, 45000),
      text: text,
      at: Date.now()
    });
    list = list.slice(-80);
    await redis.set(CHAT_GLOBAL_KEY, list, { ex: 60 * 60 * 24 * 7 });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "global chat send failed" });
  }
});

app.get("/api/chat/dm", async (req, res) => {
  const uid = String(req.query.uid || "");
  const other = String(req.query.other || "");
  if (!uid || !other) return res.status(400).json({ error: "uid and other required" });
  try {
    const list = await getList(chatDmKey(uid, other));
    const seen = await redis.get(chatReadKey(other, "dm:" + uid));
    res.json({ ok: true, messages: list.slice(-80), seenAt: seen && seen.at ? Number(seen.at) : 0 });
  } catch (e) {
    res.status(500).json({ error: "dm load failed" });
  }
});

/* chatDmV72 */
/* CHAT_WA_V74 */
app.post("/api/chat/dm", async (req, res) => {
  const body = req.body || {};
  const text = chatClean(body.text);
  const img = body.image ? String(body.image) : "";
  const voiceId = body.voiceId ? String(body.voiceId).slice(0, 60) : "";
  if (!body.uid || !body.to || !body.name || (!text && !img && !voiceId)) {
    return res.status(400).json({ error: "uid, to, name, text, image or voice required" });
  }
  if (!chatRateOk(body.uid)) return res.status(429).json({ error: "Slow down - max 20 messages/min" });
  try {
    const key = chatDmKey(body.uid, body.to);
    let list = await getList(key);
    const msg = {
      uid: String(body.uid).slice(0, 48),
      to: String(body.to).slice(0, 48),
      name: String(body.name).slice(0, 24),
      avatar: String(body.avatar || "G").slice(0, 45000),
      text: text,
      at: Date.now()
    };
    if (img && img.indexOf("data:image") === 0 && img.length < 900000) msg.image = img;
    if (voiceId) {
      const vrec = await redis.get("smartgk:chatvoice:" + voiceId);
      if (vrec && vrec.b64) {
        msg.voiceId = voiceId;
        msg.duration = Math.max(1, Math.round(Number(body.duration) || 0));
      }
    }
    if (body.replyTo && typeof body.replyTo === "object") {
      msg.replyTo = {
        name: String(body.replyTo.name || "").slice(0, 24),
        text: String(body.replyTo.text || "").slice(0, 120),
        isImage: Boolean(body.replyTo.isImage),
        isVoice: Boolean(body.replyTo.isVoice)
      };
    }
    if (body.forwarded) msg.forwarded = true;
    list.push(msg);
    list = list.slice(-60);
    await redis.set(key, list, { ex: 60 * 60 * 24 * 7 });
    res.json({ ok: true });
  } catch (e) {
    console.error("dm send error:", e);
    res.status(500).json({ error: "dm send failed" });
  }
});app.get("/api/chat/players", async (req, res) => {
  try {
    const all = await getList(LB_ALL);
    const live = await getList("smartgk:live_players");
    const map = new Map();
    live.concat(all).forEach(function (e) {
      if (!e) return;
      const uid = String(e.uid || e.name || "").trim();
      const key = uid || String(e.name || "").trim().toLowerCase();
      if (!key) return;
      if (!map.has(key)) {
        map.set(key, {
          uid: uid,
          name: String(e.name || "Player").slice(0, 24),
          avatar: String(e.avatar || "G").slice(0, 45000),
          score: Number(e.score) || 0,
          level: Number(e.level) || 1
        });
      }
    });
    const players = Array.from(map.values()).sort(function (a, b) { return (b.score || 0) - (a.score || 0); }).slice(0, 100);
    res.json({ ok: true, players: players });
  } catch (e) {
    res.status(500).json({ error: "players list failed" });
  }
});

/* CHAT_MESSENGER_V67 */
const CHAT_READ_PREFIX = "smartgk:chat:read:";

function chatReadKey(uid, threadKey) {
  return CHAT_READ_PREFIX + String(uid || "anon").slice(0, 48) + ":" + String(threadKey || "").slice(0, 120);
}

app.post("/api/chat/read", async (req, res) => {
  const body = req.body || {};
  if (!body.uid || !body.thread) return res.status(400).json({ error: "uid and thread required" });
  try {
    await redis.set(chatReadKey(body.uid, body.thread), { at: Number(body.at) || Date.now() }, { ex: 60 * 60 * 24 * 14 });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: "read failed" }); }
});

app.get("/api/chat/threads", async (req, res) => {
  const me = String(req.query.uid || "");
  if (!me) return res.status(400).json({ error: "uid required" });
  try {
    const threads = [];
    const all = await getList(LB_ALL);
    const live = await getList("smartgk:live_players");
    const peerMap = new Map();
    live.concat(all).forEach(function(e){
      if (!e) return;
      const uid = String(e.uid || e.name || "").trim();
      if (!uid || uid === me) return;
      if (!peerMap.has(uid)) peerMap.set(uid, { uid: uid, name: e.name || "Player", avatar: String(e.avatar || "G").slice(0, 45000) });
    });

    const peerArr = Array.from(peerMap.values());
    for (const peer of peerArr) {
      const msgs = await getList(chatDmKey(me, peer.uid));
      if (!msgs.length) continue;
      const seenObj = await redis.get(chatReadKey(me, "dm:" + peer.uid));
      const seenAt = seenObj && seenObj.at ? Number(seenObj.at) : 0;
      const unread = msgs.filter(function(m){ return m && m.at > seenAt && String(m.uid || "") === String(peer.uid); }).length;
      const last = msgs[msgs.length - 1];
      let __lastText = "";
      if (last) {
        if (last.text) __lastText = last.text;
        else if (last.image) __lastText = "\uD83D\uDCF7 Photo";
        else if (last.voiceId) __lastText = "\uD83C\uDFA4 Voice note";
      }
      threads.push({
        thread: "dm:" + peer.uid,
        kind: "dm",
        uid: peer.uid,
        name: peer.name,
        avatar: peer.avatar,
        lastText: __lastText,
        lastAt: last ? (last.at || 0) : 0,
        lastFrom: last ? (last.name || "") : "",
        unread: unread
      });
    }

    threads.sort(function(a, b){
      if ((b.unread > 0) !== (a.unread > 0)) return b.unread > 0 ? 1 : -1;
      return (b.lastAt || 0) - (a.lastAt || 0);
    });

    res.json({ ok: true, threads: threads });
  } catch (e) {
    console.error("threads error:", e);
    res.status(500).json({ error: "threads failed" });
  }
});/* DM_VOICE_V73 */
const CHAT_VOICE_PREFIX = "smartgk:chatvoice:";

/* CHAT_EDIT_DELETE_V77 */
app.post("/api/chat/dm/edit", async (req, res) => {
  const body = req.body || {};
  if (!body.uid || !body.to || !body.msgIndex && body.msgIndex !== 0 || typeof body.text !== "string") {
    return res.status(400).json({ error: "uid, to, msgIndex, text required" });
  }
  try {
    const key = chatDmKey(body.uid, body.to);
    let list = await getList(key);
    const idx = Number(body.msgIndex);
    if (idx < 0 || idx >= list.length) return res.status(404).json({ error: "Message not found" });
    const m = list[idx];
    if (!m || String(m.uid) !== String(body.uid)) return res.status(403).json({ error: "Can only edit your own message" });
    m.text = chatClean(body.text);
    m.editedAt = Date.now();
    await redis.set(key, list, { ex: 60 * 60 * 24 * 7 });
    res.json({ ok: true, message: m });
  } catch (e) {
    console.error("edit error:", e);
    res.status(500).json({ error: "edit failed" });
  }
});

app.post("/api/chat/dm/delete", async (req, res) => {
  const body = req.body || {};
  if (!body.uid || !body.to || body.msgIndex === undefined || body.msgIndex === null) {
    return res.status(400).json({ error: "uid, to, msgIndex required" });
  }
  try {
    const key = chatDmKey(body.uid, body.to);
    let list = await getList(key);
    const idx = Number(body.msgIndex);
    if (idx < 0 || idx >= list.length) return res.status(404).json({ error: "Message not found" });
    const m = list[idx];
    if (!m || String(m.uid) !== String(body.uid)) return res.status(403).json({ error: "Can only delete your own message" });
    list.splice(idx, 1);
    await redis.set(key, list, { ex: 60 * 60 * 24 * 7 });
    res.json({ ok: true });
  } catch (e) {
    console.error("delete error:", e);
    res.status(500).json({ error: "delete failed" });
  }
});

/* DM_VOICE_V106 */
const CHAT_VOICE_PREFIX = "smartgk:chatvoice:";

function extractAudioData(rawBase64, fallbackMime) {
  let str = String(rawBase64 || "").trim();
  let mime = String(fallbackMime || "audio/webm").split(";")[0].trim() || "audio/webm";
  const m = str.match(/^data:([^;,]+)(?:;[^,]*)*;base64,([\s\S]+)$/);
  if (m) {
    mime = String(m[1]).split(";")[0].trim() || mime;
    str = m[2];
  } else if (str.indexOf("data:") === 0 && str.indexOf(",") !== -1) {
    str = str.slice(str.indexOf(",") + 1);
  }
  str = str.replace(/\s+/g, "");
  return { mime: mime, b64: str };
}

app.post("/api/chat/dm/voice", async (req, res) => {
  const body = req.body || {};
  if (!body.uid || !body.to || !body.audioBase64) {
    return res.status(400).json({ error: "uid, to, audioBase64 required" });
  }
  const parsed = extractAudioData(body.audioBase64, body.mime);
  if (parsed.b64.length < 100 || parsed.b64.length > 600000) {
    return res.status(400).json({ error: "Voice note must be short (max ~15 seconds)" });
  }
  try {
    const id = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await redis.set(CHAT_VOICE_PREFIX + id, {
      mime: parsed.mime,
      b64: parsed.b64,
      at: Date.now()
    }, { ex: 60 * 60 * 24 * 7 });

    const key = chatDmKey(body.uid, body.to);
    let list = await getList(key);
    list.push({
      uid: String(body.uid).slice(0, 48),
      to: String(body.to).slice(0, 48),
      name: String(body.name || "Guest").slice(0, 24),
      avatar: String(body.avatar || "G").slice(0, 45000),
      voiceId: id,
      duration: Math.max(1, Math.round(Number(body.duration) || 0)),
      at: Date.now()
    });
    list = list.slice(-60);
    await redis.set(key, list, { ex: 60 * 60 * 24 * 7 });
    res.json({ ok: true, voiceId: id, mime: parsed.mime });
  } catch (e) {
    console.error("dm voice upload error:", e);
    res.status(500).json({ error: "voice upload failed" });
  }
});

app.get("/api/chat/dm/voice/:id", async (req, res) => {
  try {
    const rec = await redis.get(CHAT_VOICE_PREFIX + String(req.params.id || ""));
    if (!rec || !rec.b64) return res.status(404).json({ error: "Voice note not found" });

    const parsed = extractAudioData(rec.b64, rec.mime);
    const buf = Buffer.from(parsed.b64, "base64");
    const mime = parsed.mime || "audio/webm";
    const total = buf.length;

    res.set("Accept-Ranges", "bytes");
    res.set("Content-Type", mime);
    res.set("Cache-Control", "private, max-age=3600");

    const range = req.headers.range;
    if (range) {
      const parts = String(range).replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10) || 0;
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      if (start >= total || end >= total || start > end) {
        res.status(416).set("Content-Range", "bytes */" + total).end();
        return;
      }
      res.status(206);
      res.set("Content-Range", "bytes " + start + "-" + end + "/" + total);
      res.set("Content-Length", String(end - start + 1));
      res.send(buf.slice(start, end + 1));
    } else {
      res.set("Content-Length", String(total));
      res.status(200).send(buf);
    }
  } catch (e) {
    console.error("voice load error:", e);
    res.status(500).json({ error: "voice load failed" });
  }
});

const port = process.env.PORT || 3000;


/* DEDUPE_BOOT */
(async () => {
  try {
    const day = "smartgk:lb:daily:" + new Date().toISOString().slice(0, 10);
    for (const key of [LB_ALL, day]) {
      const list = await getList(key);
      const seen = new Set();
      const out = list.slice().sort((a, b) => (b.score || 0) - (a.score || 0)).filter(e => {
        if (!e || !e.uid) return Boolean(e);
        if (seen.has(e.uid)) return false;
        seen.add(e.uid);
        return true;
      });
      if (out.length < list.length) await redis.set(key, out, { keepTtl: true });
    }
  } catch (e) { console.error("dedupe failed:", e); }
})();

app.post("/api/auth/my-code", async (req, res) => {
  const u = await sgkSessionUser(req);
  if (!u) return res.status(401).json({ error: "Not logged in" });
  try {
    const code = crypto.randomBytes(5).toString("hex").toUpperCase();
    await redis.set("smartgk:reset:" + u, { hash: crypto.createHash("sha256").update(code).digest("hex") });
    res.json({ ok: true, code: code });
  } catch (e) { res.status(500).json({ error: "Code failed" }); }
});

app.post("/api/auth/recover", async (req, res) => {
  const b = req.body || {};
  const u = String(b.username || "").trim().toLowerCase();
  const code = String(b.code || "").trim().toUpperCase();
  const pw = String(b.password || "");
  if (!u || pw.length < 4) return res.status(400).json({ error: "Username and new password (4+) required" });
  try {
    const k = "smartgk:reset:" + u;
    const rec = await redis.get(k);
    if (!rec) return res.status(400).json({ error: "Wrong or expired code" });
    const tries = await redis.incr(k + ":tries");
    if (tries === 1) await redis.expire(k + ":tries", 3600);
    if (tries > 5) return res.status(429).json({ error: "Too many tries. Wait 1 hour." });
    const acct = await redis.get("smartgk:acct:" + u);
    if (!acct || crypto.createHash("sha256").update(code).digest("hex") !== rec.hash) return res.status(400).json({ error: "Wrong or expired code" });
    acct.salt = crypto.randomBytes(12).toString("hex");
    acct.hash = sgkHashPw(pw, acct.salt);
    await redis.set("smartgk:acct:" + u, acct);
    const next = crypto.randomBytes(5).toString("hex").toUpperCase();
    await redis.set(k, { hash: crypto.createHash("sha256").update(next).digest("hex") });
    await redis.del(k + ":tries");
    res.json({ ok: true, code: next });
  } catch (e) { res.status(500).json({ error: "Reset failed" }); }
});

app.listen(port, () => console.log("SmartGK API v2 on", port));
