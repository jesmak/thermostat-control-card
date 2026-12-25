/*! thermostat-control-card 1.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/const.ts
var CARD_VERSION = "1.0.0";
var STEP_DELAY_MS = 1e3;
var PENDING_MS = 3e4;
var DEFAULT_POWER_LIMIT = 50;
var PAGE_STEPS = 10;

// src/target.ts
function numberOf(value) {
  if (value === null || value === void 0 || value === "") return void 0;
  const number = Number(value);
  return Number.isFinite(number) ? number : void 0;
}
function targetsOf(entity) {
  const one = numberOf(entity.attributes.temperature);
  if (one !== void 0) return { temperature: one };
  const low = numberOf(entity.attributes.target_temp_low);
  const high = numberOf(entity.attributes.target_temp_high);
  return low !== void 0 && high !== void 0 ? { target_temp_low: low, target_temp_high: high } : {};
}
function limitsOf(entity, unit) {
  const min = numberOf(entity.attributes.min_temp) ?? (unit === "\xB0F" ? 45 : 7);
  const max = numberOf(entity.attributes.max_temp) ?? (unit === "\xB0F" ? 95 : 35);
  const step = numberOf(entity.attributes.target_temp_step);
  return { min, max: Math.max(max, min), step: step && step > 0 ? step : unit === "\xB0F" ? 1 : 0.5 };
}
function decimalsOf(step) {
  return (String(step).split(".")[1] ?? "").length;
}
function snap(value, { min, max, step }) {
  const stepped = min + Math.round((value - min) / step) * step;
  return Number(Math.min(max, Math.max(min, stepped)).toFixed(4));
}
function moved(targets, handle, value, limits) {
  const next = snap(value, limits);
  const { target_temp_low: low, target_temp_high: high } = targets;
  if (handle === "target_temp_low" && high !== void 0) return { ...targets, [handle]: Math.min(next, high) };
  if (handle === "target_temp_high" && low !== void 0) return { ...targets, [handle]: Math.max(next, low) };
  return { ...targets, [handle]: next };
}
function placeOn(value, { min, max }) {
  return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
}
function ticksOf({ min, max }) {
  const apart = [1, 2, 5, 10, 20, 50].find((size) => (max - min) / size <= 7) ?? 100;
  const ticks = [];
  for (let tick = Math.ceil(min / apart) * apart; tick <= max; tick += apart) ticks.push(tick);
  return ticks;
}
function stretchOf(targets, current, limits) {
  const ends = targets.temperature === void 0 ? [targets.target_temp_low, targets.target_temp_high] : [current, targets.temperature];
  const [a3, b3] = ends;
  if (a3 === void 0 || b3 === void 0) return void 0;
  const places = [placeOn(a3, limits), placeOn(b3, limits)].sort((x2, y3) => x2 - y3);
  return [places[0], places[1]];
}

// src/controls.ts
var KINDS = {
  switch: "toggle",
  input_boolean: "toggle",
  light: "toggle",
  fan: "toggle",
  humidifier: "toggle",
  automation: "toggle",
  siren: "toggle",
  button: "button",
  input_button: "button",
  script: "button",
  scene: "button",
  select: "select",
  input_select: "select",
  number: "number",
  input_number: "number",
  text: "text",
  input_text: "text"
};
function domainOf(entity) {
  return entity.split(".")[0] ?? "";
}
function kindOf(control) {
  return control.read_only ? "value" : KINDS[domainOf(control.entity)] ?? "value";
}
function usable(entity) {
  return !!entity && entity.state !== "unavailable";
}
function callFor(entity, value, shown = entity.state) {
  const id = entity.entity_id;
  const domain = domainOf(id);
  const data = { entity_id: id };
  switch (KINDS[domain]) {
    case "toggle":
      return { domain: "homeassistant", service: shown === "on" ? "turn_off" : "turn_on", data };
    case "button":
      return { domain, service: domain === "script" || domain === "scene" ? "turn_on" : "press", data };
    case "select":
      return { domain, service: "select_option", data: { ...data, option: value } };
    default:
      return { domain, service: "set_value", data: { ...data, value } };
  }
}
function numberWithin(entity, value) {
  const min = numberOf(entity.attributes.min) ?? -Infinity;
  const max = numberOf(entity.attributes.max) ?? Infinity;
  const step = numberOf(entity.attributes.step) ?? 1;
  const from = Number.isFinite(min) ? min : 0;
  return Number(Math.min(max, Math.max(min, from + Math.round((value - from) / step) * step)).toFixed(6));
}

// src/doing.ts
var ACTION_MODES = {
  heating: "heat",
  preheating: "heat",
  defrosting: "heat",
  cooling: "cool",
  drying: "dry",
  fan: "fan_only",
  running: "auto",
  idle: void 0,
  off: void 0
};
var RUNNING = { heat: "heating", cool: "cooling", dry: "drying" };
function doing(mode, action, watts, limit) {
  if (mode === "off" || mode === "unavailable" || mode === "unknown") return mode === "off" ? "off" : void 0;
  if (watts === void 0) return action;
  if (mode === "fan_only") return "fan";
  return watts > limit ? RUNNING[mode] ?? "running" : "idle";
}

// src/draw.ts
var MOST_BARS = 10;
var between = (from, to, index, count) => count < 2 ? (from + to) / 2 : from + (to - from) * index / (count - 1);
var AUTO = w`<text class="auto" x="40" y="23" text-anchor="end">A</text>`;
var point = (x2, y3, length, degrees) => {
  const angle = degrees * Math.PI / 180;
  return `${(x2 + length * Math.cos(angle)).toFixed(2)} ${(y3 + length * Math.sin(angle)).toFixed(2)}`;
};
function fan(place, speeds) {
  if (place.kind === "off") return w`<line class="detail" x1="5" y1="22" x2="30" y2="22"></line>`;
  const bars = Math.min(MOST_BARS, Math.max(1, speeds));
  const lit = place.kind === "at" ? Math.ceil((place.index + 1) / place.count * bars) : 0;
  const apart = 32 / bars;
  return w`${Array.from({ length: bars }, (_2, index) => {
    const height = between(5, 20, index, bars);
    return w`<rect class="bar ${index < lit ? "lit" : ""}" x=${1 + index * apart} y=${22 - height}
            width=${Math.min(5, apart * 0.68)} height=${height} rx="1"></rect>`;
  })}${place.kind === "auto" ? AUTO : ""}`;
}
var OUTLET = [18, 10.5];
var HIGHEST = 0;
var LOWEST = 82;
function upright(place) {
  const unit = w`<path class="unit" d="M4 1.5H13Q19.5 1.5 19.5 6.5L14.5 11.5H4Q2 11.5 2 9.5V3.5Q2 1.5 4 1.5Z"></path>`;
  const flap = (degrees, faint = "") => w`<path class="vane ${faint}" d="M${point(...OUTLET, 4, degrees)}L${point(...OUTLET, 11.5, degrees)}"></path>`;
  if (place.kind === "off") return unit;
  if (place.kind === "at") return w`${unit}${flap(between(HIGHEST, LOWEST, place.index, place.count))}`;
  const spread = [HIGHEST, (HIGHEST + LOWEST) / 2, LOWEST];
  if (place.kind === "swing") return w`${unit}${spread.map((angle) => flap(angle))}`;
  return w`${unit}${spread.map((angle) => flap(angle, "faint"))}${AUTO}`;
}
function sideways(place) {
  const unit = w`<rect class="unit" x="3" y="1.5" width="34" height="10" rx="2.5"></rect>
        <path class="detail" d="M7 8.8H33"></path>`;
  const vanes = (angles, faint = "") => w`${angles.map((degrees, index) => {
    const x2 = 11 + index * 9;
    return w`<path class="vane ${faint}" d="M${x2} 14.5L${point(x2, 14.5, 7.5, degrees)}"></path>`;
  })}`;
  if (place.kind === "off") return unit;
  if (place.kind === "at") return w`${unit}${vanes(Array(3).fill(between(145, 35, place.index, place.count)))}`;
  if (place.kind === "swing") return w`${unit}${vanes([130, 90, 50])}`;
  return w`${unit}${vanes([90, 90, 90], "faint")}${AUTO}`;
}
function drawing(control, place, speeds) {
  if (control === "swing_horizontal_mode") return sideways(place);
  const drawn = control === "fan_mode" ? fan(place, speeds) : upright(place);
  return place.kind === "auto" ? drawn : w`<g transform="translate(3.5 0)">${drawn}</g>`;
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
function shownOf(offered, hidden) {
  return offered.filter((part) => !(hidden ?? []).includes(part));
}
function hiddenOf(all, offered, shown, hidden) {
  return all.filter((part) => offered.includes(part) ? !shown.includes(part) : (hidden ?? []).includes(part));
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Thermostat control card",
    description: "Controls a heat pump or any other thermostat, with its fan and air directions drawn and room for your own controls"
  },
  card: {
    choose: "Select a thermostat in the card's settings",
    missing: "Thermostat not found",
    missing_short: "Not found",
    wrong_kind: "The selected entity is neither a thermostat nor a water heater",
    wrong_layout: "Invalid layout {layout}. It must be full or compact.",
    wrong_list: "{option} must be a list",
    assumed: "Last sent, the device doesn't confirm",
    current: "Temperature now",
    target: "Target temperature",
    target_temp_low: "Lowest target temperature",
    target_temp_high: "Highest target temperature",
    no_target: "No target temperature",
    raise: "Raise the target temperature",
    lower: "Lower the target temperature",
    mode: "Mode",
    more: "Other controls",
    more_of: "Increase",
    less_of: "Decrease",
    press: "Press",
    close: "Close",
    group: "Controls",
    group_empty: "The group has no controls"
  },
  action: {
    heating: "Heating",
    preheating: "Preheating",
    defrosting: "Defrosting",
    cooling: "Cooling",
    drying: "Drying",
    fan: "Blowing",
    running: "Running",
    idle: "Idle",
    off: "Off"
  },
  air: {
    fan_mode: "Fan",
    swing_mode: "Up and down",
    swing_horizontal_mode: "Left and right",
    preset_mode: "Preset"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_compact: "Compact",
    title: "Title",
    title_helper: "Left empty, the title shown is the thermostat's name. If a space is set as its content, the title is hidden. With no title and no icon the whole header is hidden, the device's state included.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    entity: "Thermostat",
    current_temperature: "Room's temperature sensor",
    current_temperature_helper: "Left empty, the thermostat's own temperature is shown",
    power: "Power sensor",
    power_helper: "Tells that the device is running when its power is over the limit. Left empty, the thermostat's own word is used.",
    power_limit: "Power limit",
    status: "Entity that replaces the state",
    status_helper: "Its state is shown in place of the device's, such as the reason an automation turned the device off",
    status_normal: "Normal state",
    status_normal_helper: "In this state the device's own state is shown",
    shown: "Details shown",
    part_scale: "Temperature scale",
    part_modes: "Modes",
    part_fan_mode: "Fan",
    part_swing_mode: "Vertical airflow direction",
    part_swing_horizontal_mode: "Horizontal airflow direction",
    part_preset_mode: "Preset",
    current_primary: "Room's temperature as the big number",
    current_primary_helper: "The target temperature is then shown under it",
    choices: "Choices",
    choices_none: "No choices",
    choices_all: "Every choice is already on the card",
    choice_add: "Add a choice",
    choice_name: "Name",
    choice_name_helper: "Left empty, Home Assistant's name is shown",
    choice_icon: "Icon",
    in_order: "The choices are in order",
    in_order_helper: "The card doesn't know all of the names, so it draws no pictures of them. If the choices below go from the slowest to the fastest, from the top down or from left to right, they can be drawn by their order.",
    controls: "Your own controls",
    controls_none: "No controls yet",
    group_controls: "Controls of the group",
    group_controls_none: "No controls yet",
    control_add: "Add a control",
    control_new: "New control",
    control_entity: "Entity",
    control_name: "Name",
    control_icon: "Icon",
    control_read_only: "Only show the state",
    groups: "Groups",
    groups_none: "No groups yet",
    group_add: "Add a group",
    group_name: "Name",
    group_icon: "Icon",
    group_summary: "States shown on the line",
    group_summary_helper: "The group is one line on the card, which ends in the states of these entities",
    count_one: "{count} control",
    count_other: "{count} controls",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Termostaatin ohjauskortti",
    description: "Ilmal\xE4mp\xF6pumpun tai muun termostaatin ohjaus, jossa puhallin ja puhallussuunnat n\xE4kyv\xE4t kuvina ja johon voi lis\xE4t\xE4 omia s\xE4\xE4timi\xE4"
  },
  card: {
    choose: "Valitse termostaatti kortin asetuksista",
    missing: "Termostaattia ei l\xF6ydy",
    missing_short: "Ei l\xF6ydy",
    wrong_kind: "Valittu entiteetti ei ole termostaatti eik\xE4 l\xE4mminvesivaraaja",
    wrong_layout: "Virheellinen layout {layout}. Sen on oltava full tai compact.",
    wrong_list: "Asetuksen {option} on oltava lista",
    assumed: "Viimeksi l\xE4hetetty, laite ei kuittaa",
    current: "L\xE4mp\xF6tila nyt",
    target: "Tavoitel\xE4mp\xF6tila",
    target_temp_low: "Alin tavoitel\xE4mp\xF6tila",
    target_temp_high: "Ylin tavoitel\xE4mp\xF6tila",
    no_target: "Ei tavoitel\xE4mp\xF6tilaa",
    raise: "Nosta tavoitel\xE4mp\xF6tilaa",
    lower: "Laske tavoitel\xE4mp\xF6tilaa",
    mode: "Toimintatila",
    more: "Muut s\xE4\xE4d\xF6t",
    more_of: "Lis\xE4\xE4",
    less_of: "V\xE4henn\xE4",
    press: "Paina",
    close: "Sulje",
    group: "S\xE4\xE4timet",
    group_empty: "Ryhm\xE4ss\xE4 ei ole s\xE4\xE4timi\xE4"
  },
  action: {
    heating: "L\xE4mmitt\xE4\xE4",
    preheating: "Esil\xE4mmitt\xE4\xE4",
    defrosting: "Sulattaa",
    cooling: "J\xE4\xE4hdytt\xE4\xE4",
    drying: "Kuivaa",
    fan: "Puhaltaa",
    running: "K\xE4ynniss\xE4",
    idle: "Toimeton",
    off: "Pois"
  },
  air: {
    fan_mode: "Puhallin",
    swing_mode: "Pystysuunta",
    swing_horizontal_mode: "Sivusuunta",
    preset_mode: "Esiasetus"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n termostaatin nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta koko otsikkorivi piilotetaan, my\xF6s laitteen tila.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    entity: "Termostaatti",
    current_temperature: "Huoneen l\xE4mp\xF6tila-anturi",
    current_temperature_helper: "Tyhj\xE4n\xE4 n\xE4ytet\xE4\xE4n termostaatin oma l\xE4mp\xF6tila",
    power: "Tehoanturi",
    power_helper: "Kertoo laitteen k\xE4yv\xE4n, kun teho ylitt\xE4\xE4 rajan. Tyhj\xE4n\xE4 k\xE4ytet\xE4\xE4n termostaatin omaa tietoa.",
    power_limit: "Tehoraja",
    status: "Tilan korvaava entiteetti",
    status_helper: "Sen tila n\xE4ytet\xE4\xE4n laitteen tilan paikalla, esim. syy siihen, miksi automaatio on sammuttanut laitteen",
    status_normal: "Normaali tila",
    status_normal_helper: "T\xE4ss\xE4 tilassa n\xE4ytet\xE4\xE4n laitteen oma tila",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    part_scale: "L\xE4mp\xF6tila-asteikko",
    part_modes: "Toimintatilat",
    part_fan_mode: "Puhallin",
    part_swing_mode: "Puhalluksen pystysuuntaus",
    part_swing_horizontal_mode: "Puhalluksen sivusuuntaus",
    part_preset_mode: "Esiasetus",
    current_primary: "Huoneen l\xE4mp\xF6tila isona lukuna",
    current_primary_helper: "Tavoitel\xE4mp\xF6tila n\xE4ytet\xE4\xE4n silloin sen alla",
    choices: "Vaihtoehdot",
    choices_none: "Ei vaihtoehtoja",
    choices_all: "Kaikki vaihtoehdot ovat jo kortilla",
    choice_add: "Lis\xE4\xE4 vaihtoehto",
    choice_name: "Nimi",
    choice_name_helper: "Tyhj\xE4n\xE4 n\xE4ytet\xE4\xE4n Home Assistantin nimi",
    choice_icon: "Kuvake",
    in_order: "Vaihtoehdot ovat j\xE4rjestyksess\xE4",
    in_order_helper: "Kortti ei tunnista kaikkia nimi\xE4, joten se ei piirr\xE4 niist\xE4 kuvia. Jos vaihtoehdot ovat alla j\xE4rjestyksess\xE4 hitaimmasta nopeimpaan, ylh\xE4\xE4lt\xE4 alas tai vasemmalta oikealle, kuvat voidaan piirt\xE4\xE4 j\xE4rjestyksen mukaan.",
    controls: "Omat s\xE4\xE4timet",
    controls_none: "Ei viel\xE4 s\xE4\xE4timi\xE4",
    group_controls: "Ryhm\xE4n s\xE4\xE4timet",
    group_controls_none: "Ei viel\xE4 s\xE4\xE4timi\xE4",
    control_add: "Lis\xE4\xE4 s\xE4\xE4din",
    control_new: "Uusi s\xE4\xE4din",
    control_entity: "Entiteetti",
    control_name: "Nimi",
    control_icon: "Kuvake",
    control_read_only: "N\xE4yt\xE4 vain tila",
    groups: "Ryhm\xE4t",
    groups_none: "Ei viel\xE4 ryhmi\xE4",
    group_add: "Lis\xE4\xE4 ryhm\xE4",
    group_name: "Nimi",
    group_icon: "Kuvake",
    group_summary: "Rivill\xE4 n\xE4ytett\xE4v\xE4t tilat",
    group_summary_helper: "Ryhm\xE4 on kortilla yhten\xE4 rivin\xE4, jonka lopussa n\xE4kyv\xE4t n\xE4iden entiteettien tilat",
    count_one: "{count} s\xE4\xE4din",
    count_other: "{count} s\xE4\xE4dint\xE4",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var lookSwitch = /* @__PURE__ */ (() => i`
    .look-switch {
        position: relative;
        flex: none;
        width: 36px;
        height: 20px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
        cursor: pointer;
        transition: background-color 0.2s ease;
    }

    .look-switch::before {
        content: "";
        position: absolute;
        top: 3px;
        inset-inline-start: 3px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        transition:
            inset-inline-start 0.2s ease,
            background-color 0.2s ease;
    }

    /* A finger's worth of room around it, which takes none in the layout. */
    .look-switch::after {
        content: "";
        position: absolute;
        inset: -10px -6px;
    }

    .look-switch.on {
        background: color-mix(in srgb, var(--success-color, #43a047) 35%, transparent);
    }

    .look-switch.on::before {
        inset-inline-start: 19px;
        background: var(--success-color, #43a047);
    }

    .look-switch:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .look-switch:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-switch:not(:disabled):hover::before {
            background: var(--primary-text-color);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-switch,
        .look-switch::before {
            transition: none;
        }
    }
`)();
function slideSwitch(on, name, turn) {
  return b2`<button
        type="button"
        role="switch"
        class="look-switch ${on ? "on" : ""}"
        aria-checked=${on ? "true" : "false"}
        aria-label=${name}
        title=${name}
        ?disabled=${on === void 0}
        @click=${turn}
    ></button>`;
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const height = dialog.offsetHeight;
  const top = box.top + height <= window.innerHeight - DIALOG_EDGE_PX ? box.top : box.bottom - height;
  dialog.style.top = `${Math.max(top, DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/places.ts
var KNOWN = {
  fan_mode: {
    silent: 0,
    quiet: 0,
    lowest: 1,
    low: 2,
    lowmid: 3,
    midlow: 3,
    lowmedium: 3,
    mediumlow: 3,
    mid: 4,
    middle: 4,
    medium: 4,
    highmid: 5,
    midhigh: 5,
    highmedium: 5,
    mediumhigh: 5,
    high: 6,
    highest: 7,
    turbo: 8,
    max: 8
  },
  swing_mode: {
    highest: 0,
    up: 0,
    top: 0,
    high: 1,
    upmid: 1,
    upper: 1,
    mid: 2,
    middle: 2,
    low: 3,
    downmid: 3,
    lower: 3,
    lowest: 4,
    down: 4,
    bottom: 4
  },
  swing_horizontal_mode: {
    farleft: 0,
    left: 1,
    leftmid: 2,
    midleft: 2,
    centerleft: 2,
    mid: 3,
    middle: 3,
    center: 3,
    rightmid: 4,
    midright: 4,
    centerright: 4,
    right: 5,
    farright: 6
  }
};
var plain = (name) => name.toLowerCase().replace(/[\s_-]/g, "");
function special(control, name) {
  if (name === "auto") return { kind: "auto" };
  if (name === "off") return { kind: "off" };
  return control !== "fan_mode" && (name === "swing" || name === "on") ? { kind: "swing" } : void 0;
}
function placesOf(control, names, inOrder = false) {
  const places = /* @__PURE__ */ new Map();
  const positions = [];
  for (const name of names) {
    const key = plain(name);
    const place = special(control, key);
    if (place) {
      places.set(name, place);
      continue;
    }
    const numbered = control === "fan_mode" && /^\d+$/.test(key) ? Number(key) : void 0;
    const at = inOrder ? positions.length : KNOWN[control][key] ?? numbered;
    if (at === void 0) return void 0;
    positions.push({ name, at });
  }
  if (new Set(positions.map(({ at }) => at)).size !== positions.length) return void 0;
  if (!inOrder && new Set(positions.map(({ name }) => /^\d+$/.test(plain(name)))).size > 1) return void 0;
  positions.sort((a3, b3) => a3.at - b3.at);
  positions.forEach(({ name }, index) => places.set(name, { kind: "at", index, count: positions.length }));
  return places;
}

// src/types.ts
var LAYOUTS = ["full", "compact"];
var ICON_MODES = ["auto", "custom"];
var AIR = ["fan_mode", "swing_mode", "swing_horizontal_mode", "preset_mode"];
var CHOICE_OPTIONS = {
  fan_mode: "fan_modes",
  swing_mode: "swing_modes",
  swing_horizontal_mode: "swing_horizontal_modes",
  preset_mode: "preset_modes"
};
var PARTS = ["scale", "modes", ...AIR];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
function controlsOf(controls) {
  return (controls ?? []).map((control) => typeof control === "string" ? { entity: control } : control);
}
function choicesOf(choices) {
  return choices.map((choice) => typeof choice === "object" ? choice : { value: String(choice) });
}

// src/editor.ts
var optionOf = (chooser) => chooser === "modes" ? "modes" : CHOICE_OPTIONS[chooser];
var CHOICES = ["modes", ...Object.values(CHOICE_OPTIONS)];
var TYPED = ["title", "power_limit", "name"];
function entityChoices(entity, chooser) {
  if (!entity) return [];
  const climate = domainOf(entity.entity_id) === "climate";
  const has = entity.attributes[chooser === "modes" ? climate ? "hvac_modes" : "operation_list" : `${chooser}s`];
  return Array.isArray(has) ? has.map(String) : [];
}
function tidy(value) {
  const kept = Object.entries(value).filter(
    ([, field]) => field !== void 0 && field !== null && field !== "" && field !== false && !(Array.isArray(field) && !field.length)
  );
  return Object.fromEntries(kept);
}
var replaced = (items, index, item) => items.map((one, i5) => i5 === index ? item : one);
function short(item, key) {
  const kept = tidy(item);
  return Object.keys(kept).length === 1 && kept[key] ? String(kept[key]) : { [key]: item[key] ?? "", ...kept };
}
function withChoices(config, chooser, all, choices) {
  const next = { ...config };
  const kept = choices.map((choice) => short(choice, "value"));
  if (JSON.stringify(kept) === JSON.stringify(all)) delete next[optionOf(chooser)];
  else next[optionOf(chooser)] = kept;
  return next;
}
function tidyConfig(value) {
  const config = { ...value };
  if (config.layout === LAYOUTS[0]) delete config.layout;
  if (config.icon_mode === ICON_MODES[0]) {
    delete config.icon_mode;
    delete config.icon;
  }
  if (config.icon_color !== false) delete config.icon_color;
  if (!config.current_primary) delete config.current_primary;
  if (!config.power || config.power_limit === DEFAULT_POWER_LIMIT) delete config.power_limit;
  if (!config.status) delete config.status_normal;
  for (const key of Object.keys(config)) {
    const field = config[key];
    if (key === "title" && field === "") continue;
    if (CHOICES.includes(key) && Array.isArray(field)) continue;
    if (field === void 0 || field === null || field === "" || Array.isArray(field) && !field.length) delete config[key];
  }
  return config;
}
function partsOffered(config, entity) {
  return PARTS.filter((part) => part === "scale" ? config.layout !== "compact" : !entity || entityChoices(entity, part).length > 0);
}
var ThermostatControlCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:thermostat-control-card" };
    this.open = {};
    this.typing = new Typing(this, () => this.send());
    this.text = (key) => translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
  }
  setConfig(config) {
    this.config = { ...config };
  }
  entity() {
    return this.config.entity ? this.hass?.states[this.config.entity] : void 0;
  }
  render() {
    if (!this.hass) return A;
    const { config } = this;
    const entity = this.entity();
    const offered = partsOffered(config, entity);
    const shown = shownOf(offered, config.hide);
    const custom = iconModeOf(config) === "custom";
    const sensor = (device_class) => ({ entity: { filter: { domain: "sensor", device_class } } });
    const schema = [
      layoutField(LAYOUTS, this.text),
      { name: "title", selector: { text: {} } },
      dropdown("icon_mode", ICON_MODES, this.text),
      ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
      ...custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }],
      { name: "entity", required: true, selector: { entity: { filter: { domain: ["climate", "water_heater"] } } } },
      { name: "current_temperature", selector: sensor("temperature") },
      { name: "power", selector: sensor("power") },
      ...config.power ? [{ name: "power_limit", required: true, selector: { number: { min: 0, mode: "box", unit_of_measurement: "W" } } }] : [],
      { name: "status", selector: { entity: {} } },
      ...config.status ? [{ name: "status_normal", selector: { state: { entity_id: config.status } } }] : [],
      shownField(offered, (part) => this.text(`editor.part_${part}`)),
      ...config.layout === "compact" ? [] : [{ name: "current_primary", selector: { boolean: {} } }]
    ];
    const choosers = shown.filter((part) => part !== "scale" && entityChoices(entity, part).length > 0);
    return b2`${this.form(
      {
        ...config,
        layout: config.layout ?? LAYOUTS[0],
        icon_mode: iconModeOf(config),
        icon_color: config.icon_color ?? true,
        power_limit: config.power_limit ?? DEFAULT_POWER_LIMIT,
        shown
      },
      schema,
      (value) => this.setTop(value, offered)
    )}
        ${choosers.map((chooser) => this.choicesPanel(chooser, entity))} ${this.controlList(void 0)} ${this.groupList()}`;
  }
  form(data, schema, changed, prefix = "") {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${(entry) => this.text(`editor.${prefix}${entry.name}`)}
            .computeHelper=${(entry) => helperOf(this.text, `${prefix}${entry.name}`)}
            @value-changed=${(event) => {
      event.stopPropagation();
      changed(event.detail.value);
    }}
        ></ha-form>`;
  }
  setTop(value, offered) {
    const { shown, ...rest } = value;
    const next = tidyConfig({ ...rest, hide: hiddenOf(PARTS, offered, shown ?? offered, this.config.hide) });
    if (this.config.entity && next.entity !== this.config.entity) {
      for (const chooser of ["modes", ...AIR]) delete next[optionOf(chooser)];
      delete next.in_order;
      this.open = {};
    }
    this.commit(next, typedOnly(next, this.config, TYPED));
  }
  /* Choices */
  choiceName(entity, chooser, value) {
    const name = chooser === "modes" ? this.hass?.formatEntityState?.(entity, value) : this.hass?.formatEntityAttributeValue?.(entity, chooser, value);
    return name ?? value;
  }
  /** A part's choices in their order, each with a name and an icon of its own, and the ones left out to add back. */
  choicesPanel(chooser, entity) {
    const all = entityChoices(entity, chooser);
    const stored = this.config[optionOf(chooser)];
    const choices = stored ? choicesOf(stored) : all.map((value) => ({ value }));
    const left = all.filter((value) => !choices.some((choice) => choice.value === value));
    const set = (next, typed = false) => this.commit(withChoices(this.config, chooser, all, next), typed);
    const inOrder = chooser !== "modes" && (this.config.in_order?.includes(chooser) ?? false);
    const asks = chooser !== "modes" && chooser !== "preset_mode" && (inOrder || !placesOf(chooser, all));
    const rows = choices.map((choice, index) => ({
      icon: choice.icon || "mdi:circle-medium",
      title: choice.name || this.choiceName(entity, chooser, choice.value),
      ...this.opening(chooser, index),
      tools: this.tools(chooser, index, choices, set),
      form: () => this.form(
        choice,
        [
          { name: "name", selector: { text: {} } },
          { name: "icon", selector: { icon: {} } }
        ],
        (value) => {
          const next = { ...value, value: choice.value };
          set(replaced(choices, index, next), typedOnly(next, choice, TYPED));
        },
        "choice_"
      )
    }));
    const adding = this.adding === chooser;
    return b2`<ha-expansion-panel outlined .header=${this.text(`editor.part_${chooser}`)}>
            ${asks ? this.form({ in_order: inOrder }, [{ name: "in_order", selector: { boolean: {} } }], () => this.flipOrder(chooser)) : A}
            ${editorList(
      rows,
      { heading: this.text("editor.choices"), none: this.text("editor.choices_none"), add: this.text("editor.choice_add") },
      () => this.adding = adding ? void 0 : chooser,
      {
        adding,
        after: !adding ? A : left.length ? b2`<div class="look-pills">
                                ${left.map(
          (value) => b2`<button class="look-pill" @click=${() => set([...choices, { value }])}>
                                            ${this.choiceName(entity, chooser, value)}
                                        </button>`
        )}
                            </div>` : b2`<div class="editor-none">${this.text("editor.choices_all")}</div>`
      }
    )}
        </ha-expansion-panel>`;
  }
  flipOrder(air) {
    const before = this.config.in_order ?? [];
    const in_order = before.includes(air) ? before.filter((one) => one !== air) : [...before, air];
    this.commit(tidyConfig({ ...this.config, in_order }), false);
  }
  /* The user's own controls and the groups */
  controls(group) {
    return controlsOf(group === void 0 ? this.config.controls : this.config.groups?.[group]?.controls);
  }
  setControls(group, controls, typed = false) {
    const kept = controls.map((control) => short(control, "entity"));
    if (group === void 0) this.commit(tidyConfig({ ...this.config, controls: kept }), typed);
    else this.setGroup(group, { ...this.config.groups[group], controls: kept }, typed);
  }
  setGroup(index, group, typed) {
    this.commit({ ...this.config, groups: replaced(this.config.groups, index, tidy(group)) }, typed);
  }
  /** The controls on the card itself, or those of a group. */
  controlList(group) {
    const list = group === void 0 ? "controls" : "group_controls";
    const controls = this.controls(group);
    const set = (next, typed = false) => this.setControls(group, next, typed);
    const rows = controls.map((control, index) => {
      const entity = this.hass.states[control.entity];
      const own = entity && (this.hass.formatEntityName?.(entity, [{ type: "entity" }]) || entity.attributes.friendly_name);
      const tools = this.tools(list, index, controls, set);
      return {
        icon: control.icon || entity?.attributes.icon || "mdi:gesture-tap-button",
        title: control.name || String(own || control.entity || this.text("editor.control_new")),
        sub: control.entity,
        ...this.opening(list, index),
        tools: group === void 0 ? tools : A,
        form: () => b2`${this.form(
          control,
          [
            { name: "entity", required: true, selector: { entity: {} } },
            { name: "name", selector: { text: {} } },
            { name: "icon", selector: { icon: {} } },
            // Only what could do something else is asked.
            ...kindOf({ ...control, read_only: false }) === "value" ? [] : [{ name: "read_only", selector: { boolean: {} } }]
          ],
          (value) => {
            const next = value;
            set(replaced(controls, index, next), typedOnly(next, control, TYPED));
          },
          "control_"
        )}${group === void 0 ? A : b2`<div class="tools">${tools}</div>`}`
      };
    });
    return editorList(
      rows,
      {
        heading: this.text(`editor.${list}`),
        none: this.text(`editor.${list}_none`),
        add: this.text("editor.control_add")
      },
      () => {
        this.open = { ...this.open, [list]: controls.length };
        set([...controls, { entity: "" }]);
      },
      { nested: group !== void 0 }
    );
  }
  groupList() {
    const groups = this.config.groups ?? [];
    const set = (next) => this.commit(tidyConfig({ ...this.config, groups: next }), false);
    const rows = groups.map((group, index) => {
      const count = group.controls?.length ?? 0;
      return {
        icon: group.icon || "mdi:tune-variant",
        title: group.name || this.text("card.group"),
        sub: this.text(count === 1 ? "editor.count_one" : "editor.count_other").replace("{count}", String(count)),
        ...this.opening("groups", index),
        tools: this.tools("groups", index, groups, set),
        form: () => b2`${this.form(
          group,
          [
            { name: "name", selector: { text: {} } },
            { name: "icon", selector: { icon: {} } },
            { name: "summary", selector: { entity: { multiple: true } } }
          ],
          (value) => this.setGroup(index, value, typedOnly(value, group, TYPED)),
          "group_"
        )}${this.controlList(index)}`
      };
    });
    return editorList(
      rows,
      { heading: this.text("editor.groups"), none: this.text("editor.groups_none"), add: this.text("editor.group_add") },
      () => {
        this.open = { ...this.open, groups: groups.length, group_controls: void 0 };
        set([...groups, {}]);
      }
    );
  }
  /* Lists */
  opening(list, index) {
    const open = this.open[list] === index;
    return {
      open,
      // Another group's controls are other ones, so none of them is open.
      toggle: () => this.open = {
        ...this.open,
        [list]: open ? void 0 : index,
        ...list === "groups" ? { group_controls: void 0 } : {}
      }
    };
  }
  tools(list, index, items, set) {
    return editorTools(
      index,
      items.length,
      { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
      (by) => {
        const next = [...items];
        [next[index], next[index + by]] = [next[index + by], next[index]];
        if (this.open[list] === index) this.open = { ...this.open, [list]: index + by };
        else if (this.open[list] === index + by) this.open = { ...this.open, [list]: index };
        set(next);
      },
      () => {
        const open = this.open[list];
        const after = open === void 0 || open === index ? void 0 : open > index ? open - 1 : open;
        this.open = { ...this.open, [list]: after };
        set(items.filter((_2, i5) => i5 !== index));
      }
    );
  }
  commit(config, typed) {
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { bubbles: true, composed: true, detail: { config: this.config } }));
  }
};
ThermostatControlCardEditor.styles = [
  editorListStyle,
  lookPills,
  i`
            ha-expansion-panel {
                display: block;
                margin: 8px 0;
                --expansion-panel-content-padding: 0 12px;
            }

            .look-pills {
                margin-top: 8px;
            }

            .tools {
                display: flex;
                justify-content: flex-end;
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], ThermostatControlCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], ThermostatControlCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], ThermostatControlCardEditor.prototype, "open", 2);
__decorateClass([
  r5()
], ThermostatControlCardEditor.prototype, "adding", 2);
ThermostatControlCardEditor = __decorateClass([
  t3("thermostat-control-card-editor")
], ThermostatControlCardEditor);

// src/format.ts
function numberLocale({ language, number_format }) {
  switch (number_format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return void 0;
    default:
      return language;
  }
}
var made = /* @__PURE__ */ new Map();
function formatNumber(format, value, least, most, grouped = true) {
  const key = [format.language, format.number_format, least, most, grouped].join("|");
  let formatter = made.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(numberLocale(format), {
      minimumFractionDigits: least,
      maximumFractionDigits: most,
      useGrouping: grouped && format.number_format !== "none" ? void 0 : false
    });
    made.set(key, formatter);
  }
  return formatter.format(value);
}
function readNumber(format, typed) {
  const text = typed.replace(/[\s'\u2019]/g, "").replace("\u2212", "-");
  const parts = new Intl.NumberFormat(numberLocale(format), { useGrouping: format.number_format !== "none" }).formatToParts(1e6);
  const group = parts.find(({ type }) => type === "group")?.value ?? "";
  const grouped = /^[.,]$/.test(group) && new RegExp(`^-?[1-9]\\d{0,2}([${group}]\\d{3})+(?!\\d)`).test(text);
  return numberOf((grouped ? text.replaceAll(group, "") : text).replace(",", "."));
}

// src/icons.ts
var MODE_ICONS = {
  off: "mdi:power",
  heat: "mdi:fire",
  cool: "mdi:snowflake",
  heat_cool: "mdi:sun-snowflake-variant",
  auto: "mdi:thermostat-auto",
  dry: "mdi:water-percent",
  fan_only: "mdi:fan"
};
var asked = /* @__PURE__ */ new Map();
function ask(hass, category, integration) {
  const key = `${category}.${integration}`;
  let answer = asked.get(key);
  if (!answer) {
    answer = hass.callWS({ type: "frontend/get_icons", category, integration }).then(
      ({ resources }) => resources
    );
    answer.catch(() => asked.delete(key));
    asked.set(key, answer);
  }
  return answer;
}
var modeIcon = (mode) => MODE_ICONS[mode];
async function readIcons(hass, entity) {
  const domain = domainOf(entity.entity_id);
  const entry = hass.entities?.[entity.entity_id];
  const read2 = async (category, integration) => hass.callWS && integration ? ask(hass, category, integration).catch(() => void 0) : void 0;
  const [own, general] = await Promise.all([read2("entity", entry?.platform), read2("entity_component", domain)]);
  const ownIcons = entry?.translation_key ? own?.[entry.platform]?.[domain]?.[entry.translation_key] : void 0;
  const generalIcons = general?.[domain]?._;
  return (attribute, value) => {
    const [mine, common] = [ownIcons, generalIcons].map((icons) => icons?.state_attributes?.[attribute]);
    return mine?.state?.[value] ?? common?.state?.[value] ?? mine?.default ?? common?.default;
  };
}

// src/size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var BORDER_PX = 2;
var HEADER_PX = 32;
var SUB_PX = 14;
var FULL = { pad: 16, number: 68, scale: 42, modes: 42, air: 58, tile: 30, group: 40 };
var COMPACT = { pad: 12, line: 36 };
var GAP = { number: 6, scale: 2, part: 8, tile: 6, line: 10 };
function heightOf(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function pixelsOf(parts) {
  const header = parts.header ? HEADER_PX + SUB_PX : 0;
  if (parts.layout === "compact") {
    return BORDER_PX + 2 * COMPACT.pad + (header ? header - SUB_PX + GAP.line : 0) + COMPACT.line;
  }
  const lines = Math.ceil(parts.tiles / 2);
  return BORDER_PX + 2 * FULL.pad + header + GAP.number + FULL.number + (parts.scale ? GAP.scale + FULL.scale : 0) + (parts.modes ? GAP.part + FULL.modes : 0) + (parts.air ? GAP.part + FULL.air : 0) + (lines ? GAP.part + lines * FULL.tile + (lines - 1) * GAP.tile : 0) + parts.groups * (GAP.part + FULL.group);
}
function rowsOf(parts) {
  return Math.ceil((pixelsOf(parts) + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX));
}

// src/styles.ts
var styles = [
  lookHeader,
  lookMessage,
  lookScroll,
  lookDialog,
  lookSwitch,
  i`
        :host {
            display: block;
            height: 100%;
            --tint: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            --lit: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }

        ha-card {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            padding: 16px;
            transition: none;
            --look-pad: 16px;
        }

        :host(.narrow) ha-card,
        ha-card.compact {
            padding-inline: 12px;
            --look-pad: 12px;
        }

        ha-card.compact {
            padding-block: 12px;
        }

        button,
        select,
        input {
            font: inherit;
            color: inherit;
        }

        button {
            border: 0;
            background: none;
            padding: 0;
            cursor: pointer;
        }

        button:disabled {
            cursor: default;
            opacity: 0.4;
        }

        ha-icon,
        ha-state-icon {
            flex: none;
            display: flex;
            line-height: 0;
        }

        :is(button, select, input, .handle):focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        .group:focus-visible {
            outline-offset: -2px;
        }

        .name {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .pill {
            flex: none;
            max-width: 50%;
            box-sizing: border-box;
            padding: 0 8px;
            border-radius: 999px;
            font-size: 12px;
            line-height: 18px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--tone);
            background: color-mix(in srgb, var(--tone) 15%, transparent);
        }

        .reading {
            flex: none;
            font-size: 24px;
            line-height: 30px;
            white-space: nowrap;
        }

        .reading small {
            font-size: 13px;
            color: var(--secondary-text-color);
        }

        .sub {
            height: 16px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .sub.warns {
            color: var(--warning-color, #ffa600);
        }

        .dim {
            opacity: 0.45;
        }

        /* What whole rows leave over goes into the gaps, each growing by up to 12 px, and the rest above and below. */
        .body {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }

        .body > * {
            flex: none;
        }

        .body > i {
            flex: 1 0 8px;
            max-height: 20px;
        }

        .body > i:first-child {
            flex-basis: 6px;
            max-height: 18px;
        }

        .numbers {
            height: 68px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .round {
            flex: none;
            width: 44px;
            height: 44px;
            display: grid;
            place-items: center;
            border-radius: 50%;
            border: 1px solid var(--divider-color);
            --mdc-icon-size: 22px;
        }

        .number {
            min-width: 0;
            text-align: center;
        }

        .big {
            display: flex;
            justify-content: center;
            align-items: flex-start;
            gap: 2px;
            font-size: 52px;
            line-height: 52px;
            letter-spacing: -1px;
            white-space: nowrap;
        }

        .big small {
            font-size: 16px;
            line-height: 26px;
            letter-spacing: 0;
            color: var(--secondary-text-color);
            /* As wide as nothing, so the number itself is in the middle. */
            width: 0;
        }

        .big.two {
            font-size: 34px;
            gap: 12px;
        }

        .pick {
            letter-spacing: inherit;
            color: var(--secondary-text-color);
            border-radius: 8px;
        }

        .pick.on {
            color: var(--primary-text-color);
            box-shadow: inset 0 -2px var(--mode);
            border-radius: 0;
        }

        .under {
            height: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
            font-size: 13px;
            line-height: 16px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 14px;
        }

        /* A small line, so its two numbers take a tap from a little over themselves too. */
        .under .pick {
            position: relative;
        }

        .under .pick::after {
            content: "";
            position: absolute;
            inset: -8px -4px 0;
        }

        .under .pick + .pick {
            margin-inline-start: 5px;
        }

        .scale {
            position: relative;
            height: 42px;
            margin-top: 2px;
            padding: 0 11px;
            cursor: pointer;
            touch-action: pan-y;
            user-select: none;
        }

        .scale.still {
            pointer-events: none;
        }

        .bed,
        .stretch {
            position: absolute;
            top: 8px;
            height: 8px;
            border-radius: 4px;
        }

        .bed {
            inset-inline: 0;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }

        .track {
            position: relative;
            height: 100%;
        }

        .stretch {
            background: var(--mode);
        }

        .now {
            position: absolute;
            top: 2px;
            width: 2px;
            height: 20px;
            margin-inline-start: -1px;
            border-radius: 1px;
            background: var(--primary-text-color);
        }

        .handle {
            position: absolute;
            top: 1px;
            box-sizing: border-box;
            width: 22px;
            height: 22px;
            margin-inline-start: -11px;
            border-radius: 50%;
            background: var(--card-background-color, #fff);
            border: 5px solid var(--mode);
        }

        .stretch,
        .now,
        .handle {
            transition:
                left 0.6s ease-out,
                width 0.6s ease-out,
                background-color 0.6s ease-out,
                border-color 0.6s ease-out;
        }

        .dragging :is(.stretch, .now, .handle) {
            transition: none;
        }

        .tick {
            position: absolute;
            top: 27px;
            transform: translateX(-50%);
            font-size: 10.5px;
            line-height: 15px;
            color: var(--secondary-text-color);
            pointer-events: none;
        }

        .modes {
            box-sizing: border-box;
            height: 42px;
            display: flex;
            gap: 3px;
            padding: 3px;
            border-radius: 10px;
            background: var(--tint);
        }

        .modes button {
            flex: 1 1 0;
            min-width: 30px;
            height: 36px;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            padding: 0 4px;
            overflow: hidden;
            border-radius: 8px;
            font-size: 12px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            --mdc-icon-size: 18px;
        }

        .modes .on {
            color: var(--tone);
            font-weight: 500;
            background: color-mix(in srgb, var(--tone) 14%, transparent);
        }

        .modes:not(.named) .on {
            flex: 0 1 auto;
            padding-inline: 10px;
        }

        .label {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        /* Out of the way but laid out, so it can still be measured. */
        .modes:not(.named) button:not(.on) .label {
            position: absolute;
            visibility: hidden;
        }

        .modes button:focus-visible {
            outline-offset: -2px;
        }

        .air {
            display: grid;
            grid-auto-flow: column;
            grid-auto-columns: minmax(0, 1fr);
            gap: 6px;
        }

        .tile {
            box-sizing: border-box;
            height: 58px;
            min-width: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            padding: 0 4px;
            border-radius: 10px;
            font-size: 11px;
            line-height: 14px;
            background: var(--tint);
        }

        .value,
        .what {
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .what {
            color: var(--secondary-text-color);
        }

        .picture {
            flex: none;
            width: 45px;
            height: 27px;
            color: var(--state-icon-color, var(--secondary-text-color));
            justify-content: center;
            align-items: center;
            --mdc-icon-size: 24px;
        }

        .picture :is(.unit, .detail, .vane) {
            fill: none;
            stroke: currentColor;
            stroke-width: 1.5;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .picture .unit {
            fill: color-mix(in srgb, currentColor 14%, transparent);
        }

        .picture .detail {
            stroke-width: 1.2;
        }

        .picture .vane {
            stroke-width: 2.4;
        }

        .picture .faint {
            opacity: 0.45;
        }

        .bar {
            fill: currentColor;
            opacity: 0.22;
        }

        .bar.lit {
            opacity: 1;
        }

        .auto {
            font-size: 9px;
            font-weight: 700;
            fill: currentColor;
        }

        .controls {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 6px;
        }

        .control {
            box-sizing: border-box;
            height: 30px;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 0 9px 0 7px;
            border-radius: 8px;
            border: 1px solid var(--divider-color);
            font-size: 12px;
            line-height: 16px;
            text-align: start;
            --mdc-icon-size: 16px;
        }

        .control.kind-value {
            border-color: transparent;
            background: var(--tint);
        }

        .control > :is(ha-icon, ha-state-icon),
        .group > ha-icon:not(.chevron),
        .row > :is(ha-icon, ha-state-icon) {
            color: var(--state-icon-color, var(--secondary-text-color));
        }

        .control.on {
            border-color: color-mix(in srgb, var(--primary-color) 60%, transparent);
            background: color-mix(in srgb, var(--primary-color) 12%, transparent);
        }

        .control.on > :is(ha-icon, ha-state-icon) {
            color: var(--primary-color);
        }

        .control.kind-button:active:not(:disabled) {
            background: color-mix(in srgb, var(--primary-color) 25%, transparent);
        }

        .control-name {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            text-align: start;
        }

        .control b {
            flex: none;
            max-width: 65%;
            text-align: end;
            font-weight: 500;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .group {
            box-sizing: border-box;
            width: 100%;
            height: 40px;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 0 6px 0 10px;
            border-radius: 10px;
            font-size: 13px;
            background: var(--tint);
            --mdc-icon-size: 18px;
        }

        .group .control-name {
            flex: 0 1 auto;
        }

        .summary {
            flex: 1 1 0;
            min-width: 40%;
            text-align: end;
            font-size: 12px;
            color: var(--secondary-text-color);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .chevron {
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }

        .line {
            height: 36px;
            margin-top: auto;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .line .round {
            width: 36px;
            height: 36px;
            --mdc-icon-size: 18px;
        }

        .target {
            flex: none;
            min-width: 60px;
            text-align: center;
            font-size: 24px;
            line-height: 30px;
            white-space: nowrap;
        }

        .target.two {
            display: flex;
            gap: 8px;
            font-size: 17px;
        }

        .more {
            flex: 1 1 0;
            min-width: 0;
            height: 36px;
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 0 6px 0 10px;
            overflow: hidden;
            border-radius: 10px;
            font-size: 12px;
            background: var(--tint);
        }

        .more .mode {
            flex: none;
            margin-inline-end: auto;
            display: flex;
            align-items: center;
            gap: 5px;
            color: var(--mode);
            --mdc-icon-size: 18px;
        }

        .mode-name {
            white-space: nowrap;
        }

        .more .picture {
            width: 37px;
            height: 22px;
        }

        .more .out {
            display: none;
        }

        .look-dialog {
            padding: 0;
        }

        .dialog-head {
            flex: none;
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 40px;
            padding: 8px 8px 0 16px;
            font-size: 14px;
            font-weight: 500;
        }

        .dialog-head span {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .close {
            flex: none;
            width: 40px;
            height: 40px;
            display: grid;
            place-items: center;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
        }

        .dialog-body {
            --look-pad: 16px;
            /* Scrolling clips what is outside the padding, which a focus ring reaches into by 3 px. */
            margin: 2px 0 12px 12px;
            margin-inline-end: calc(16px - var(--look-before-bar) - var(--look-bar, 0px));
            padding-block: 4px;
            padding-inline-start: 4px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .dialog-body > * {
            flex: none;
        }

        .choices {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 6px;
        }

        .tile.word {
            height: 40px;
            font-size: 12px;
        }

        .choices .on {
            color: var(--mode);
            font-weight: 500;
            background: color-mix(in srgb, var(--mode) 14%, transparent);
        }

        .choices .on .picture {
            color: var(--mode);
        }

        .panel {
            padding: 8px 10px;
            border-radius: 10px;
            background: var(--tint);
        }

        .panel-name {
            font-size: 14px;
            line-height: 20px;
            font-weight: 600;
        }

        .row {
            min-height: 40px;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            --mdc-icon-size: 18px;
        }

        .row-value {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 500;
        }

        .row + .row {
            border-top: 1px solid var(--divider-color);
        }

        .gone {
            flex: none;
            color: var(--secondary-text-color);
        }

        .press,
        .field {
            flex: none;
            box-sizing: border-box;
            height: 28px;
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            padding: 0 8px;
            font-size: 12px;
            background: var(--card-background-color, #fff);
        }

        .press {
            border-radius: 999px;
            padding: 0 12px;
        }

        select.field,
        .field.text {
            max-width: 55%;
        }

        .stepper {
            flex: none;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .stepper small {
            font-size: 12px;
            color: var(--secondary-text-color);
        }

        .round.small {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            --mdc-icon-size: 18px;
        }

        .number-field {
            height: 32px;
            width: 56px;
            text-align: end;
        }

        @media (hover: hover) {
            .round:not(:disabled):hover,
            .control:not(.kind-value, :disabled):hover,
            .field:hover,
            .press:hover {
                border-color: var(--secondary-text-color);
            }

            .modes button:not(.on, :disabled):hover,
            .close:hover,
            .group:hover .chevron,
            .more:hover .chevron {
                color: var(--primary-text-color);
            }

            .tile:not(.on, :disabled):hover,
            button.control.kind-value:hover,
            .group:hover,
            .more:hover,
            .close:hover {
                background: var(--lit);
            }

            .scale:not(.still):hover .bed {
                background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
            }

            .pick:hover {
                color: var(--primary-text-color);
            }

            .row button.control-name:hover {
                text-decoration: underline;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .stretch,
            .now,
            .handle {
                transition: none;
            }
        }
    `
];

// src/thermostat-control-card.ts
console.info(
  `%c  THERMOSTAT-CONTROL-CARD 
%c  ${CARD_VERSION}     `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "thermostat-control-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/thermostat-control-card",
  preview: true
});
var DOMAINS = ["climate", "water_heater"];
var LISTS = ["hide", "in_order", "groups", "modes", ...Object.values(CHOICE_OPTIONS)];
var TOUCH_SLACK_PX = 6;
var ThermostatControlCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.views = [];
    this.chosen = "target_temp_low";
    /** Changes shown as made until the entity reports them, by the entity and the attribute. */
    this.pending = /* @__PURE__ */ new Map();
    this.numberTimers = /* @__PURE__ */ new Map();
    this.resizes = new ResizeObserver(() => this.fit());
    this.scaleDown = (event) => {
      const entity = this.entity();
      if (!entity || event.button > 0 || !usable(entity)) return;
      const targets = this.targets(entity);
      if (!Object.keys(targets).length) return;
      const handle = this.handleFor(targets, this.valueAt(event, limitsOf(entity, this.unit())));
      const scale = event.currentTarget;
      scale.setPointerCapture?.(event.pointerId);
      this.drag = { handle, pointer: event.pointerId, x: event.clientX, moving: event.pointerType !== "touch", targets };
      if (this.drag.moving) this.scaleMove(event);
    };
    this.scaleMove = (event) => {
      const entity = this.entity();
      const drag = this.drag;
      if (!entity || !drag || drag.pointer !== event.pointerId) return;
      if (!drag.moving && Math.abs(event.clientX - drag.x) < TOUCH_SLACK_PX) return;
      const limits = limitsOf(entity, this.unit());
      const value = this.valueAt(event, limits);
      const handle = drag.handle ?? this.handleFor(drag.targets, value);
      if (!handle) return;
      if (handle !== "temperature") this.chosen = handle;
      this.drag = { ...drag, handle, moving: true, targets: moved(drag.targets, handle, value, limits) };
    };
    this.scaleUp = () => {
      const entity = this.entity();
      const drag = this.drag;
      this.drag = void 0;
      if (!entity || !drag?.moving) return;
      this.holdTargets(entity, drag.targets);
      this.sendTarget();
    };
    /** The browser took the touch to scroll the page: the target stays. */
    this.scaleCancel = () => {
      this.drag = void 0;
    };
    this.closed = () => {
      this.stopFollowing();
      this.views = [];
    };
    /** Over the card, or under a compact one when there is room, so its two lines stay in view. */
    this.place = () => {
      const dialog = this.dialog();
      const card = this.renderRoot.querySelector("ha-card");
      if (!dialog?.open || !card) return;
      placeDialog(dialog, card);
      if (this.config?.layout === "compact") {
        const top = card.getBoundingClientRect().bottom + 4;
        if (top + dialog.offsetHeight <= window.innerHeight - 8) dialog.style.top = `${top}px`;
      }
    };
    this.dialogResizes = new ResizeObserver(this.place);
  }
  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states ?? {});
    const entity = ids.find((id) => domainOf(id) === "climate") ?? ids.find((id) => domainOf(id) === "water_heater");
    return { entity: entity ?? "" };
  }
  static getConfigElement() {
    return document.createElement("thermostat-control-card-editor");
  }
  setConfig(config) {
    if (config.layout && !LAYOUTS.includes(config.layout)) {
      throw new Error(this.text("card.wrong_layout").replace("{layout}", String(config.layout)));
    }
    const groups = Array.isArray(config.groups) ? config.groups : [];
    const lists = {
      ...Object.fromEntries(LISTS.map((option) => [option, config[option]])),
      controls: [config.controls, ...groups.map((group) => group.controls)].find((list) => list && !Array.isArray(list)),
      summary: groups.map((group) => group.summary).find((list) => list && !Array.isArray(list))
    };
    const wrong = Object.entries(lists).find(([, list]) => list && !Array.isArray(list));
    if (wrong) throw new Error(this.text("card.wrong_list").replace("{option}", wrong[0]));
    if (this.config?.entity !== config.entity) {
      this.forget();
      this.icons = void 0;
      this.iconsFor = void 0;
    }
    this.config = typeof config.title === "number" ? { ...config, title: String(config.title) } : config;
    this.views = [];
  }
  getCardSize() {
    return this.rows();
  }
  getGridOptions() {
    const rows = this.rows();
    return {
      columns: 12,
      min_columns: this.config?.layout === "compact" ? 9 : 12,
      max_columns: 12,
      rows,
      min_rows: rows,
      max_rows: rows
    };
  }
  rows() {
    const config = this.config;
    const entity = this.entity();
    return rowsOf({
      layout: config?.layout ?? "full",
      header: this.hasHeader(),
      scale: this.shows("scale"),
      modes: this.shows("modes") && (!entity || this.modes(entity).length > 0),
      air: entity ? this.airs(entity).length > 0 : AIR.some((air) => this.shows(air)),
      tiles: config?.controls?.length ?? 0,
      groups: config?.groups?.length ?? 0
    });
  }
  connectedCallback() {
    super.connectedCallback();
    this.resizes.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes.disconnect();
    this.stopFollowing();
    this.dialog()?.close();
    this.drag = void 0;
    this.sendTarget();
    for (const id of [...this.numberTimers.keys()]) this.sendNumber(id);
  }
  /* Reading the entity */
  text(key) {
    return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
  }
  entity() {
    const id = this.config?.entity;
    return id && DOMAINS.includes(domainOf(id)) ? this.hass?.states[id] : void 0;
  }
  shows(part) {
    return !this.config?.hide?.includes(part);
  }
  hasHeader() {
    const config = this.config;
    return typeof config?.title !== "string" || config.title.trim() !== "" || iconModeOf(config) === "auto" || !!config.icon;
  }
  /** A value of the entity's, or the one a change not reported yet gives it. `state` is the state itself. */
  valueShown(entity, attribute) {
    const pending = this.pending.get(`${entity.entity_id}|${attribute}`);
    return pending ? pending.value : actualOf(entity, attribute);
  }
  modeOf(entity) {
    return String(this.valueShown(entity, "state"));
  }
  targets(entity) {
    if (this.drag) return this.drag.targets;
    const targets = targetsOf(entity);
    return Object.fromEntries(Object.keys(targets).map((key) => [key, numberOf(this.valueShown(entity, key))]));
  }
  unit() {
    return this.hass?.config?.unit_system?.temperature ?? "\xB0C";
  }
  current(entity) {
    const sensor = this.config?.current_temperature;
    return numberOf(sensor ? this.hass?.states[sensor]?.state : entity.attributes.current_temperature);
  }
  /** The current temperature with the decimals its source gives it, at most one, so 21.0 doesn't turn into 21. */
  currentText(entity) {
    const sensor = this.config?.current_temperature;
    const raw = String(sensor ? this.hass?.states[sensor]?.state : entity.attributes.current_temperature);
    const current = this.current(entity);
    return current === void 0 ? "\u2013" : this.number(current, Math.min(1, decimalsOf(raw)));
  }
  watts() {
    const sensor = this.config?.power ? this.hass?.states[this.config.power] : void 0;
    const value = numberOf(sensor?.state);
    return value === void 0 ? void 0 : value * (sensor.attributes.unit_of_measurement === "kW" ? 1e3 : 1);
  }
  numberFormat() {
    const { locale, language } = this.hass ?? {};
    return { language: locale?.language ?? language ?? browserLanguage(), number_format: locale?.number_format };
  }
  number(value, least) {
    return formatNumber(this.numberFormat(), value, least, Math.max(least, 1));
  }
  /** The choices in the config's order, or all of the entity's. One the entity doesn't have is left out. */
  choices(has, chosen) {
    const values = Array.isArray(has) ? has.map(String) : [];
    return chosen ? choicesOf(chosen).filter(({ value }) => values.includes(value)) : values.map((value) => ({ value }));
  }
  modes(entity) {
    const { hvac_modes, operation_list } = entity.attributes;
    return this.choices(domainOf(entity.entity_id) === "climate" ? hvac_modes : operation_list, this.config?.modes);
  }
  airChoices(entity, air) {
    return this.choices(entity.attributes[`${air}s`], this.config?.[CHOICE_OPTIONS[air]]);
  }
  /** The controls the entity has and the config doesn't hide. */
  airs(entity) {
    return AIR.filter((air) => this.shows(air) && this.airChoices(entity, air).length > 0);
  }
  modeColor(entity, mode) {
    if (mode === "off" || !usable(entity) || mode === "unknown") return "var(--secondary-text-color)";
    if (domainOf(entity.entity_id) === "water_heater") return `var(--state-water_heater-${mode}-color, #ff8100)`;
    const fallback = { heat: "#ff8100", cool: "#2b9af9", dry: "#efbd07", fan_only: "#00bcd4", auto: "#43a047" };
    return `var(--state-climate-${mode}-color, ${fallback[mode] ?? "#ffa600"})`;
  }
  modeName(entity, mode) {
    const choice = this.modes(entity).find(({ value }) => value === mode);
    return choice?.name ?? this.hass?.formatEntityState?.(entity, mode) ?? mode;
  }
  modeIcon(entity, mode) {
    const choice = this.modes(entity).find(({ value }) => value === mode);
    return choice?.icon ?? modeIcon(mode) ?? this.icons?.("operation_mode", mode) ?? "mdi:thermostat";
  }
  airName(entity, air, value) {
    const choice = this.airChoices(entity, air).find((one) => one.value === value);
    return choice?.name ?? this.hass?.formatEntityAttributeValue?.(entity, air, value) ?? value;
  }
  /** Each position's place, read from all of the entity's names, so that hiding one moves none. */
  places(entity, air) {
    if (air === "preset_mode") return void 0;
    const names = entity.attributes[`${air}s`];
    const inOrder = this.config?.in_order?.includes(air) ?? false;
    const listed = inOrder && this.config?.[CHOICE_OPTIONS[air]] ? this.airChoices(entity, air).map(({ value }) => value) : void 0;
    return placesOf(air, listed ?? (Array.isArray(names) ? names.map(String) : []), inOrder);
  }
  entityName(entity) {
    const name = this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]);
    return name || String(entity.attributes.friendly_name ?? entity.entity_id);
  }
  /* Changing things */
  /** Shows a change as made. It goes when the entity reports it or anything else, when the call fails, or in time. */
  hold(entity, attribute, value, queued = false) {
    const key = `${entity.entity_id}|${attribute}`;
    const last = this.pending.get(key);
    window.clearTimeout(last?.timer);
    const before = last ? [...last.before, ...last.queued ? [] : [last.value]] : [actualOf(entity, attribute)];
    this.pending.set(key, { value, before, entity, queued });
    if (!queued) this.expire(key);
    this.requestUpdate();
  }
  expire(key) {
    const pending = this.pending.get(key);
    if (!pending) return;
    pending.queued = false;
    pending.timer = window.setTimeout(() => this.drop(key), PENDING_MS);
  }
  drop(key) {
    window.clearTimeout(this.pending.get(key)?.timer);
    if (this.pending.delete(key)) this.requestUpdate();
  }
  forget() {
    for (const key of [...this.pending.keys()]) this.drop(key);
    window.clearTimeout(this.stepTimer);
    this.stepTimer = void 0;
    this.drag = void 0;
  }
  /** Home Assistant tells the user itself when a call fails. The card only takes back what it showed, unless it has changed since. */
  call(domain, service, data, held) {
    const sent = held.map((key) => [key, this.pending.get(key)]);
    this.hass.callService(domain, service, data).catch(() => {
      for (const [key, pending] of sent) if (this.pending.get(key) === pending) this.drop(key);
    });
  }
  setMode(entity, mode) {
    const id = entity.entity_id;
    this.sendTarget();
    this.hold(entity, "state", mode);
    if (domainOf(id) === "climate") this.call("climate", "set_hvac_mode", { entity_id: id, hvac_mode: mode }, [`${id}|state`]);
    else this.call("water_heater", "set_operation_mode", { entity_id: id, operation_mode: mode }, [`${id}|state`]);
  }
  setAir(entity, air, value) {
    this.hold(entity, air, value);
    this.call("climate", `set_${air}`, { entity_id: entity.entity_id, [air]: value }, [`${entity.entity_id}|${air}`]);
    this.back();
  }
  handleOf(targets) {
    return targets.temperature !== void 0 ? "temperature" : this.chosen;
  }
  holdTargets(entity, targets) {
    for (const [key, value] of Object.entries(targets)) this.hold(entity, key, value, true);
  }
  step(by, handle) {
    const entity = this.entity();
    if (!entity) return;
    const limits = limitsOf(entity, this.unit());
    const targets = this.targets(entity);
    const moves = handle ?? this.handleOf(targets);
    const from = targets[moves];
    if (from === void 0) return;
    this.holdTargets(entity, moved(targets, moves, from + by * limits.step, limits));
    window.clearTimeout(this.stepTimer);
    this.stepTimer = window.setTimeout(() => this.sendTarget(), STEP_DELAY_MS);
  }
  /**
   * Sends the targets waiting. Two go together, as Home Assistant takes them only so. Those the entity no longer has are
   * taken back instead, and all of them when it has become unavailable.
   */
  sendTarget() {
    window.clearTimeout(this.stepTimer);
    this.stepTimer = void 0;
    const entity = this.entity();
    const keys = entity && usable(entity) ? Object.keys(targetsOf(entity)).map((attribute) => `${entity.entity_id}|${attribute}`) : [];
    for (const [key, { queued }] of [...this.pending]) {
      if (queued && key.startsWith(`${this.config?.entity}|`) && !keys.includes(key)) this.drop(key);
    }
    if (!entity || !keys.some((key) => this.pending.get(key)?.queued)) return;
    const targets = Object.fromEntries(keys.map((key) => [key.split("|")[1], this.pending.get(key)?.value]));
    keys.forEach((key) => this.expire(key));
    this.call(domainOf(entity.entity_id), "set_temperature", { entity_id: entity.entity_id, ...targets }, keys);
  }
  /* The scale */
  valueAt(event, limits) {
    const track = this.renderRoot.querySelector(".track").getBoundingClientRect();
    return snap(limits.min + (event.clientX - track.left) / track.width * (limits.max - limits.min), limits);
  }
  /** The handle that goes to a value: the nearer of two, and of two in one place the one on the value's side. */
  handleFor({ temperature, target_temp_low: low, target_temp_high: high }, value) {
    if (temperature !== void 0) return "temperature";
    if (low === void 0 || high === void 0 || low === high && value === low) return void 0;
    return value - low < high - value ? "target_temp_low" : "target_temp_high";
  }
  scaleKey(event, handle) {
    const steps = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: PAGE_STEPS,
      PageDown: -PAGE_STEPS,
      Home: -Infinity,
      End: Infinity
    };
    const by = steps[event.key];
    if (by === void 0) return;
    event.preventDefault();
    if (handle !== "temperature") this.chosen = handle;
    if (Number.isFinite(by)) {
      this.step(by, handle);
      return;
    }
    const entity = this.entity();
    const limits = limitsOf(entity, this.unit());
    this.step((by < 0 ? limits.min - limits.max : limits.max - limits.min) / limits.step, handle);
  }
  /* The user's own controls */
  controlAt(group, index) {
    return controlsOf(group < 0 ? this.config?.controls : this.config?.groups?.[group]?.controls)[index];
  }
  changeControl(entity, value) {
    const { domain, service, data } = callFor(entity, value, String(this.valueShown(entity, "state")));
    const shown = service === "turn_on" ? "on" : service === "turn_off" ? "off" : value;
    const held = value !== void 0 || domain === "homeassistant";
    if (held) this.hold(entity, "state", String(shown));
    this.call(domain, service, data, held ? [`${entity.entity_id}|state`] : []);
  }
  stepNumber(entity, by) {
    const id = entity.entity_id;
    const from = numberOf(this.valueShown(entity, "state")) ?? numberOf(entity.attributes.min) ?? 0;
    this.hold(entity, "state", String(numberWithin(entity, from + by * (numberOf(entity.attributes.step) ?? 1))), true);
    window.clearTimeout(this.numberTimers.get(id));
    this.numberTimers.set(
      id,
      window.setTimeout(() => this.sendNumber(id), STEP_DELAY_MS)
    );
  }
  sendNumber(id) {
    window.clearTimeout(this.numberTimers.get(id));
    this.numberTimers.delete(id);
    const entity = this.hass?.states[id];
    const value = numberOf(this.pending.get(`${id}|state`)?.value);
    if (!entity || !usable(entity)) this.drop(`${id}|state`);
    else if (value !== void 0) this.changeControl(entity, value);
  }
  /** A value typed replaces the presses still waiting. One that isn't a number only puts the field back. */
  typeNumber(entity, field) {
    const typed = readNumber(this.numberFormat(), field.value);
    if (typed !== void 0) {
      window.clearTimeout(this.numberTimers.get(entity.entity_id));
      this.numberTimers.delete(entity.entity_id);
      this.changeControl(entity, numberWithin(entity, typed));
    }
    field.value = this.numberText(entity);
  }
  /** A number in its field, without the grouping that would be in the way of editing it. */
  numberText(entity) {
    const value = numberOf(this.valueShown(entity, "state"));
    const least = decimalsOf(numberOf(entity.attributes.step) ?? 1);
    return value === void 0 ? "" : formatNumber(this.numberFormat(), value, least, Math.max(least, 2), false);
  }
  /** A text in its field, which is empty while the entity has none. */
  fieldText(entity) {
    const text = String(this.valueShown(entity, "state"));
    return text === "unknown" ? "" : text;
  }
  controlName(control, entity) {
    return control.name || (entity ? this.ownName(entity) : "");
  }
  /** A control whose entity isn't there: its own name if it has one, and the entity's ID behind a button. */
  missingControl(control, classes) {
    const gone = this.text("card.missing_short");
    return b2`<div class=${classes}>
            <ha-icon icon=${control.icon || "mdi:help-circle-outline"}></ha-icon>
            <span class="control-name" title=${control.name || gone}>${control.name || gone}</span>
            ${control.name ? b2`<span class="gone">${gone}</span>` : A} ${control.entity ? idsInfo([control.entity]) : A}
        </div>`;
  }
  /** An entity's own name without its device's, as the card is mostly about one device. */
  ownName(entity) {
    return this.hass?.formatEntityName?.(entity, [{ type: "entity" }]) || this.entityName(entity);
  }
  stateText(entity) {
    const value = String(this.valueShown(entity, "state"));
    if (entity.attributes.mode === "password" && !["unavailable", "unknown"].includes(value)) return "\u2022\u2022\u2022\u2022\u2022\u2022";
    return this.hass?.formatEntityState?.(entity, value) ?? value;
  }
  controlIcon(control, entity) {
    return control.icon ? b2`<ha-icon icon=${control.icon}></ha-icon>` : b2`<ha-state-icon .hass=${this.hass} .stateObj=${entity}></ha-state-icon>`;
  }
  /* The dialog */
  dialog() {
    return this.renderRoot?.querySelector("dialog") ?? null;
  }
  show(view) {
    this.views = [...this.views, view];
  }
  back() {
    this.views = this.views.slice(0, -1);
  }
  follow(dialog) {
    this.dialogResizes.observe(dialog);
    window.addEventListener("resize", this.place);
    window.addEventListener("scroll", this.place, true);
  }
  stopFollowing() {
    this.dialogResizes.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  /* Updating */
  shouldUpdate(changed) {
    if (changed.size !== 1 || !changed.has("hass") || !this.config) return true;
    const before = changed.get("hass");
    if (!before || before.locale !== this.hass?.locale || before.formatEntityState !== this.hass?.formatEntityState) return true;
    return this.watched().some((id) => before.states[id] !== this.hass?.states[id]);
  }
  watched() {
    const config = this.config;
    const controls = [config.controls, ...(config.groups ?? []).map((group) => group.controls)].flatMap(controlsOf);
    return [
      config.entity,
      config.current_temperature,
      config.power,
      config.status,
      ...(config.groups ?? []).flatMap((group) => group.summary ?? []),
      ...controls.map(({ entity }) => entity)
    ].filter((id) => !!id);
  }
  willUpdate() {
    for (const [key, pending] of this.pending) {
      const [id, attribute] = key.split("|");
      const entity2 = this.hass?.states[id];
      if (pending.queued || !entity2) continue;
      const actual = actualOf(entity2, attribute);
      if (entity2 === pending.entity && pending.before.length > 1) continue;
      if (String(actual) === String(pending.value) || !pending.before.some((value) => String(value) === String(actual))) {
        window.clearTimeout(pending.timer);
        this.pending.delete(key);
      }
    }
    const entity = this.entity();
    if (!entity) {
      this.closed();
      this.drag = void 0;
    }
    if (entity && this.hass && this.iconsFor !== entity.entity_id) {
      this.iconsFor = entity.entity_id;
      void readIcons(this.hass, entity).then((icons) => {
        if (this.iconsFor === entity.entity_id) this.icons = icons;
      });
    }
  }
  updated() {
    const dialog = this.dialog();
    if (dialog && this.views.length && !dialog.open) {
      dialog.showModal();
      this.follow(dialog);
    } else if (dialog?.open && !this.views.length) {
      dialog.close();
    }
    if (dialog?.open) {
      markBar(this, dialog.querySelector(".look-scroll"));
      this.place();
    }
    this.fit();
  }
  /** Names every mode where all of the names fit, and otherwise only the chosen one. */
  fit() {
    this.classList.toggle("narrow", this.offsetWidth > 0 && this.offsetWidth < 400);
    for (const tray of this.renderRoot.querySelectorAll(".modes")) {
      const buttons = [...tray.querySelectorAll("button")];
      if (!tray.clientWidth || !buttons.length) continue;
      const room = (tray.clientWidth - 3 * (buttons.length + 1)) / buttons.length - 35;
      const widest = Math.max(...buttons.map((button) => button.querySelector(".label").scrollWidth));
      tray.classList.toggle("named", widest * 1.04 <= room);
    }
    const more = this.renderRoot.querySelector(".more");
    if (!more) return;
    const parts = [...more.querySelectorAll(".picture"), more.querySelector(".mode-name")];
    parts.forEach((part) => part.classList.remove("out"));
    while (more.scrollWidth > more.clientWidth && parts.length) parts.pop().classList.add("out");
  }
  fire(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
  }
  moreInfo(entityId) {
    this.fire("hass-more-info", { entityId });
  }
  /* Drawing */
  render() {
    const config = this.config;
    if (!config || !this.hass) return A;
    const height = `height: ${heightOf(this.rows())}px`;
    const entity = this.entity();
    if (!entity) {
      const name = config.title?.trim();
      const icon = iconModeOf(config) === "custom" ? config.icon : void 0;
      return b2`<ha-card style=${height}>
                ${name || icon ? b2`<div class="look-header">
                              ${icon ? b2`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : A}
                              ${name ? b2`<div class="look-title" title=${name}>${name}</div>` : A}
                          </div>` : A}
                ${config.entity ? problem("missing", this.text(DOMAINS.includes(domainOf(config.entity)) ? "card.missing" : "card.wrong_kind"), {
        ids: [config.entity]
      }) : problem("setup", this.text("card.choose"))}
            </ha-card>`;
    }
    const compact = config.layout === "compact";
    const color = this.modeColor(entity, this.modeOf(entity));
    return b2`<ha-card class=${compact ? "compact" : "look-dims"} style="${height}; --mode: ${color}">
            ${this.hasHeader() ? this.header(entity, compact) : A} ${compact ? this.line(entity) : this.full(entity)}
            <dialog
                class="look-dialog"
                aria-label=${this.viewTitle(entity)}
                @close=${this.closed}
                @pointerdown=${closeBeside}
                @click=${closeBeside}
            >
                ${this.views.length ? this.dialogContent(entity) : A}
            </dialog>
        </ha-card>`;
  }
  header(entity, compact) {
    const config = this.config;
    const name = (config.title ?? this.entityName(entity)).trim();
    const mode = this.modeOf(entity);
    const icon = iconModeOf(config) === "custom" ? config.icon : this.modeIcon(entity, mode);
    const colored = config.icon_color !== false ? "--look-state: var(--mode)" : "";
    const status = this.status();
    const sub = compact && status ? status : entity.attributes.assumed_state ? this.text("card.assumed") : "";
    const current = this.current(entity);
    return b2`<div class="look-header">
                <div class="name">
                    ${icon ? b2`<span class="look-disc" style=${colored}><ha-icon icon=${icon}></ha-icon></span>` : A}
                    <span class="look-title" title=${name}>${name}</span>
                </div>
                ${compact ? current === void 0 ? A : b2`<span class="reading" title=${this.text("card.current")}
                                  >${this.currentText(entity)}<small> ${this.unit()}</small></span
                              >` : this.pill(entity, status)}
            </div>
            <div class="look-sub sub ${compact && status ? "warns" : ""}" title=${sub || A}>${sub}</div>`;
  }
  /** The status entity's state while it isn't the normal one. */
  status() {
    const id = this.config?.status;
    const entity = id ? this.hass?.states[id] : void 0;
    if (!entity || ["unavailable", "unknown", this.config?.status_normal].includes(entity.state)) return void 0;
    return this.stateText(entity);
  }
  /** What the device is doing, the mode when that isn't known, or the status in their place. */
  pill(entity, status) {
    if (status) return b2`<span class="pill" style="--tone: var(--warning-color, #ffa600)" title=${status}>${status}</span>`;
    const mode = this.modeOf(entity);
    const own = entity.attributes.hvac_action;
    let action = doing(mode, own ? String(own) : void 0, this.watts(), this.config?.power_limit ?? DEFAULT_POWER_LIMIT);
    if (action === "running" && domainOf(entity.entity_id) === "water_heater") action = "heating";
    const known = action !== void 0 && action in ACTION_MODES;
    const text = known ? this.text(`action.${action}`) : action ? this.hass?.formatEntityAttributeValue?.(entity, "hvac_action", action) ?? action : this.modeName(entity, mode);
    const toned = known ? ACTION_MODES[action] : mode;
    const tone = action === "running" ? "var(--mode)" : toned ? this.modeColor(entity, toned) : "var(--secondary-text-color)";
    return b2`<span class="pill" style="--tone: ${tone}" title=${text}>${text}</span>`;
  }
  full(entity) {
    const config = this.config;
    const dim = this.modeOf(entity) === "off" ? "dim" : "";
    const controls = controlsOf(config.controls);
    const airs = this.airs(entity);
    return b2`<div class="body">
            <i></i>${this.numbers(entity, dim)} ${this.shows("scale") ? this.scale(entity, dim) : A}
            ${this.shows("modes") && this.modes(entity).length ? b2`<i></i>${this.modeTray(entity)}` : A}
            ${airs.length ? b2`<i></i>${this.airTiles(entity, airs, dim)}` : A}
            ${controls.length ? b2`<i></i>${this.controlTiles(controls)}` : A}
            ${(config.groups ?? []).map((group, index) => b2`<i></i>${this.groupLine(group, index)}`)}
        </div>`;
  }
  stepButton(entity, by) {
    const targets = this.targets(entity);
    const value = targets[this.handleOf(targets)];
    const { min, max } = limitsOf(entity, this.unit());
    const label = this.text(by > 0 ? "card.raise" : "card.lower");
    return b2`<button
            class="round"
            aria-label=${label}
            title=${label}
            ?disabled=${!usable(entity) || value === void 0 || (by > 0 ? value >= max : value <= min)}
            @click=${() => this.step(by)}
        >
            <ha-icon icon=${by > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
        </button>`;
  }
  /** The targets' numbers. Of two, each is a button that picks the one − and + change. */
  targetNumbers(entity) {
    const targets = this.targets(entity);
    const decimals = decimalsOf(limitsOf(entity, this.unit()).step);
    const handles = Object.keys(targets);
    return handles.map((handle) => {
      const text = this.number(targets[handle], decimals);
      if (handles.length === 1) return b2`<span title=${this.text("card.target")}>${text}</span>`;
      return b2`<button
                class="pick ${handle === this.chosen ? "on" : ""}"
                aria-pressed=${handle === this.chosen ? "true" : "false"}
                title=${this.text(`card.${handle}`)}
                @click=${() => this.chosen = handle}
            >
                ${text}
            </button>`;
    });
  }
  /** The target as the big number and the current temperature under it, or the other way round. */
  numbers(entity, dim) {
    const current = this.current(entity);
    const shown = this.targetNumbers(entity);
    const currentText = this.currentText(entity);
    const unit = b2`<small>${this.unit()}</small>`;
    let big;
    let under;
    if (!shown.length) {
      big = b2`<span title=${this.text("card.current")}>${currentText}</span>${unit}`;
      under = b2`${usable(entity) ? this.text("card.no_target") : ""}`;
    } else if (this.config?.current_primary) {
      big = b2`<span title=${this.text("card.current")}>${currentText}</span>${unit}`;
      under = b2`<ha-icon icon="mdi:target"></ha-icon>${shown}<span>${this.unit()}</span>`;
    } else {
      big = b2`${shown}${unit}`;
      under = current === void 0 ? b2`` : b2`<ha-icon icon="mdi:thermometer"></ha-icon
                          ><span title=${this.text("card.current")}>${currentText} ${this.unit()}</span>`;
    }
    return b2`<div class="numbers ${dim}">
            ${this.stepButton(entity, -1)}
            <div class="number">
                <div class="big ${shown.length > 1 && !this.config?.current_primary ? "two" : ""}">${big}</div>
                <div class="under">${under}</div>
            </div>
            ${this.stepButton(entity, 1)}
        </div>`;
  }
  scale(entity, dim) {
    const limits = limitsOf(entity, this.unit());
    const targets = this.targets(entity);
    const current = this.current(entity);
    const stretch = this.modeOf(entity) === "off" ? void 0 : stretchOf(targets, current, limits);
    const at = (value) => `left: ${placeOn(value, limits) * 100}%`;
    const decimals = decimalsOf(limits.step);
    const still = !usable(entity);
    return b2`<div
            class="scale ${dim} ${this.drag ? "dragging" : ""} ${still ? "still" : ""}"
            @pointerdown=${this.scaleDown}
            @pointermove=${this.scaleMove}
            @pointerup=${this.scaleUp}
            @pointercancel=${this.scaleCancel}
        >
            <div class="bed"></div>
            <div class="track">
                ${stretch ? b2`<div class="stretch" style="left: ${stretch[0] * 100}%; width: ${(stretch[1] - stretch[0]) * 100}%"></div>` : A}
                ${current === void 0 ? A : b2`<div class="now" style=${at(current)}></div>`}
                ${Object.keys(targets).map((handle) => {
      const value = targets[handle];
      return b2`<div
                        class="handle ${handle}"
                        style=${at(value)}
                        role="slider"
                        tabindex=${still ? -1 : 0}
                        aria-label=${this.text(handle === "temperature" ? "card.target" : `card.${handle}`)}
                        aria-valuemin=${limits.min}
                        aria-valuemax=${limits.max}
                        aria-valuenow=${value}
                        aria-valuetext="${this.number(value, decimals)} ${this.unit()}"
                        aria-disabled=${still ? "true" : "false"}
                        @keydown=${(event) => !still && this.scaleKey(event, handle)}
                    ></div>`;
    })}
                ${ticksOf(limits).map((tick) => b2`<span class="tick" style=${at(tick)}>${tick}</span>`)}
            </div>
        </div>`;
  }
  modeTray(entity) {
    const now = this.modeOf(entity);
    return b2`<div class="modes" role="group" aria-label=${this.text("card.mode")}>
            ${this.modes(entity).map(({ value }) => {
      const name = this.modeName(entity, value);
      const on = value === now;
      return b2`<button
                    class=${on ? "on" : ""}
                    style="--tone: ${this.modeColor(entity, value)}"
                    aria-pressed=${on ? "true" : "false"}
                    aria-label=${name}
                    title=${name}
                    ?disabled=${!usable(entity)}
                    @click=${() => !on && this.setMode(entity, value)}
                >
                    <ha-icon icon=${this.modeIcon(entity, value)}></ha-icon><span class="label">${name}</span>
                </button>`;
    })}
        </div>`;
  }
  /** A choice's drawing, or its icon where it has no place to draw. A control with unknown names has neither. */
  airPicture(entity, air, value) {
    const choice = this.airChoices(entity, air).find((one) => one.value === value);
    const icon = choice?.icon ?? (air === "preset_mode" ? this.icons?.(air, value) ?? "mdi:tune-variant" : void 0);
    if (icon) return b2`<ha-icon class="picture" icon=${icon}></ha-icon>`;
    const places = this.places(entity, air);
    const place = places?.get(value);
    if (!place || air === "preset_mode") return A;
    const speeds = [...places.values()].filter(({ kind }) => kind === "at").length;
    return b2`<svg class="picture" viewBox="0 0 40 24" aria-hidden="true">${drawing(air, place, speeds)}</svg>`;
  }
  airTitle(air) {
    return this.text(`air.${air}`);
  }
  airTiles(entity, airs, dim) {
    return b2`<div class="air ${dim}">
            ${airs.map((air) => {
      const now = this.valueShown(entity, air);
      const value = now === void 0 || now === null ? "" : String(now);
      const picture = value ? this.airPicture(entity, air, value) : A;
      const name = value ? this.airName(entity, air, value) : "\u2013";
      const title = this.airTitle(air);
      return b2`<button
                    class="tile"
                    title="${title}: ${name}"
                    aria-haspopup="dialog"
                    ?disabled=${!usable(entity)}
                    @click=${() => this.show({ kind: "air", air })}
                >
                    ${picture === A ? b2`<span class="what">${title}</span>` : picture}
                    <span class="value">${name}</span>
                </button>`;
    })}
        </div>`;
  }
  controlTiles(controls) {
    return b2`<div class="controls">
            ${controls.map((control, index) => {
      const entity = this.hass.states[control.entity];
      if (!entity) return this.missingControl(control, "control kind-value");
      const kind = kindOf(control);
      const name = this.controlName(control, entity);
      const now = String(this.valueShown(entity, "state"));
      const on = kind === "toggle" && now === "on";
      const plain2 = kind === "toggle" ? on || now === "off" : kind === "button" && usable(entity);
      const value = plain2 ? "" : this.stateText(entity);
      const press = () => {
        if (kind === "toggle" || kind === "button") this.changeControl(entity);
        else if (kind === "value") this.moreInfo(control.entity);
        else this.show({ kind: "control", group: -1, index });
      };
      return b2`<button
                    class="control kind-${kind} ${on ? "on" : ""}"
                    title="${name}${value ? `: ${value}` : ""}"
                    aria-pressed=${kind === "toggle" ? on ? "true" : "false" : A}
                    ?disabled=${kind !== "value" && !usable(entity)}
                    @click=${press}
                >
                    ${this.controlIcon(control, entity)}<span class="control-name">${name}</span>${value ? b2`<b>${value}</b>` : A}
                </button>`;
    })}
        </div>`;
  }
  groupName(group) {
    return group.name || this.text("card.group");
  }
  groupLine(group, index) {
    const summary = (group.summary ?? []).map((id) => this.hass.states[id]).filter((entity) => !!entity).map((entity) => this.stateText(entity)).join(", ");
    return b2`<button class="group" aria-haspopup="dialog" @click=${() => this.show({ kind: "group", group: index })}>
            <ha-icon icon=${group.icon || "mdi:tune-variant"}></ha-icon>
            <span class="control-name" title=${this.groupName(group)}>${this.groupName(group)}</span>
            <span class="summary" title=${summary || A}>${summary}</span>
            <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </button>`;
  }
  /** The compact layout's second line: the target, and a button that opens the rest. */
  line(entity) {
    const shown = this.targetNumbers(entity);
    const mode = this.modeOf(entity);
    const airs = this.airs(entity).filter((air) => air !== "preset_mode");
    return b2`<div class="line">
            ${this.stepButton(entity, -1)}
            <span class="target ${shown.length > 1 ? "two" : ""}">${shown.length ? shown : "\u2013"}</span>
            ${this.stepButton(entity, 1)}
            <button class="more" aria-haspopup="dialog" aria-label=${this.text("card.more")} @click=${() => this.show({ kind: "all" })}>
                <span class="mode"
                    ><ha-icon icon=${this.modeIcon(entity, mode)}></ha-icon
                    ><span class="mode-name">${this.modeName(entity, mode)}</span></span
                >
                ${airs.map((air) => this.airPicture(entity, air, String(this.valueShown(entity, air) ?? "")))}
                <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
            </button>
        </div>`;
  }
  viewTitle(entity) {
    const view = this.views.at(-1);
    if (view?.kind === "air") return this.airTitle(view.air);
    if (view?.kind === "group") return this.groupName(this.config?.groups?.[view.group] ?? {});
    if (view?.kind === "control") {
      const control = this.controlAt(view.group, view.index);
      return control ? this.controlName(control, this.hass?.states[control.entity]) : "";
    }
    return this.config?.title?.trim() || this.entityName(entity);
  }
  dialogContent(entity) {
    const view = this.views.at(-1);
    return b2`<div class="dialog-head">
                <span title=${this.viewTitle(entity)}>${this.viewTitle(entity)}</span>
                <button class="close" aria-label=${this.text("card.close")} title=${this.text("card.close")} @click=${() => this.back()}>
                    <ha-icon icon="mdi:close"></ha-icon>
                </button>
            </div>
            <div class="dialog-body look-scroll">${this.viewContent(entity, view)}</div>`;
  }
  viewContent(entity, view) {
    if (view.kind === "air") return this.picker(entity, view.air);
    if (view.kind === "group") {
      return this.controlRows(controlsOf(this.config?.groups?.[view.group]?.controls));
    }
    if (view.kind === "control") {
      const control = this.controlAt(view.group, view.index);
      return control ? this.controlRows([control]) : A;
    }
    const controls = controlsOf(this.config?.controls);
    const airs = this.airs(entity);
    return b2`${this.shows("modes") && this.modes(entity).length ? this.modeTray(entity) : A}
        ${airs.length ? this.airTiles(entity, airs, "") : A} ${controls.length ? this.controlTiles(controls) : A}
        ${(this.config?.groups ?? []).map(
      (group) => b2`<div class="panel">
                    <div class="panel-name">${this.groupName(group)}</div>
                    ${this.controlRows(controlsOf(group.controls))}
                </div>`
    )}`;
  }
  picker(entity, air) {
    const now = String(this.valueShown(entity, air));
    return b2`<div class="choices">
            ${this.airChoices(entity, air).map(({ value }) => {
      const picture = this.airPicture(entity, air, value);
      const name = this.airName(entity, air, value);
      return b2`<button
                    class="tile ${picture === A ? "word" : ""} ${value === now ? "on" : ""}"
                    aria-pressed=${value === now ? "true" : "false"}
                    title=${name}
                    ?disabled=${!usable(entity)}
                    @click=${() => value === now ? this.back() : this.setAir(entity, air, value)}
                >
                    ${picture}<span class="value">${name}</span>
                </button>`;
    })}
        </div>`;
  }
  controlRows(controls) {
    if (!controls.length) return nothingToShow("mdi:tune-variant", this.text("card.group_empty"));
    return b2`<div class="rows">${controls.map((control) => this.controlRow(control))}</div>`;
  }
  controlRow(control) {
    const entity = this.hass.states[control.entity];
    if (!entity) return this.missingControl(control, "row");
    const name = this.controlName(control, entity);
    return b2`<div class="row">
            ${this.controlIcon(control, entity)}
            <button class="control-name" title=${name} @click=${() => this.moreInfo(control.entity)}>${name}</button>
            ${this.rowControl(control, entity, name)}
        </div>`;
  }
  rowControl(control, entity, name) {
    const kind = kindOf(control);
    if (kind === "value" || !usable(entity)) {
      const text = this.stateText(entity);
      return b2`<span class="row-value" title=${text}>${text}</span>`;
    }
    const now = String(this.valueShown(entity, "state"));
    if (kind === "toggle") {
      const on = now === "on" ? true : now === "off" ? false : void 0;
      return slideSwitch(on, name, () => this.changeControl(entity));
    }
    if (kind === "button") {
      return b2`<button class="press" @click=${() => this.changeControl(entity)}>${this.text("card.press")}</button>`;
    }
    if (kind === "select") {
      const options = Array.isArray(entity.attributes.options) ? entity.attributes.options.map(String) : [];
      return b2`<select
                class="field"
                aria-label=${name}
                @change=${(event) => this.changeControl(entity, event.target.value)}
            >
                ${options.includes(now) ? A : b2`<option value="" selected disabled>–</option>`}
                ${options.map(
        (option) => b2`<option value=${option} .selected=${option === now}>
                            ${this.hass?.formatEntityState?.(entity, option) ?? option}
                        </option>`
      )}
            </select>`;
    }
    if (kind === "text") {
      const { min, max, pattern, mode } = entity.attributes;
      return b2`<input
                class="field text"
                type=${mode === "password" ? "password" : "text"}
                aria-label=${name}
                minlength=${numberOf(min) ?? A}
                maxlength=${numberOf(max) ?? A}
                pattern=${pattern ? String(pattern) : A}
                .value=${this.fieldText(entity)}
                @keydown=${blurOnEnter}
                @change=${(event) => this.typeText(entity, event.target)}
            />`;
    }
    const step = (by) => b2`<button
                class="round small"
                aria-label=${this.text(by > 0 ? "card.more_of" : "card.less_of")}
                @click=${() => this.stepNumber(entity, by)}
            >
                <ha-icon icon=${by > 0 ? "mdi:plus" : "mdi:minus"}></ha-icon>
            </button>`;
    return b2`<span class="stepper"
            >${step(-1)}<input
                class="field number-field"
                inputmode="decimal"
                aria-label=${name}
                .value=${this.numberText(entity)}
                @keydown=${blurOnEnter}
                @change=${(event) => this.typeNumber(entity, event.target)}
            />${entity.attributes.unit_of_measurement ? b2`<small>${entity.attributes.unit_of_measurement}</small>` : A}${step(1)}</span
        >`;
  }
  /** A text the entity wouldn't take, by its length or its pattern, puts the field back. */
  typeText(entity, field) {
    const least = numberOf(entity.attributes.min) ?? 0;
    if (!field.checkValidity() || field.value.length < least) {
      field.value = this.fieldText(entity);
      return;
    }
    this.changeControl(entity, field.value);
  }
};
ThermostatControlCard.styles = styles;
__decorateClass([
  n4({ attribute: false })
], ThermostatControlCard.prototype, "hass", 2);
__decorateClass([
  r5()
], ThermostatControlCard.prototype, "config", 2);
__decorateClass([
  r5()
], ThermostatControlCard.prototype, "views", 2);
__decorateClass([
  r5()
], ThermostatControlCard.prototype, "drag", 2);
__decorateClass([
  r5()
], ThermostatControlCard.prototype, "icons", 2);
__decorateClass([
  r5()
], ThermostatControlCard.prototype, "chosen", 2);
ThermostatControlCard = __decorateClass([
  t3("thermostat-control-card")
], ThermostatControlCard);
function actualOf(entity, attribute) {
  return attribute === "state" ? entity.state : entity.attributes[attribute];
}
function blurOnEnter(event) {
  if (event.key === "Enter") event.target.blur();
}
export {
  ThermostatControlCard
};
