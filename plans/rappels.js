// Lisons Ensemble · relances du plan « Éternel, conduis-moi ».
// Même texte dans l'application (notifications locales) et dans l'envoi planifié (outils/rappels/envoyer.js).
(function (root) {
  const START = Date.UTC(2027, 0, 1);
  const cut = (s, n = 170) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, s.lastIndexOf(' ', n - 1)) + '…' : s; };
  const DEF = { on: false, daily: 6, every2: true, from: 8, to: 20 };

  // Index du jour (0 à 364) pour une date locale "AAAA-MM-JJ", ou -1 hors de 2027.
  function dayIndex(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const i = Math.round((Date.UTC(y, m - 1, d) - START) / 864e5);
    return i >= 0 && i < 365 ? i : -1;
  }

  // Liste des relances d'une journée : [{h, kind, title, body}] triées par heure.
  function forDay(o, d, set) {
    const s = Object.assign({}, DEF, set || {});
    if (!o) return [];
    const n = d + 1, out = [];
    const fast = o.tf && o.tf[0] === 'Jeûne', retreat = o.tf && o.tf[0] === 'Retraite', vigil = o.tf && o.tf[0] === 'Veillée';
    const head = fast ? 'Jeûne aujourd’hui · ' : retreat ? 'Retraite aujourd’hui · ' : vigil ? 'Veillée ce soir · ' : o.fete ? o.fete + ' · ' : '';
    out.push({ h: s.daily, kind: 'etude', title: `Jour ${n} · ${o.titre}`, body: cut(`${head}À lire : ${o.lecture}. Ton étude du jour t’attend.`) });
    if (s.every2) {
      const pool = [
        { kind: 'verset', title: 'Le verset du jour', body: cut(`${o.v} (${o.vr})`, 190) },
        { kind: 'retenir', title: 'À retenir aujourd’hui', body: o.a_retenir },
        { kind: 'priere', title: 'Un temps de prière', body: cut(o.priere) },
        { kind: 'question', title: 'La question du jour', body: cut(o.question) },
        { kind: 'action', title: 'L’action du jour', body: cut(o.action) },
        o.mot ? { kind: 'mot', title: `Le mot du jour : ${o.mot[1]}`, body: cut(`${o.mot[0]}, ${o.mot[2]} (${o.mot[3]}).`) } : { kind: 'verset2', title: 'Garde ce verset', body: cut(`${o.v} (${o.vr})`, 190) },
      ];
      const hours = [];
      for (let h = s.from; h <= s.to; h += 2) if (h !== s.daily) hours.push(h);
      hours.forEach((h, i) => {
        const last = i === hours.length - 1 && hours.length > 1;
        let m = last ? { kind: 'bilan', title: 'As-tu fait l’étude du jour ?', body: cut(`Jour ${n} : ${o.titre}. Marque-la comme faite, ou prends dix minutes maintenant.`) } : pool[i % pool.length];
        if (fast && h >= 11 && h <= 13) m = { kind: 'jeune', title: 'Jeûne · temps de prière', body: 'À l’heure du repas : lis lentement un psaume et prie pour ton sujet. Bois de l’eau.' };
        if (fast && h >= 17 && h <= 19 && !last) m = { kind: 'jeune-fin', title: 'Fin du jeûne', body: 'Remercie Dieu pour cette journée, puis romps le jeûne par un repas léger.' };
        out.push(Object.assign({ h }, m));
      });
    }
    return out.sort((a, b) => a.h - b.h);
  }

  root.RAPPELS = { DEF, dayIndex, forDay };
})(typeof globalThis !== 'undefined' ? globalThis : this);
