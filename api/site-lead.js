const endpoint = "https://duzutmrqavggaaxfngak.supabase.co/functions/v1/lm-website-lead";
const attempts = new Map();
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return res.status(405).json({ok:false}); }
  const origin = req.headers.origin || "";
  const hosts = new Set(["lmgestaoderiscos.com.br","www.lmgestaoderiscos.com.br","lmgestaoderiscos.vercel.app",process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL].filter(Boolean));
  try { const u = new URL(origin); if (u.protocol !== "https:" || !hosts.has(u.hostname) || u.origin !== origin) return res.status(403).json({ok:false}); }
  catch { return res.status(403).json({ok:false}); }
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"]||"")) return res.status(415).json({ok:false});
  let raw;
  try { raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body); } catch { return res.status(400).json({ok:false}); }
  if (!raw || raw.length > 2048) return res.status(400).json({ok:false});
  const ip = String(req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim().slice(0,80);
  const at = Date.now();
  for (const [key, n] of attempts) if (n.until <= at) attempts.delete(key);
  let entry = attempts.get(ip);
  if (!entry) { if (attempts.size >= 2048) return res.status(429).json({ok:false}); entry={until:at+60000,count:0}; attempts.set(ip,entry); }
  if (++entry.count > 12) return res.status(429).json({ok:false});
  const token = process.env.LM_SITE_LEAD_RELAY_TOKEN;
  if (!token) return res.status(503).json({ok:false});
  try {
    const downstream = await fetch(endpoint, {method:"POST",headers:{"Content-Type":"application/json","x-lm-relay-token":token},body:raw,signal:AbortSignal.timeout(15000)});
    if (downstream.status === 201 && (await downstream.json()).ok === true) return res.status(201).json({ok:true});
    return res.status(downstream.status === 400 ? 400 : 503).json({ok:false});
  } catch { return res.status(503).json({ok:false}); }
};
