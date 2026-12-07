// Velnoor photo reader: Cloudflare Worker + Workers AI. No API key, nothing stored.
const ORIGINS = ['https://abhishekrana0909.github.io'];
const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';
const KEYS = ['acne', 'marks', 'dryness', 'pores', 'redness', 'dull', 'lines'];
const LEVELS = ['mild', 'moderate', 'marked'];
const AREAS = ['forehead', 'nose', 'cheeks', 'chin', 'under_eyes'];

const PROMPT = `You describe visible cosmetic skin features in a face photo. You do not diagnose.
Look carefully at the forehead, nose, cheeks, chin and around the eyes.
Reply with JSON only, in this exact shape:
{"face_visible":true,"photo_quality":"good","summary":"...","observations":[{"key":"acne","level":"none","areas":[],"note":"..."}],"see_doctor":false}
Give exactly one observation for each key: ${KEYS.join(', ')}.
(acne = pimples, marks = dark spots or uneven tone, dryness = dry or flaky patches, pores = shine and visible pores, redness, dull = dull or rough texture, lines = fine lines)
level is one of: none, ${LEVELS.join(', ')}. Use none when it is not clearly visible.
areas: where you actually see it, up to two of: ${AREAS.join(', ')}. Empty when level is none.
note: one short plain sentence to the person saying what you see and where, for example "Some shine on your forehead and nose."
summary: 2 or 3 warm, honest sentences to the person about how the skin looks in this photo.
Never name a disease, product, brand or ingredient. Never comment on beauty, age, gender or ethnicity.
photo_quality is good or poor.
Set see_doctor to true for severe or cystic acne, open or bleeding skin, a rash, or an unusual mole.`;

// Free text from the model is shortened, and dropped if it strays into diagnosis.
const OFF_LIMITS = /eczema|psoriasis|rosacea|melasma|dermatitis|cancer|melanoma|infection|disease|disorder/i;
const text = (value, max) => {
  const t = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  if (!t || OFF_LIMITS.test(t)) return '';
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, '') + '…' : t;
};

export function parseReply(raw) {
  const data = typeof raw === 'object' && raw ? raw : JSON.parse(String(raw).match(/\{[\s\S]*\}/)[0]);
  const list = Array.isArray(data.observations) ? data.observations : [];
  const observations = KEYS.map(key => list.find(o => o?.key === key))
    .filter(o => o && (o.level === 'none' || LEVELS.includes(o.level)))
    .map(o => ({
      key: o.key, level: o.level, note: text(o.note, 160),
      areas: o.level !== 'none' && Array.isArray(o.areas) ? AREAS.filter(a => o.areas.includes(a)).slice(0, 2) : []
    }));
  return {
    face_visible: data.face_visible === true,
    photo_quality: data.photo_quality === 'poor' ? 'poor' : 'good',
    summary: text(data.summary, 420),
    observations,
    findings: observations.filter(o => o.level !== 'none').map(o => ({ key: o.key, level: o.level })),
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
        max_tokens: 900, temperature: 0.1
      });
      return reply(parseReply(out.response));
    } catch {
      return reply({ error: 'Could not read the photo' }, 502);
    }
  }
};
