# Kenya Power Outage & Transformer Fault Analyzer
COM 316 Assignment 2 (Group C, BSc. IT, Applied NLP). Browser-only A-Frame + ES6 JavaScript, no external NLP APIs.

**Run:** open `index.html` in a browser (internet needed once for the A-Frame CDN). Paste text, press *Analyse*, or click a sample.
Move with WASD, drag the mouse to look around. The big floating panel is the XAI trace; the side board shows the case decision.

| File | Layer |
|---|---|
| CaseKnowledge.js | **Edit this first:** gazetteers/regex, training texts, 25+ rules, 3D layout, decision logic |
| NLPPipeline.js | Layer 1: segmentation, tokenising, stop-words, stemming, NER, fact flags |
| TextMLModel.js | Layer 2: machine learning model (kmeans) trained at load |
| InferenceEngine.js | Layer 3: certainty-factor rule engine |
| aframe-components.js | Layer 4: custom A-Frame components + XAI panel |
| index.html | Scene and controller |

Demo tip (C10 only): click Sample 1 three times, then Sample 2, then Sample 3 to watch the temporal intrusion chain fire. (C1: submit samples 1, 2, 3 in a row for multi-POP correlation. C2: repeat a sample to grow a cluster.)

Viva ideas: change a CF in `rules`, add a gazetteer word in `entities`/`facts`, add a training sentence in `training`, then re-run and explain.
