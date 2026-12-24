// A page = a template (compiled by build.mjs into View) + a Page class whose renderVals() supplies every {{hole}}.
const { h, Component, Fragment, render } = window.preact;

class DCLogic extends Component {
  constructor(props) { super(props); this.state = {}; }
  renderVals() { return {}; }
  render() { return this.constructor.View(this.renderVals(), h, Fragment); }
}

// {{a.b.c}} never throws: a missing part gives undefined
const get = (o, path) => { let v = o; for (const k of path) { if (v === null || v === undefined) return undefined; v = v[k]; } return v; };
const txt = (v) => (v === null || v === undefined || v === false || v === true ? '' : typeof v === 'object' ? '' : String(v));
const list = (v) => (Array.isArray(v) ? v : []);

function start(Page, View) {
  Page.View = View;
  const root = document.getElementById('app');
  root.textContent = '';
  render(h(Page), root);
}
