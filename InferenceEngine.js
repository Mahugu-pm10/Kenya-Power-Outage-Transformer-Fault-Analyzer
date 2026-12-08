// InferenceEngine.js - STEP 3: rule engine with Certainty Factors (CF in [-1,1]).
// Rules come from CaseKnowledge.js as "id|meaning|premises|conclusion|CF|priority".
// Forward chaining by default; backward chaining (goal proving with a proof trace) when CASE.goals is set.
const Engine = (() => {
  const RULES = CASE.rules.map(s => { const [id, d, p, c, cf, pr] = s.split('|'); return { id, d, p: p.split(','), c, cf: +cf, pr: +(pr || 50) }; }).sort((a, b) => b.pr - a.pr); // conflict resolution: high priority first
  const comb = (a, b) => a >= 0 && b >= 0 ? a + b * (1 - a) : a <= 0 && b <= 0 ? a + b * (1 + a) : (a + b) / (1 - Math.min(Math.abs(a), Math.abs(b)));
  function forward(F) {
    const fired = [], done = new Set(); let ch = true, n = 0;
    while (ch && n++ < 10) { ch = false;
      for (const r of RULES) {
        if (done.has(r.id)) continue;
        const v = r.p.map(p => F[p]); if (v.some(x => x === undefined || x <= .2)) continue; // premises must be believed (CF > 0.2)
        const c = r.cf * Math.min(...v);
        F[r.c] = F[r.c] === undefined ? c : comb(F[r.c], c);
        done.add(r.id); fired.push({ id: r.id, concl: r.c, cf: c, d: r.d }); ch = true;
      } }
    return fired;
  }
  function backward(F, goals) {
    const memo = {}, fired = [];
    const prove = (g, st) => {
      if (g in memo) return memo[g]; if (st.includes(g)) return F[g] || 0;
      let cf = F[g];
      for (const r of RULES.filter(r => r.c === g)) {
        const v = r.p.map(p => prove(p, st.concat(g))); if (v.some(x => x <= .2)) continue;
        const c = r.cf * Math.min(...v); cf = cf === undefined ? c : comb(cf, c); fired.push({ id: r.id, concl: g, cf: c, d: r.d });
      }
      return memo[g] = cf === undefined ? 0 : cf;
    };
    goals.forEach(g => prove(g, [])); for (const k in memo) F[k] = memo[k];
    return fired;
  }
  return { RULES, run: F => ({ fired: CASE.goals ? backward(F, CASE.goals) : forward(F) }) };
})();
// One call that runs the whole hybrid pipeline: NLP -> ML -> logic -> case decision.
function triage(text, S) {
  const a = NLP.analyse(text), P = ML.classify(text), F = {};
  a.facts.forEach(f => F[f] = .9); Object.keys(a.entities).forEach(k => F['ent_' + k] = 1); Object.keys(P).forEach(l => F['ml_' + l] = P[l]);
  if (CASE.extra) CASE.extra(a, F, S);
  S.push({ a, top: Object.keys(P).sort((x, y) => P[y] - P[x])[0] });
  const r = Engine.run(F), d = CASE.decide(F, a, r, P, S);
  S[S.length - 1].compromised = (F.account_compromise || 0) >= .5;   // remembered for later log lines (temporal reasoning)
  return { a, P, F, r, d };
}
