// Velnoor photo reader: Cloudflare Worker + Workers AI. No API key, nothing stored.
const ORIGINS = ['https://abhishekrana0909.github.io'];
const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';
const KEYS = ['acne', 'marks', 'dryness', 'pores', 'redness', 'dull', 'lines'];
const LEVELS = ['mild', 'moderate', 'marked'];

const PROMPT = `You describe visible cosmetic skin features in a face photo. You do not diagnose.
Reply with JSON only, in this exact shape:
{"face_visible":true,"photo_quality":"good","findings":[{"key":"acne","level":"mild"}],"see_doctor":false}
key is one of: ${KEYS.join(', ')} (marks = dark spots or tan, dull = dull or rough, lines = fine lines).
level is one of: ${LEVELS.join(', ')}. photo_quality is good or poor.
List only what is clearly visible. An empty findings list is fine.
Set see_doctor to true for severe or cystic acne, open or bleeding skin, a rash, or an unusual mole.`;

export function parseReply(raw) {
  const data = typeof raw === 'object' && raw ? raw : JSON.parse(String(raw).match(/\{[\s\S]*\}/)[0]);
  const findings = Array.isArray(data.findings) ? data.findings : [];
  return {
    face_visible: data.face_visible === true,
    photo_quality: data.photo_quality === 'poor' ? 'poor' : 'good',
    findings: findings.filter(f => KEYS.includes(f?.key) && LEVELS.includes(f?.level))
      .map(f => ({ key: f.key, level: f.level })),
    see_doctor: data.see_doctor === true
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (!ORIGINS.includes(origin)) return new Response('Forbidden', { status: 403 });
    const cors = {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin'
    };
    const reply = (body, status = 200) => Response.json(body, { status, headers: cors });
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return reply({ error: 'POST only' }, 405);
    try {
      const { image } = await request.json();
      if (typeof image !== 'string' || !image.startsWith('data:image/jpeg;base64,') || image.length > 900000) {
        return reply({ error: 'Bad image' }, 400);
      }
      const out = await env.AI.run(MODEL, {
        messages: [{ role: 'user', content: [
          { type: 'text', text: PROMPT },
          { type: 'image_url', image_url: { url: image } }
        ] }],
        max_tokens: 400, temperature: 0.1
      });
      return reply(parseReply(out.response));
    } catch {
      return reply({ error: 'Could not read the photo' }, 502);
    }
  }
};
