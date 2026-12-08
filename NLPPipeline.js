// NLPPipeline.js - STEP 1: raw text -> sentences, tokens, entities (gazetteer/regex NER) and fact flags.
// Case-specific patterns live in CaseKnowledge.js (CASE.entities, CASE.facts, CASE.norm).
const STOP = new Set('the a an and or of to in on at is are was were it this that for with by from as be has have will my our i you we please pls ya na wa kwa la za'.split(' '));
const NLP = {
  stem: w => w.length < 5 ? w : (w.replace(/ies$/, 'y').replace(/(ing|ed|es|ly|s)$/, '') || w),
  // normaliser: lower-case, collapse "soooo", apply Sheng/Kiswahili variant table if the case has one
  norm(t) { let s = t.toLowerCase().replace(/fibre/g, 'fiber').replace(/(.)\1{2,}/g, '$1$1'); (CASE.norm || []).forEach(([r, v]) => s = s.replace(r, v)); return s; },
  // Drain-style log template: static words stay, dynamic parts become <IP>, <TIME>, <PATH>, <NUM>
  template: l => l.replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, '<IP>').replace(/\b\d{2}:\d{2}:\d{2}\b/g, '<TIME>').replace(/(\/[\w.\-]+){2,}/g, '<PATH>').replace(/\b\d+\b/g, '<NUM>'),
  analyse(text) {
    const n = NLP.norm(text);
    const src = CASE.logMode ? n.replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, ' ip ').replace(/\b\d+\b/g, ' num ') : n;
    const words = src.split(/[^a-z0-9']+/).filter(Boolean);
    const tokens = words.filter(w => !STOP.has(w)).map(NLP.stem);
    const entities = {};
    for (const [k, re] of Object.entries(CASE.entities)) {
      const m = [...new Set((text.match(new RegExp(re.source, 'gi')) || []).map(x => x.toLowerCase().trim()))];
      if (m.length) entities[k] = m;
    }
    const facts = Object.keys(CASE.facts).filter(k => CASE.facts[k].test(n) || CASE.facts[k].test(text));
    return { text, tokens, sentences: text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean), entities, facts, template: NLP.template(text) };
  }
};
