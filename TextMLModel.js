// TextMLModel.js - STEP 2: genuine machine learning written from scratch (no libraries, no cloud APIs).
// Trains in the browser at page load from CASE.training (labelled example texts in CaseKnowledge.js).
const LABELS = Object.keys(CASE.training);
const DOCS = LABELS.flatMap(l => CASE.training[l].map(t => [NLP.analyse(t).tokens, l, t]));   // [tokens, label, text]
const VOCAB = [...new Set(DOCS.flatMap(d => d[0]))];
const softmax = o => { const m = Math.max(...Object.values(o)), e = {}; let z = 0; for (const k in o) { e[k] = Math.exp(o[k] - m); z += e[k]; } for (const k in e) e[k] /= z; return e; };
const cos = (a, b) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return d / (Math.sqrt(x * y) || 1); };
const IDF = {}; VOCAB.forEach(w => IDF[w] = Math.log((1 + DOCS.length) / (1 + DOCS.filter(d => d[0].includes(w)).length)) + 1);
const vec = toks => VOCAB.map(w => toks.filter(t => t === w).length * IDF[w]);   // TF-IDF vector

// K-Means clustering on TF-IDF vectors (cosine), seeded with one centroid per example group. Each cluster is named after the majority label of its training texts.
const ML = (() => {
  const V = DOCS.map(d => vec(d[0])), K = CASE.k || LABELS.length;
  let C = LABELS.slice(0, K).map(l => { const m = V.filter((v, i) => DOCS[i][1] === l); return VOCAB.map((_, j) => m.reduce((s, v) => s + v[j], 0) / m.length); }); // seeded start: one centroid per example group
  let asg = [];
  for (let it = 0; it < 20; it++) {
    asg = V.map(v => { let b = 0, bs = -2; C.forEach((c, k) => { const s = cos(v, c); if (s > bs) { bs = s; b = k; } }); return b; });
    C = C.map((c, k) => { const m = V.filter((v, i) => asg[i] === k); return m.length ? c.map((_, j) => m.reduce((s, v) => s + v[j], 0) / m.length) : c; });
  }
  const name = C.map((c, k) => { const cn = {}; asg.forEach((a, i) => { if (a === k) cn[DOCS[i][1]] = (cn[DOCS[i][1]] || 0) + 1; }); return Object.keys(cn).sort((a, b) => cn[b] - cn[a])[0] || 'cluster' + k; });
  return { name: 'K-Means (TF-IDF, k=' + K + ')', clusters: name, classify(text) {
    const q = vec(NLP.analyse(text).tokens), o = {}; C.forEach((c, k) => o[name[k]] = (o[name[k]] || 0) + Math.exp(6 * cos(q, c)));
    const z = Object.values(o).reduce((a, b) => a + b, 0); for (const l in o) o[l] /= z; return o; } };
})();
