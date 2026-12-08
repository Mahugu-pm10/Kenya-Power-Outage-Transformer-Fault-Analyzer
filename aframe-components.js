// aframe-components.js - custom 3D entities (AFRAME.registerComponent)
AFRAME.registerComponent('xai-panel', {   // floating diegetic panel: tokens, entities, ML probabilities, fired rules
  schema: { text: { default: ' ' } },
  init() {
    const bg = document.createElement('a-plane'); bg.setAttribute('width', 5.6); bg.setAttribute('height', 3.9); bg.setAttribute('color', '#0d1a22'); bg.setAttribute('opacity', .93); this.el.appendChild(bg);
    this.t = document.createElement('a-text');
    [['anchor', 'left'], ['baseline', 'top'], ['align', 'left'], ['width', 5.3], ['wrapCount', 62], ['color', '#eef2f0'], ['position', '-2.65 1.8 .02']].forEach(([k, v]) => this.t.setAttribute(k, v));
    this.el.appendChild(this.t); this.update();
  },
  update() { this.t.setAttribute('value', this.data.text); }
});
AFRAME.registerComponent('scene-node', {   // generic domain entity: POP, feeder, pillar, gate, rack... level 0-3, value 0-1
  schema: { label: { default: '' }, level: { default: 0 }, shape: { default: 'sphere' }, value: { default: .3 } },
  init() {
    const tag = { box: 'a-box', cylinder: 'a-cylinder' }[this.data.shape] || 'a-sphere';
    this.s = document.createElement(tag); this.el.appendChild(this.s);
    this.t = document.createElement('a-text'); this.t.setAttribute('value', this.data.label); this.t.setAttribute('align', 'center'); this.t.setAttribute('width', 3); this.el.appendChild(this.t);
  },
  update() {
    const d = this.data, c = ['#4d9fb0', '#6ea8fe', '#f4a259', '#d7263d'][d.level], s = this.s;
    if (d.shape === 'box') { const h = .4 + d.value * 2.2; s.setAttribute('width', .8); s.setAttribute('depth', .8); s.setAttribute('height', h); s.object3D.position.y = h / 2; this.t.setAttribute('position', `0 ${h + .3} 0`); }
    else { s.setAttribute('radius', .35); if (d.shape === 'cylinder') s.setAttribute('height', 1); s.object3D.position.y = .5; this.t.setAttribute('position', '0 1.2 0'); }
    s.setAttribute('material', { color: c, emissive: c, emissiveIntensity: d.level ? .8 : .15 });
  },
  tick(t) { if (this.data.shape !== 'box') { const k = this.data.level ? 1 + .15 * Math.sin(t / 180) : 1; this.s.object3D.scale.set(k, k, k); } }
});
AFRAME.registerComponent('dispatch-badge', {   // floating action badge above a node
  schema: { text: { default: '' }, color: { default: '#d7263d' } },
  init() {
    const b = document.createElement('a-box'); b.setAttribute('width', 1.7); b.setAttribute('height', .35); b.setAttribute('depth', .08); b.setAttribute('color', this.data.color); this.el.appendChild(b);
    const t = document.createElement('a-text'); t.setAttribute('value', this.data.text); t.setAttribute('align', 'center'); t.setAttribute('width', 2.4); t.setAttribute('position', '0 0 .06'); this.el.appendChild(t); this.y = this.el.object3D.position.y;
  },
  tick(t) { this.el.object3D.position.y = this.y + .08 * Math.sin(t / 300); }
});
