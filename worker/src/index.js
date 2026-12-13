const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const json = (data, status=200) => new Response(JSON.stringify(data), {
      status, headers: { ...cors, "Content-Type": "application/json" }
    });

    if (url.pathname === "/health") {
      return json({ service: "GMETA LIVE STREAM API", status: "ok", broadcastReady: false,
        message: "API online. Platform OAuth and a streaming relay must be configured before broadcasting." });
    }

    // Secrets are intentionally read only by the server. Never return them to the browser.
    if (url.pathname === "/config" && request.method === "GET") {
      return json({
        youtubeConfigured: Boolean(env.YOUTUBE_CLIENT_ID && env.YOUTUBE_CLIENT_SECRET),
        metaConfigured: Boolean(env.META_APP_ID && env.META_APP_SECRET),
        relayConfigured: Boolean(env.STREAM_RELAY_URL && env.STREAM_RELAY_TOKEN)
      });
    }

    if (url.pathname === "/broadcast/prepare" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const destinations = Array.isArray(body.destinations) ? body.destinations.filter(x => ["youtube","facebook"].includes(x)) : [];
      if (!destinations.length) return json({ error: "Select at least one supported destination." }, 400);
      return json({
        accepted: true,
        state: "setup_required",
        destinations,
        title: String(body.title || "").slice(0, 100),
        broadcastStarted: false,
        message: "Preparation request received. Implement and authorize platform OAuth plus a secure RTMP relay before starting a real broadcast."
      }, 202);
    }

    return json({ error: "Not found" }, 404);
  }
};