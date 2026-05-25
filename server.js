import { createServer } from "node:http";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, randomUUID } from "node:crypto";

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = join(ROOT, "public");
const DATA_DIR = join(ROOT, "data");
const DB_PATH = join(DATA_DIR, "boards.json");
let apiQueue = Promise.resolve();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function token(prefix) {
  return `${prefix}_${randomBytes(18).toString("base64url")}`;
}

function now() {
  return new Date().toISOString();
}

async function ensureDb() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await stat(DB_PATH);
  } catch {
    await writeFile(DB_PATH, JSON.stringify({ boards: [] }, null, 2));
  }
}

async function readDb() {
  await ensureDb();
  const raw = await readFile(DB_PATH, "utf8");
  return JSON.parse(raw || '{"boards":[]}');
}

async function writeDb(db) {
  await writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body)
  });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return {};
  }
}

function sanitizeText(value, max = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function sanitizeUrl(value, max = 700) {
  const text = sanitizeText(value, max);
  if (!text) return "";
  try {
    const parsed = new URL(text);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function sanitizeBoardType(value) {
  const type = sanitizeText(value, 40);
  return ["lodging", "restaurant", "activity", "general"].includes(type) ? type : "general";
}

function findBoardByToken(db, boardToken) {
  const board = db.boards.find(
    (item) => item.adminToken === boardToken || item.shareToken === boardToken
  );
  if (!board) return null;
  return {
    board,
    role: board.adminToken === boardToken ? "admin" : "viewer"
  };
}

function publicBoard(board, role) {
  return {
    id: board.id,
    boardType: board.boardType || "lodging",
    title: board.title,
    destination: board.destination,
    travelDate: board.travelDate,
    participantNote: board.participantNote,
    ownerNickname: board.ownerNickname,
    status: board.status,
    decidedCandidateId: board.decidedCandidateId,
    shareToken: board.shareToken,
    adminToken: role === "admin" ? board.adminToken : undefined,
    role,
    candidates: board.candidates,
    participants: board.participants.map(({ participantToken, ...participant }) => participant),
    votes: board.votes,
    comments: board.comments,
    createdAt: board.createdAt,
    updatedAt: board.updatedAt
  };
}

function findParticipant(board, participantToken) {
  if (!participantToken) return null;
  return board.participants.find((participant) => participant.participantToken === participantToken);
}

async function handleApi(req, res, pathname) {
  const method = req.method || "GET";
  const parts = pathname.split("/").filter(Boolean);
  const db = await readDb();

  if (method === "POST" && pathname === "/api/boards") {
    const body = await parseBody(req);
    const boardType = sanitizeBoardType(body.boardType);
    const title = sanitizeText(body.title, 80) || "次の比較";
    const ownerNickname = sanitizeText(body.ownerNickname, 40) || "幹事";
    const createdAt = now();
    const board = {
      id: randomUUID(),
      boardType,
      title,
      destination: sanitizeText(body.destination, 80),
      travelDate: sanitizeText(body.travelDate, 40),
      participantNote: sanitizeText(body.participantNote, 200),
      ownerNickname,
      adminToken: token("adm"),
      shareToken: token("shr"),
      status: "active",
      decidedCandidateId: null,
      candidates: [],
      participants: [],
      votes: [],
      comments: [],
      createdAt,
      updatedAt: createdAt
    };
    db.boards.unshift(board);
    await writeDb(db);
    return sendJson(res, 201, publicBoard(board, "admin"));
  }

  if (parts[0] !== "api" || parts[1] !== "boards" || !parts[2]) {
    return sendError(res, 404, "API route not found");
  }

  const boardToken = parts[2];
  const found = findBoardByToken(db, boardToken);
  if (!found) return sendError(res, 404, "Board not found");
  const { board, role } = found;

  if (method === "GET" && parts.length === 3) {
    return sendJson(res, 200, publicBoard(board, role));
  }

  if (method === "POST" && parts[3] === "participants") {
    const body = await parseBody(req);
    const nickname = sanitizeText(body.nickname, 40);
    if (!nickname) return sendError(res, 400, "Nickname is required");
    const participant = {
      id: randomUUID(),
      boardId: board.id,
      nickname,
      participantToken: token("prt"),
      createdAt: now()
    };
    board.participants.push(participant);
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 201, {
      id: participant.id,
      nickname: participant.nickname,
      participantToken: participant.participantToken
    });
  }

  if (method === "POST" && parts[3] === "candidates") {
    const body = await parseBody(req);
    const name = sanitizeText(body.name, 120);
    const url = sanitizeUrl(body.url);
    if (!name && !url) return sendError(res, 400, "Name or URL is required");
    const candidate = {
      id: randomUUID(),
      boardId: board.id,
      url,
      name: name || url,
      imageUrl: sanitizeUrl(body.imageUrl),
      priceMemo: sanitizeText(body.priceMemo, 120),
      locationMemo: sanitizeText(body.locationMemo, 160),
      roomMemo: sanitizeText(body.roomMemo, 160),
      mealBathMemo: sanitizeText(body.mealBathMemo, 160),
      reviewMemo: sanitizeText(body.reviewMemo, 160),
      freeMemo: sanitizeText(body.freeMemo, 400),
      sortOrder: board.candidates.length,
      createdAt: now(),
      updatedAt: now()
    };
    board.candidates.push(candidate);
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 201, publicBoard(board, role));
  }

  if (method === "PATCH" && parts[3] === "candidates" && parts[4]) {
    if (role !== "admin") return sendError(res, 403, "Admin URL is required");
    const candidate = board.candidates.find((item) => item.id === parts[4]);
    if (!candidate) return sendError(res, 404, "Candidate not found");
    const body = await parseBody(req);
    for (const field of [
      "url",
      "name",
      "imageUrl",
      "priceMemo",
      "locationMemo",
      "roomMemo",
      "mealBathMemo",
      "reviewMemo",
      "freeMemo"
    ]) {
      if (field in body) {
        candidate[field] = field === "url" || field === "imageUrl"
          ? sanitizeUrl(body[field])
          : sanitizeText(body[field], field === "freeMemo" ? 400 : 700);
      }
    }
    candidate.updatedAt = now();
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 200, publicBoard(board, role));
  }

  if (method === "DELETE" && parts[3] === "candidates" && parts[4]) {
    if (role !== "admin") return sendError(res, 403, "Admin URL is required");
    const before = board.candidates.length;
    board.candidates = board.candidates.filter((candidate) => candidate.id !== parts[4]);
    if (before === board.candidates.length) return sendError(res, 404, "Candidate not found");
    board.votes = board.votes.filter((vote) => vote.candidateId !== parts[4]);
    board.comments = board.comments.filter((comment) => comment.candidateId !== parts[4]);
    if (board.decidedCandidateId === parts[4]) board.decidedCandidateId = null;
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 200, publicBoard(board, role));
  }

  if (method === "POST" && parts[3] === "votes") {
    const body = await parseBody(req);
    const participant = findParticipant(board, body.participantToken);
    if (!participant) return sendError(res, 401, "Participant is required");
    const candidateId = sanitizeText(body.candidateId, 80);
    if (!board.candidates.some((candidate) => candidate.id === candidateId)) {
      return sendError(res, 404, "Candidate not found");
    }
    const existing = board.votes.find(
      (vote) => vote.candidateId === candidateId && vote.participantId === participant.id
    );
    if (existing) {
      board.votes = board.votes.filter((vote) => vote.id !== existing.id);
    } else {
      board.votes.push({
        id: randomUUID(),
        boardId: board.id,
        candidateId,
        participantId: participant.id,
        createdAt: now()
      });
    }
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 200, publicBoard(board, role));
  }

  if (method === "POST" && parts[3] === "comments") {
    const body = await parseBody(req);
    const participant = findParticipant(board, body.participantToken);
    if (!participant) return sendError(res, 401, "Participant is required");
    const candidateId = sanitizeText(body.candidateId, 80);
    const commentBody = sanitizeText(body.body, 500);
    if (!commentBody) return sendError(res, 400, "Comment is required");
    if (!board.candidates.some((candidate) => candidate.id === candidateId)) {
      return sendError(res, 404, "Candidate not found");
    }
    board.comments.push({
      id: randomUUID(),
      boardId: board.id,
      candidateId,
      participantId: participant.id,
      body: commentBody,
      createdAt: now()
    });
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 201, publicBoard(board, role));
  }

  if (method === "POST" && parts[3] === "decide") {
    if (role !== "admin") return sendError(res, 403, "Admin URL is required");
    const body = await parseBody(req);
    const candidateId = sanitizeText(body.candidateId, 80);
    if (!board.candidates.some((candidate) => candidate.id === candidateId)) {
      return sendError(res, 404, "Candidate not found");
    }
    board.decidedCandidateId = candidateId;
    board.status = "decided";
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 200, publicBoard(board, role));
  }

  if (method === "POST" && parts[3] === "reopen") {
    if (role !== "admin") return sendError(res, 403, "Admin URL is required");
    board.decidedCandidateId = null;
    board.status = "active";
    board.updatedAt = now();
    await writeDb(db);
    return sendJson(res, 200, publicBoard(board, role));
  }

  return sendError(res, 404, "API route not found");
}

async function serveStatic(req, res, pathname) {
  let requested = pathname === "/" ? "/index.html" : pathname;
  if (!extname(requested)) requested = "/index.html";
  const filePath = normalize(join(PUBLIC_DIR, requested));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    await stat(filePath);
    const ext = extname(filePath);
    res.writeHead(200, { "content-type": mimeTypes[ext] || "application/octet-stream" });
    createReadStream(filePath).pipe(res);
  } catch {
    const indexPath = join(PUBLIC_DIR, "index.html");
    res.writeHead(200, { "content-type": mimeTypes[".html"] });
    createReadStream(indexPath).pipe(res);
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      const task = apiQueue.then(() => handleApi(req, res, url.pathname));
      apiQueue = task.catch(() => {});
      await task;
      return;
    }
    await serveStatic(req, res, url.pathname);
  } catch (error) {
    console.error(error);
    sendError(res, 500, "Internal server error");
  }
});

await ensureDb();
server.listen(PORT, HOST, () => {
  console.log(`候補比較・投票ボード: http://${HOST}:${PORT}`);
});
