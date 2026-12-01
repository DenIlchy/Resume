import { getStore } from "@netlify/blobs";

const HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};

function sortList(list) {
  list.sort((a, b) => b.score - a.score || a.date - b.date);
  return list.slice(0, 10);
}

export default async (req) => {
  const store = getStore({ name: "snake-leaderboard", consistency: "strong" });

  if (req.method === "GET") {
    const list = (await store.get("top10", { type: "json" })) || [];
    return new Response(JSON.stringify(list), { status: 200, headers: HEADERS });
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "invalid JSON" }), { status: 400, headers: HEADERS });
    }
    const { name, score } = body || {};
    if (
      typeof name !== "string" || !/^[A-Z]{3}$/.test(name) ||
      !Number.isInteger(score) || score % 10 !== 0 || score < 10 || score > 3970
    ) {
      return new Response(JSON.stringify({ error: "invalid name or score" }), { status: 400, headers: HEADERS });
    }
    const list = (await store.get("top10", { type: "json" })) || [];
    list.push({ name, score, date: Date.now() });
    const top = sortList(list);
    await store.setJSON("top10", top);
    return new Response(JSON.stringify(top), { status: 200, headers: HEADERS });
  }

  return new Response(JSON.stringify({ error: "method not allowed" }), { status: 405, headers: HEADERS });
};

export const config = { path: "/api/scores" };
