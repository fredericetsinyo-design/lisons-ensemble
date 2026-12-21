// Envoie les relances du plan « Éternel, conduis-moi » aux abonnés iPhone et navigateur.
// Lancé chaque heure par .github/workflows/rappels.yml. L'application Android programme les siennes elle-même.
const fs = require('fs'), path = require('path'), vm = require('vm');
const webpush = require('web-push');
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../plans/rappels.js'), 'utf8'));
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, '../../plans/conduis-moi-2027.json'), 'utf8'));
const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY;
webpush.setVapidDetails('mailto:frederic.etsinyo@gmail.com', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
const api = (p, o = {}) => fetch(SB + '/rest/v1/' + p, {...o, headers: {apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', ...(o.headers || {})}});
const FORCE = process.env.HEURE ? +process.env.HEURE : null;  // pour un essai manuel

(async () => {
  const subs = await (await api('le_push_subs?select=*')).json();
  if (!Array.isArray(subs)) throw new Error('Lecture des abonnements impossible : ' + JSON.stringify(subs));
  const done = {};
  for (const r of await (await api('le_reading_plans?select=user_id,done&plan_id=eq.conduis2027')).json()) done[r.user_id] = r.done || [];
  let sent = 0, gone = 0;
  for (const s of subs) {
    const now = new Date(); const tz = s.tz || 'Africa/Lome';
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'}).formatToParts(now).map(p => [p.type, p.value]));
    const hour = FORCE ?? +parts.hour, d = RAPPELS.dayIndex(`${parts.year}-${parts.month}-${parts.day}`);
    if (d < 0) continue;
    const m = RAPPELS.forDay(PLAN.jours[d], d, s.settings).find(x => x.h === hour);
    if (!m || (m.kind === 'bilan' && (done[s.user_id] || []).includes(d))) continue;
    try { await webpush.sendNotification(s.sub, JSON.stringify({title: m.title, body: m.body, tag: 'relance-' + d + '-' + m.h, url: './?jour=' + (d + 1)}), {TTL: 3600}); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await api('le_push_subs?endpoint=eq.' + encodeURIComponent(s.endpoint), {method: 'DELETE'}); gone++; } else console.error(e.statusCode, e.body); }
  }
  console.log(`${subs.length} abonnés · ${sent} relances envoyées · ${gone} abonnements expirés supprimés`);
})().catch(e => { console.error(e); process.exit(1); });
