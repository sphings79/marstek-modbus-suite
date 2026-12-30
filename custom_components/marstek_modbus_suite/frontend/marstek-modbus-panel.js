/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ut=globalThis,Te=Ut.ShadowRoot&&(Ut.ShadyCSS===void 0||Ut.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Pe=Symbol(),Ge=new WeakMap;let As=class{constructor(t,s,a){if(this._$cssResult$=!0,a!==Pe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=s}get styleSheet(){let t=this.o;const s=this.t;if(Te&&t===void 0){const a=s!==void 0&&s.length===1;a&&(t=Ge.get(s)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),a&&Ge.set(s,t))}return t}toString(){return this.cssText}};const oa=e=>new As(typeof e=="string"?e:e+"",void 0,Pe),v=(e,...t)=>{const s=e.length===1?e[0]:t.reduce((a,i,r)=>a+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[r+1],e[0]);return new As(s,e,Pe)},la=(e,t)=>{if(Te)e.adoptedStyleSheets=t.map(s=>s instanceof CSSStyleSheet?s:s.styleSheet);else for(const s of t){const a=document.createElement("style"),i=Ut.litNonce;i!==void 0&&a.setAttribute("nonce",i),a.textContent=s.cssText,e.appendChild(a)}},Ye=Te?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let s="";for(const a of t.cssRules)s+=a.cssText;return oa(s)})(e):e;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const{is:ca,defineProperty:da,getOwnPropertyDescriptor:ha,getOwnPropertyNames:pa,getOwnPropertySymbols:ma,getPrototypeOf:ua}=Object,Jt=globalThis,qe=Jt.trustedTypes,fa=qe?qe.emptyScript:"",ga=Jt.reactiveElementPolyfillSupport,St=(e,t)=>e,Kt={toAttribute(e,t){switch(t){case Boolean:e=e?fa:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=e!==null;break;case Number:s=e===null?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch{s=null}}return s}},Ee=(e,t)=>!ca(e,t),Xe={attribute:!0,type:String,converter:Kt,reflect:!1,useDefault:!1,hasChanged:Ee};Symbol.metadata??=Symbol("metadata"),Jt.litPropertyMetadata??=new WeakMap;let ct=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,s=Xe){if(s.state&&(s.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((s=Object.create(s)).wrapped=!0),this.elementProperties.set(t,s),!s.noAccessor){const a=Symbol(),i=this.getPropertyDescriptor(t,a,s);i!==void 0&&da(this.prototype,t,i)}}static getPropertyDescriptor(t,s,a){const{get:i,set:r}=ha(this.prototype,t)??{get(){return this[s]},set(n){this[s]=n}};return{get:i,set(n){const c=i?.call(this);r?.call(this,n),this.requestUpdate(t,c,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Xe}static _$Ei(){if(this.hasOwnProperty(St("elementProperties")))return;const t=ua(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(St("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(St("properties"))){const s=this.properties,a=[...pa(s),...ma(s)];for(const i of a)this.createProperty(i,s[i])}const t=this[Symbol.metadata];if(t!==null){const s=litPropertyMetadata.get(t);if(s!==void 0)for(const[a,i]of s)this.elementProperties.set(a,i)}this._$Eh=new Map;for(const[s,a]of this.elementProperties){const i=this._$Eu(s,a);i!==void 0&&this._$Eh.set(i,s)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const s=[];if(Array.isArray(t)){const a=new Set(t.flat(1/0).reverse());for(const i of a)s.unshift(Ye(i))}else t!==void 0&&s.push(Ye(t));return s}static _$Eu(t,s){const a=s.attribute;return a===!1?void 0:typeof a=="string"?a:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,s=this.constructor.elementProperties;for(const a of s.keys())this.hasOwnProperty(a)&&(t.set(a,this[a]),delete this[a]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return la(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,s,a){this._$AK(t,a)}_$ET(t,s){const a=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,a);if(i!==void 0&&a.reflect===!0){const r=(a.converter?.toAttribute!==void 0?a.converter:Kt).toAttribute(s,a.type);this._$Em=t,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(t,s){const a=this.constructor,i=a._$Eh.get(t);if(i!==void 0&&this._$Em!==i){const r=a.getPropertyOptions(i),n=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:Kt;this._$Em=i;const c=n.fromAttribute(s,r.type);this[i]=c??this._$Ej?.get(i)??c,this._$Em=null}}requestUpdate(t,s,a,i=!1,r){if(t!==void 0){const n=this.constructor;if(i===!1&&(r=this[t]),a??=n.getPropertyOptions(t),!((a.hasChanged??Ee)(r,s)||a.useDefault&&a.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,a))))return;this.C(t,s,a)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,s,{useDefault:a,reflect:i,wrapped:r},n){a&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??s??this[t]),r!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||a||(s=void 0),this._$AL.set(t,s)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(s){Promise.reject(s)}const t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}const a=this.constructor.elementProperties;if(a.size>0)for(const[i,r]of a){const{wrapped:n}=r,c=this[i];n!==!0||this._$AL.has(i)||c===void 0||this.C(i,void 0,r,c)}}let t=!1;const s=this._$AL;try{t=this.shouldUpdate(s),t?(this.willUpdate(s),this._$EO?.forEach(a=>a.hostUpdate?.()),this.update(s)):this._$EM()}catch(a){throw t=!1,this._$EM(),a}t&&this._$AE(s)}willUpdate(t){}_$AE(t){this._$EO?.forEach(s=>s.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(s=>this._$ET(s,this[s])),this._$EM()}updated(t){}firstUpdated(t){}};ct.elementStyles=[],ct.shadowRootOptions={mode:"open"},ct[St("elementProperties")]=new Map,ct[St("finalized")]=new Map,ga?.({ReactiveElement:ct}),(Jt.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ce=globalThis,Ze=e=>e,Gt=Ce.trustedTypes,Je=Gt?Gt.createPolicy("lit-html",{createHTML:e=>e}):void 0,Os="$lit$",K=`lit$${Math.random().toFixed(9).slice(2)}$`,Ms="?"+K,va=`<${Ms}>`,et=document,Pt=()=>et.createComment(""),Et=e=>e===null||typeof e!="object"&&typeof e!="function",Ae=Array.isArray,_a=e=>Ae(e)||typeof e?.[Symbol.iterator]=="function",ee=`[ 	
\f\r]`,bt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Qe=/-->/g,ts=/>/g,J=RegExp(`>|${ee}(?:([^\\s"'>=/]+)(${ee}*=${ee}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),es=/'/g,ss=/"/g,Ns=/^(?:script|style|textarea|title)$/i,Rs=e=>(t,...s)=>({_$litType$:e,strings:t,values:s}),o=Rs(1),as=Rs(2),pt=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),is=new WeakMap,tt=et.createTreeWalker(et,129);function Ds(e,t){if(!Ae(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Je!==void 0?Je.createHTML(t):t}const ba=(e,t)=>{const s=e.length-1,a=[];let i,r=t===2?"<svg>":t===3?"<math>":"",n=bt;for(let c=0;c<s;c++){const p=e[c];let d,m,f=-1,u=0;for(;u<p.length&&(n.lastIndex=u,m=n.exec(p),m!==null);)u=n.lastIndex,n===bt?m[1]==="!--"?n=Qe:m[1]!==void 0?n=ts:m[2]!==void 0?(Ns.test(m[2])&&(i=RegExp("</"+m[2],"g")),n=J):m[3]!==void 0&&(n=J):n===J?m[0]===">"?(n=i??bt,f=-1):m[1]===void 0?f=-2:(f=n.lastIndex-m[2].length,d=m[1],n=m[3]===void 0?J:m[3]==='"'?ss:es):n===ss||n===es?n=J:n===Qe||n===ts?n=bt:(n=J,i=void 0);const w=n===J&&e[c+1].startsWith("/>")?" ":"";r+=n===bt?p+va:f>=0?(a.push(d),p.slice(0,f)+Os+p.slice(f)+K+w):p+K+(f===-2?c:w)}return[Ds(e,r+(e[s]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),a]};class Ct{constructor({strings:t,_$litType$:s},a){let i;this.parts=[];let r=0,n=0;const c=t.length-1,p=this.parts,[d,m]=ba(t,s);if(this.el=Ct.createElement(d,a),tt.currentNode=this.el.content,s===2||s===3){const f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(i=tt.nextNode())!==null&&p.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(const f of i.getAttributeNames())if(f.endsWith(Os)){const u=m[n++],w=i.getAttribute(f).split(K),S=/([.?@])?(.*)/.exec(u);p.push({type:1,index:r,name:S[2],strings:w,ctor:S[1]==="."?ka:S[1]==="?"?$a:S[1]==="@"?ya:Qt}),i.removeAttribute(f)}else f.startsWith(K)&&(p.push({type:6,index:r}),i.removeAttribute(f));if(Ns.test(i.tagName)){const f=i.textContent.split(K),u=f.length-1;if(u>0){i.textContent=Gt?Gt.emptyScript:"";for(let w=0;w<u;w++)i.append(f[w],Pt()),tt.nextNode(),p.push({type:2,index:++r});i.append(f[u],Pt())}}}else if(i.nodeType===8)if(i.data===Ms)p.push({type:2,index:r});else{let f=-1;for(;(f=i.data.indexOf(K,f+1))!==-1;)p.push({type:7,index:r}),f+=K.length-1}r++}}static createElement(t,s){const a=et.createElement("template");return a.innerHTML=t,a}}function mt(e,t,s=e,a){if(t===pt)return t;let i=a!==void 0?s._$Co?.[a]:s._$Cl;const r=Et(t)?void 0:t._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(e),i._$AT(e,s,a)),a!==void 0?(s._$Co??=[])[a]=i:s._$Cl=i),i!==void 0&&(t=mt(e,i._$AS(e,t.values),i,a)),t}class wa{constructor(t,s){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=s}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:s},parts:a}=this._$AD,i=(t?.creationScope??et).importNode(s,!0);tt.currentNode=i;let r=tt.nextNode(),n=0,c=0,p=a[0];for(;p!==void 0;){if(n===p.index){let d;p.type===2?d=new Rt(r,r.nextSibling,this,t):p.type===1?d=new p.ctor(r,p.name,p.strings,this,t):p.type===6&&(d=new xa(r,this,t)),this._$AV.push(d),p=a[++c]}n!==p?.index&&(r=tt.nextNode(),n++)}return tt.currentNode=et,i}p(t){let s=0;for(const a of this._$AV)a!==void 0&&(a.strings!==void 0?(a._$AI(t,a,s),s+=a.strings.length-2):a._$AI(t[s])),s++}}class Rt{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,s,a,i){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=s,this._$AM=a,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const s=this._$AM;return s!==void 0&&t?.nodeType===11&&(t=s.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,s=this){t=mt(this,t,s),Et(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==pt&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):_a(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&Et(this._$AH)?this._$AA.nextSibling.data=t:this.T(et.createTextNode(t)),this._$AH=t}$(t){const{values:s,_$litType$:a}=t,i=typeof a=="number"?this._$AC(t):(a.el===void 0&&(a.el=Ct.createElement(Ds(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===i)this._$AH.p(s);else{const r=new wa(i,this),n=r.u(this.options);r.p(s),this.T(n),this._$AH=r}}_$AC(t){let s=is.get(t.strings);return s===void 0&&is.set(t.strings,s=new Ct(t)),s}k(t){Ae(this._$AH)||(this._$AH=[],this._$AR());const s=this._$AH;let a,i=0;for(const r of t)i===s.length?s.push(a=new Rt(this.O(Pt()),this.O(Pt()),this,this.options)):a=s[i],a._$AI(r),i++;i<s.length&&(this._$AR(a&&a._$AB.nextSibling,i),s.length=i)}_$AR(t=this._$AA.nextSibling,s){for(this._$AP?.(!1,!0,s);t!==this._$AB;){const a=Ze(t).nextSibling;Ze(t).remove(),t=a}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class Qt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,s,a,i,r){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=s,this._$AM=i,this.options=r,a.length>2||a[0]!==""||a[1]!==""?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=l}_$AI(t,s=this,a,i){const r=this.strings;let n=!1;if(r===void 0)t=mt(this,t,s,0),n=!Et(t)||t!==this._$AH&&t!==pt,n&&(this._$AH=t);else{const c=t;let p,d;for(t=r[0],p=0;p<r.length-1;p++)d=mt(this,c[a+p],s,p),d===pt&&(d=this._$AH[p]),n||=!Et(d)||d!==this._$AH[p],d===l?t=l:t!==l&&(t+=(d??"")+r[p+1]),this._$AH[p]=d}n&&!i&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class ka extends Qt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}}class $a extends Qt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}}class ya extends Qt{constructor(t,s,a,i,r){super(t,s,a,i,r),this.type=5}_$AI(t,s=this){if((t=mt(this,t,s,0)??l)===pt)return;const a=this._$AH,i=t===l&&a!==l||t.capture!==a.capture||t.once!==a.once||t.passive!==a.passive,r=t!==l&&(a===l||i);i&&this.element.removeEventListener(this.name,this,a),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class xa{constructor(t,s,a){this.element=t,this.type=6,this._$AN=void 0,this._$AM=s,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(t){mt(this,t)}}const Sa=Ce.litHtmlPolyfillSupport;Sa?.(Ct,Rt),(Ce.litHtmlVersions??=[]).push("3.3.3");const Ta=(e,t,s)=>{const a=s?.renderBefore??t;let i=a._$litPart$;if(i===void 0){const r=s?.renderBefore??null;a._$litPart$=i=new Rt(t.insertBefore(Pt(),r),r,void 0,s??{})}return i._$AI(e),i};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Oe=globalThis;class k extends ct{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const s=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ta(s,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return pt}}k._$litElement$=!0,k.finalized=!0,Oe.litElementHydrateSupport?.({LitElement:k});const Pa=Oe.litElementPolyfillSupport;Pa?.({LitElement:k});(Oe.litElementVersions??=[]).push("4.2.2");const Me={technical:'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',standard:'"Helvetica Neue", Helvetica, Arial, Roboto, sans-serif',system:'-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif',rounded:'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',verdana:'Verdana, "DejaVu Sans", Geneva, sans-serif'},Ls=Object.keys(Me),Ea="standard";/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ca={attribute:!0,type:String,converter:Kt,reflect:!1,hasChanged:Ee},Aa=(e=Ca,t,s)=>{const{kind:a,metadata:i}=s;let r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),a==="setter"&&((e=Object.create(e)).wrapped=!0),r.set(s.name,e),a==="accessor"){const{name:n}=s;return{set(c){const p=t.get.call(this);t.set.call(this,c),this.requestUpdate(n,p,e,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,e,c),c}}}if(a==="setter"){const{name:n}=s;return function(c){const p=this[n];t.call(this,c),this.requestUpdate(n,p,e,!0,c)}}throw Error("Unsupported decorator location: "+a)};function h(e){return(t,s)=>typeof s=="object"?Aa(e,t,s):((a,i,r)=>{const n=i.hasOwnProperty(r);return i.constructor.createProperty(r,a),n?Object.getOwnPropertyDescriptor(i,r):void 0})(e,t,s)}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function g(e){return h({...e,state:!0,attribute:!1})}/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Oa=(e,t,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(e,t,s),s);/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */function Ne(e,t){return(s,a,i)=>{const r=n=>n.renderRoot?.querySelector(e)??null;return Oa(s,a,{get(){return r(this)}})}}const At=new URL(import.meta.url).searchParams.get("v")??"",le="marstek-modbus-bundle-loaded",Re="__marstekModbusLatestBundle",De=window,rs=De[Re];De[Re]=At;rs!==void 0&&rs!==At&&window.dispatchEvent(new CustomEvent(le,{detail:At}));function Ma(){return De[Re]??At}function b(e){return t=>{customElements.get(e)||customElements.define(e,t)}}const Na=v`
  :host {
    /* dark, the design this was drawn in */
    --mk-bg: #05090f;
    --mk-surface: #0b131d;
    --mk-surface-2: #101b28;
    --mk-inset: #0d1723;
    --mk-line: #1b2b3d;
    --mk-line-soft: #152435;
    --mk-fg: #dff2f6;
    --mk-fg-2: #bcd2dc;
    --mk-dim: #98b2bf;
    --mk-accent: #2ae6dc;
    --mk-accent-deep: #1b8fd6;
    --mk-accent-wash: #0e2b30;
    --mk-magenta: #ff3ea5;
    --mk-magenta-wash: #2a0d1e;
    --mk-ok: #35d67a;
    --mk-warn: #ffb020;
    --mk-crit: #ff4d5e;
    --mk-track: #132434;
    --mk-on-accent: #04141a;
    /* Answers that have to be told apart at a glance. No colour scheme
       overrides these, so green, blue and violet stay what they say. */
    --mk-pick-red: #ff4d5e;
    --mk-pick-green: #35d67a;
    --mk-pick-blue: #4d9dff;
    --mk-pick-violet: #c084fc;
  }

  :host([light]) {
    /* The same roles on a light ground. Neon does not survive the move, so the
       accents are taken down in lightness and up in saturation until they hold
       their own against white rather than glowing on top of it. */
    --mk-bg: #eef2f6;
    --mk-surface: #ffffff;
    --mk-surface-2: #f6f9fb;
    --mk-inset: #e8eef3;
    --mk-line: #cbd8e2;
    --mk-line-soft: #dfe7ee;
    --mk-fg: #0c1a24;
    --mk-fg-2: #3a5162;
    --mk-dim: #5b7484;
    --mk-accent: #0c847e;
    --mk-accent-deep: #0f5f8c;
    --mk-accent-wash: #d9f0ee;
    --mk-magenta: #b4176e;
    --mk-magenta-wash: #fbe4f0;
    --mk-ok: #0f7a44;
    --mk-warn: #8a5804;
    --mk-crit: #b52436;
    --mk-track: #dae3ea;
    --mk-on-accent: #ffffff;
    --mk-pick-red: #b52436;
    --mk-pick-green: #0f7a44;
    --mk-pick-blue: #1457c4;
    --mk-pick-violet: #7a27c9;
  }
`,_=v`
  :host {
    --mk-gap: 12px;
    --mk-mono: var(--mk-font, ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
      "Liberation Mono", monospace);
    --mk-sans: var(--mk-font, var(--paper-font-body1_-_font-family, "Roboto", system-ui,
      -apple-system, sans-serif));

    display: block;
    color: var(--mk-fg);
    font-family: var(--mk-sans);
    font-size: 15px;
    line-height: 1.55;
  }

  * {
    box-sizing: border-box;
  }

  .panel {
    background: var(--mk-surface);
    border: 1px solid var(--mk-line);
    padding: 15px 17px;
  }

  .label {
    font-family: var(--mk-mono);
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--mk-dim);
  }

  .value {
    font-family: var(--mk-mono);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  .grid {
    display: grid;
    gap: var(--mk-gap);
  }
  /* Grid items default to min-width:auto and grow to fit their content, which
     silently defeats any overflow-x container inside them: the card widens
     instead of the box scrolling, and the whole page moves sideways. */
  .grid > * {
    min-width: 0;
  }

  .ok {
    color: var(--mk-ok);
  }
  .warn {
    color: var(--mk-warn);
  }
  .crit {
    color: var(--mk-crit);
  }
  .magenta {
    color: var(--mk-magenta);
  }
  .accent {
    color: var(--mk-accent);
  }

  /* Wide content scrolls inside its own box so the page never does. */
  .scroll {
    overflow-x: auto;
  }

  /* A label/value row. Used by every view, so it lives here rather than being
     redefined in each of them. */
  .kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    padding: 5.5px 0;
    border-bottom: 1px dashed var(--mk-line-soft);
  }
  .kv:last-of-type {
    border-bottom: 0;
  }
  .kv > span {
    font-family: var(--mk-mono);
    font-size: 12.5px;
    color: var(--mk-dim);
    letter-spacing: 0.03em;
  }
  .kv > b {
    font-family: var(--mk-mono);
    font-size: 14px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  /* Decoded fault texts can run to a sentence; they wrap rather than push
     the card wider than the screen. */
  .kv > b.wrap {
    white-space: normal;
    text-align: right;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .head {
    display: flex;
    align-items: baseline;
    gap: 4px 12px;
    margin-bottom: 13px;
    /* A long second label (Ukrainian runs far longer than English) moves to
       its own line instead of squeezing the first into one word per line. */
    flex-wrap: wrap;
  }
  .head .label:first-child {
    flex: 1 1 auto;
  }
  /* A card's heading stands on a band of its own, apart from what is in it. */
  .panel > .head {
    align-items: center;
    margin: -15px -17px 14px;
    padding: 10px 17px;
    background: var(--mk-surface-2);
    border-bottom: 1px solid var(--mk-line);
    box-shadow: inset 3px 0 0 var(--mk-accent);
  }
  .panel > .head > .label:first-child {
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--mk-fg);
  }

  .note {
    font-family: var(--mk-mono);
    font-size: 12px;
    color: var(--mk-dim);
    margin-top: 12px;
    line-height: 1.7;
  }

  table {
    border-collapse: collapse;
    width: 100%;
  }
  th,
  td {
    text-align: left;
    padding: 7px 10px;
    font-family: var(--mk-mono);
    font-size: 13px;
    border-bottom: 1px solid var(--mk-line-soft);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  th {
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--mk-dim);
    font-weight: 500;
  }
  td {
    color: var(--mk-fg);
  }
  th.n,
  td.n {
    text-align: right;
  }
  tr.flagged {
    background: var(--mk-magenta-wash);
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }

  .storage {
    display: inline-block;
    margin-left: 6px;
    padding: 0 4px;
    border: 1px solid var(--mk-line);
    font-family: var(--mk-mono);
    font-size: 10px;
    font-weight: 400;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-transform: none;
    color: var(--mk-dim);
    vertical-align: 1px;
  }
  .storage.eeprom {
    border-color: var(--mk-warn);
    color: var(--mk-warn);
  }
`,jt="marstek_modbus_suite";function Ra(e){const t=new Map;for(const s of Object.values(e.entities)){if(s.platform!==jt||!s.device_id||!s.translation_key)continue;let a=t.get(s.device_id);if(!a){const i=e.devices[s.device_id];a={deviceId:s.device_id,name:i?.name_by_user||i?.name||"Marstek Venus",byKey:{}},t.set(s.device_id,a)}a.byKey[s.translation_key]=s.entity_id}return[...t.values()].sort((s,a)=>s.name.localeCompare(a.name))}const Da=0,Ws=1,La=2,Le=3,We=e=>e!==null&&e>=Ws&&e<=Le,G=["battery_rated_capacity","battery_total_energy"],ce=["battery_1_min_cell_temperature","min_cell_temperature"],Is=["device_model","device_name"],Wa=["vns_version","vms_version"],Yt=["internal_temperature","inverter_radiator_1_temperature","inverter_temperature_ntc_ch12"],Fs=["internal_mos1_temperature","inverter_radiator_2_temperature","inverter_temperature_ntc_ch5"],ns=e=>[`schedule_${e}_power`,`schedule_${e}_mode`],Ia=["device_name","software_version","battery_total_energy","schedule_1_mode"],Fa=["device_model","vns_version","battery_rated_capacity","schedule_1_power"],za={soc:"battery_soc",max_cell_voltage:"max_cell_voltage",min_cell_voltage:"min_cell_voltage",voltage:"battery_voltage",current:"battery_current",cycle_count:"battery_cycle_count",bms_version:"bms_version"},Ua=["custom_fw_calibration","custom_fw_calibration_power","custom_fw_calibration_hold_power","polling_mode"];class os{constructor(t,s){this.hass=t,this.device=s}get name(){return this.device.name}get deviceId(){return this.device.deviceId}isLegacyE(){return Fa.some(t=>this.entityId(t))?!1:Ia.some(t=>this.entityId(t))}isSinglePack(){return!this.entityId("battery_soc_1")&&!this.entityId("battery_1_max_cell_voltage")&&!!this.entityId("battery_soc")}packKey(t,s){const a=s==="soc"?`battery_soc_${t}`:`battery_${t}_${s}`;if(this.entityId(a)||t!==1)return a;const i=za[s];return i&&this.entityId(i)&&this.isSinglePack()?i:a}packNum(t,s){return this.num(this.packKey(t,s))}activeFaults(t){const s=this.state(t)?.attributes.active_faults;return Array.isArray(s)?s.map(a=>String(a)):null}rawValue(t){const s=this.state(t)?.attributes.raw_value;return typeof s=="number"&&Number.isFinite(s)?s:null}code(t){return this.rawValue(t)??this.num(t)}codeText(t){const s=this.str(t);return s!==null&&!Number.isFinite(Number(s))?s:null}faultTexts(t){return this.activeFaults(t)??this.activeFaults(`${t}_description`)??[]}isOn(t){return this.state(t)?.state==="on"}buttonKeys(){return Object.entries(this.device.byKey).filter(([t,s])=>s.startsWith("button.")&&!this.isOrphan(t)).map(([t])=>t)}isOrphan(t){return this.rawState(t)?.attributes.restored===!0}entityId(t){return this.device.byKey[t]}has(t){return this.state(t)!==null}state(t){const s=this.device.byKey[t];if(!s)return null;const a=this.hass.states[s];return!a||a.state==="unavailable"||a.state==="unknown"?null:a}num(t){const s=this.state(t);if(!s)return null;const a=Number(s.state);return Number.isFinite(a)?a:null}str(t){return this.state(t)?.state??null}unit(t){return this.state(t)?.attributes.unit_of_measurement??""}rawState(t){const s=this.device.byKey[t];return s&&this.hass.states[s]||null}attr(t,s,a){return this.rawState(t)?.attributes[s]??a}calibrating(){const t=this.str("custom_fw_calibration_status");return t==="running"||t==="balance_hold"||this.str("custom_fw_calibration")==="on"}locked(t){return!this.calibrating()||Ua.includes(t)?!1:!(this.attr("custom_fw_read_source","unlocked_while_calibrating",[])??[]).includes(t)}balancing(t){return this.rawState(`custom_fw_balancing_pack_${t}`)?.state==="on"}writable(t){const s=this.rawState(t);return!!s&&s.state!=="unavailable"&&!this.locked(t)}label(t){const s=this.hass.states[this.device.byKey[t]??""]?.attributes.friendly_name;if(!s)return t;const a=this.device.name;return a&&s.startsWith(a)&&s.length>a.length+1?s.slice(a.length).trim():s}sum(t){let s=0,a=!1;for(const i of t){const r=this.num(i);r!==null&&(s+=r,a=!0)}return a?s:null}firstKey(t){return t.find(s=>this.entityId(s))??null}numFirst(t){const s=this.firstKey(t);return s?this.num(s):null}inverterState(t){const a=this.num("battery_power"),i=this.num("ac_power"),r=this.num("solar_power_total"),n=a!==null&&a>30,c=i!==null&&i>30;return r!==null&&r>30&&n&&c?t?t("core.pv_passthrough"):"PV Passthrough":this.str("inverter_state")}cellsPerPack(){let t=0;for(let s=1;s<=32;s++)this.device.byKey[`battery_1_cell_${s}_voltage`]&&(t=s);return t}conductingPack(){let t=null;for(let s=1;s<=this.packCount();s++){const a=this.packNum(s,"mos_status");if(a===Le)return s;t===null&&We(a)&&(t=s)}return t}packCount(){let t=0;for(;this.device.byKey[`battery_${t+1}_max_cell_voltage`];)t++;if(t===0)return this.isSinglePack()?1:0;let s=t;for(;s>0&&this.isOrphan(`battery_${s}_max_cell_voltage`);)s--;s===0&&(s=t);let a=0;for(let i=1;i<=s;i++){const r=this.num(`battery_${i}_max_cell_voltage`);r!==null&&r>0&&(a=i)}return a||s}}const ls="Validation error: ",Tt=class Tt{constructor(t,s){this.hass=t,this.reader=s}call(t,s,a,i,r=!1){const n=this.reader.entityId(a);return n?this.hass.callService(t,s,{entity_id:n,...i},void 0,r?!1:void 0):Promise.resolve()}setNumber(t,s){return this.call("number","set_value",t,{value:s})}selectOption(t,s){return this.call("select","select_option",t,{option:s})}setSchedule(t,s){const a=this.reader.entityId(t);return a?this.hass.callWS({type:"marstek_modbus_suite/schedule/set",entity_id:a,...s}):Promise.resolve()}setText(t,s){return this.call("text","set_value",t,{value:s},!0)}async meterHits(){return(await this.hass.callWS({type:`${jt}/meter_search/hits`,device_id:this.reader.deviceId})).hits??[]}takeMeterHit(t){return this.hass.callWS({type:`${jt}/meter_search/take`,device_id:this.reader.deviceId,number:t})}setSwitch(t,s){return this.call("switch",s?"turn_on":"turn_off",t,{})}press(t,s){const a=this.reader.entityId(t);return a?this.hass.callWS({type:`${jt}/press_button`,entity_id:a,...s?{confirm_token:s}:{}}):Promise.resolve(void 0)}get isAdmin(){return this.hass.user?.is_admin!==!1}async warningText(t){if(t.translation_domain&&t.translation_key){const a=(await this.exceptionTexts(t.translation_domain))?.(`component.${t.translation_domain}.exceptions.${t.translation_key}.message`,t.translation_placeholders);if(a)return a}return t.warning??""}async errorText(t){const s=t??{};if(s.translation_domain&&s.translation_key){const r=(await this.exceptionTexts(s.translation_domain))?.(`component.${s.translation_domain}.exceptions.${s.translation_key}.message`,s.translation_placeholders);if(r)return r}const a=s.message??String(t);return a.startsWith(ls)?a.slice(ls.length):a}exceptionTexts(t){const s=`${this.hass.language||"en"}/${t}`;let a=Tt.exceptions.get(s);if(!a){const i=this.hass.loadBackendTranslation;a=i?i.call(this.hass,"exceptions",t).catch(()=>null):Promise.resolve(null),Tt.exceptions.set(s,a)}return a}};Tt.exceptions=new Map;let Q=Tt;function ja(e){return e?.code==="unauthorized"}function zs(e){return e?.code==="confirm_expired"}const Va="modulepreload",Ba=function(e){return"/"+e},cs={},se=function(t,s,a){let i=Promise.resolve();if(s&&s.length>0){let n=function(d){return Promise.all(d.map(m=>Promise.resolve(m).then(f=>({status:"fulfilled",value:f}),f=>({status:"rejected",reason:f}))))};document.getElementsByTagName("link");const c=document.querySelector("meta[property=csp-nonce]"),p=c?.nonce||c?.getAttribute("nonce");i=n(s.map(d=>{if(d=Ba(d),d in cs)return;cs[d]=!0;const m=d.endsWith(".css"),f=m?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${d}"]${f}`))return;const u=document.createElement("link");if(u.rel=m?"stylesheet":Va,m||(u.as="script"),u.crossOrigin="",u.href=d,p&&u.setAttribute("nonce",p),document.head.appendChild(u),m)return new Promise((w,S)=>{u.addEventListener("load",w),u.addEventListener("error",()=>S(new Error(`Unable to preload CSS for ${d}`)))})}))}function r(n){const c=new Event("vite:preloadError",{cancelable:!0});if(c.payload=n,window.dispatchEvent(c),!c.defaultPrevented)throw n}return i.then(n=>{for(const c of n||[])c.status==="rejected"&&r(c.reason);return t().catch(r)})},Ot={"tab.core":"OVERVIEW","tab.cells":"CELLS","tab.packs":"PACKS","tab.solar":"SOLAR","tab.energy":"ENERGY","tab.customfw":"CUSTOM FW","fwinfo.title":"Custom firmware","fwinfo.loading":"Reading from the battery…","fwinfo.failed":"This information could not be read. Restart Home Assistant after an update of the integration.","fwinfo.paused":"Polling is paused, nothing is read from the battery.","fwinfo.none":"No custom firmware was detected on this battery. A custom firmware can add functions the stock firmware does not offer, such as further settings and readings.","fwinfo.risk":"Custom firmware is not from Marstek. You flash it at your own risk.","fwinfo.older":"This is a custom build from before the identification block. Its registers therefore stay locked.","fwinfo.version":"Version","fwinfo.project":"Project","fwinfo.unknown_project":"Unknown project {id}","fwinfo.build":"Build","fwinfo.model":"Built for","fwinfo.stock_base":"Stock base","fwinfo.wrong_model":"This firmware reports a different model than the one set up here.","fwinfo.locked":"The registers of this firmware stay locked: its project is not part of the integration for this model yet.","fwinfo.versions":"Versions that belong together","fwinfo.too_old":"too old, at least {min}","fwinfo.unlisted":"This build is not in the project list of this Suite version, so the versions are not checked.","fwinfo.features":"Included functions","fwinfo.included":"Included","fwinfo.missing":"Not included","fwinfo.links":"More","fwinfo.link_list":"Available custom firmware","fwinfo.link_guide":"How to add your own firmware","fwinfo.hide":"Not interested, hide this tab","fwinfo.feature.0":"Device clock","fwinfo.feature.1":"Depth of discharge","fwinfo.feature.2":"Release margin of the discharge lock","fwinfo.feature.3":"Surplus feed-in","fwinfo.feature.4":"Power class","fwinfo.feature.5":"LED on/off and brightness","fwinfo.feature.6":"Bluetooth visibility","fwinfo.feature.7":"BMS forced charge flag","fwinfo.feature.8":"Maximum PV power","fwinfo.feature.9":"Self-consumption offset","fwinfo.feature.10":"CT profile","fwinfo.feature.11":"Capacity factor","fwinfo.feature.12":"Parallel operation","fwinfo.feature.13":"Calibration charge","fwinfo.feature.14":"Hold phase of the calibration","fwinfo.feature.15":"Pack selection for the calibration","fwinfo.feature.16":"Charge limit per pack and time since full","fwinfo.feature.17":"Off-grid charge source","fwinfo.feature.18":"Balancing with an empty pack","fwinfo.feature.19":"Diagnostic readings","fwinfo.feature.20":"Balancing state per pack","fwinfo.feature.21":"Schedules survive a restart","fwinfo.feature.22":"Fast block read","fwinfo.feature.23":"RS485 mode survives a restart","fwinfo.feature.24":"Cloud free: no Marstek cloud and no MQTT, Bluetooth stays","fwinfo.feature.25":"95 % intermediate stage when charging","fwinfo.feature.26":"Unlimited self-consumption offset","fwinfo.feature.27":"Peak Shaving","fwinfo.feature.28":"Fixed Shelly IP","fwinfo.feature.29":"Choose the meter type","fwinfo.feature.30":"Set the CT ID","fwinfo.feature.31":"Meter search","fwinfo.feature.other":"Feature {bit}","tab.system":"SYSTEM","tab.control":"CONTROL","update.available":"A new version of the integration is installed. This page still runs the old one.","update.reload":"Reload","control.power":"Power now","control.power_hint":"These two set the working point directly. Anything that regulates the battery from outside — a zero-feed-in automation, an energy manager — writes the same registers and will win within seconds.","control.limits":"Limits","control.limits_hint":"After the device restarts these three often read 0. The limit set earlier still applies and does not have to be written again.","control.limits_floor":"The two maximum powers start at {min} W and cannot be set to 0; the upper end, {max} W, comes from the device's entity (2500 W on the Venus D and E v3, 1450 W on the Venus A). To stop charging or discharging, set the force mode to standby or the power to 0.","control.mode":"Mode","control.mode_hint":"Has no effect while the device is being controlled over Modbus.","control.polling":"Polling","control.polling_hint":"Stops this battery being read at all and closes the connection, for a device switched off over the winter. Paused entities either keep their last reading or go unavailable, whichever you pick here. Readings are not restored after a Home Assistant restart.","control.backup_hint":"Switches the backup socket on and off.","control.rs485_hint":"Has to be on before the device takes Modbus control at all — from this page, from an automation, or from the integration. Switched off, the device regulates itself again.","control.overwritten":"Something else changed {names} right after this panel did. An external controller is writing the same registers.","control.schedules":"Schedules","control.schedules_axis":"times are the device's own, in its local time","control.schedules_hint":"A schedule needs a window, a power and at least one day before switching it on does anything. Positive power discharges, negative charges; −1 W runs self-consumption for the window. The end is not part of the window, and a window across midnight never runs - use two schedules. Enabled schedules may not overlap.","control.err.schedule_window":"Schedule {slot}: the start has to be before the end. Split a window across midnight into two schedules.","control.err.schedule_overlap":"Schedule {slot} would overlap schedule {other} on a shared day. The device runs only the first match.","control.err.schedule_time":"Schedule {slot}: start and end are HHMM times with minutes below 60.","control.no_schedules":"This battery exposes no schedules.","control.window":"Window","control.sched_power":"Power","control.days":"Days","control.active":"On","control.device":"Device","control.reset":"Restart device","control.reset_confirm":"Really restart","control.reset_title":"Restart device?","control.reset_message":"The battery drops the connection and restarts. Until it is back there are no readings, and it cannot be controlled either. The limits you set still apply afterwards.","control.cancel":"Cancel","control.opt.manual":"Manual","control.opt.anti_feed":"Anti-feed","control.opt.trade_mode":"Trade","control.opt.ai":"AI","control.opt.passive":"Passive","control.opt.rs485":"RS485 control","control.opt.standby":"Standby","control.opt.charge":"Charge","control.opt.discharge":"Discharge","control.opt.active":"On","control.opt.paused_unavailable":"Paused · entities unavailable","control.opt.paused_frozen":"Paused · entities frozen","control.day.monday":"Mon","control.day.tuesday":"Tue","control.day.wednesday":"Wed","control.day.thursday":"Thu","control.day.friday":"Fri","control.day.saturday":"Sat","control.day.sunday":"Sun","status.modbus":"MODBUS","status.modbus_offline":"MODBUS OFFLINE","status.modbus_offline_since":"MODBUS OFFLINE · last answer {time}","status.modbus_paused":"MODBUS PAUSED","status.modbus_paused_hint":"Polling is switched off for this battery. Nothing is being read, and the values below are whatever was last seen.","status.modbus_offline_hint":"The battery is not answering. Every value below is the last one read before the link dropped.","status.modbus_degraded":"The link answers, but registers timed out in the last poll.","common.pack":"PACK","common.pack_n":"pack {pack}","common.standby":"standby","common.active_pack":"active pack {pack}","common.active_pack_hint":"The pack the battery has switched in right now; the others are idle.","common.voltage":"Voltage","common.current":"Current","common.device":"Device","common.pack_entities_disabled":"Some readings of this pack are missing because their entities are disabled by default on this model: cell voltages, pack temperatures, protection and warning words, MOSFET status, battery profile. Enable the ones you want on the device page (Settings → Devices & services → Marstek Modbus Suite → this battery → entities), and they appear here once they report.","core.electrical":"Electrical · now","core.reserve":"Reserve · lifetime","core.stored":"Stored","core.capacity":"Capacity","core.stored_of_total":"Stored / total","core.usable":"Usable energy","core.to_full":"Energy to full","core.pv_passthrough":"PV Passthrough","core.runtime":"Runtime","core.to_empty":"Until empty","core.until_full":"Until full","core.until_pct":"Until {value} %","core.packs":"Packs","core.soc_bms":"SOC · BMS","core.soc_usable":"usable {value} %","core.discharging_to_house":"discharging","core.charging_from_grid":"charging","core.at_rest":"at rest","core.today_charged":"Charged today","core.today_discharged":"Discharged today","core.cell_delta":"Largest cell delta","core.internal_temp":"Device temperature","core.mppt_total":"MPPT total","core.in_pack":"in pack {pack}","core.no_delta":"no per-pack readings","cells.highest":"Highest cell","cells.lowest":"Lowest cell","cells.in_pack":"pack {pack}","cells.stack_spread":"Spread across stack","cells.stack_hint":"packs charge and discharge in turn, so a spread is expected","cells.mean_delta":"Mean delta in pack","cells.worst_pack":"widest: pack {pack}, {value} mV","cells.temp_span":"Cell temp. span in pack","cells.temp_span_pack":"widest: pack {pack}, {range}","cells.packs_online":"Detected packs","cells.cells_total":"{count} cells","cells.matrix_title":"Cell voltage range per pack · shared axis","cells.matrix_axis":"bar = lowest to highest cell · fixed axis 3.0 – 3.7 V","cells.matrix_legend":"The tick inside each bar is the pack's midpoint. A narrow bar is a balanced pack, a wide one is drift inside it, and a bar sitting apart from the others is a pack at a different level than the rest. The axis is fixed at 3.0 – 3.7 V and only widens, in steps of 0.1 V, when a pack reads outside it.","cells.no_ranges":"This battery reports no per-pack cell voltages.","cells.protection":"Protection and faults","cells.protection_all":"Protection · all {count} packs","cells.clear":"clear","cells.conducting":"Pack conducting","cells.conducting_none":"none — every pack disconnected","cells.conducting_hint":"The device works one pack at a time and switches that pack in while it does: charge MOSFET only, discharge MOSFET only, or both. A pack listed here is doing the work, not reporting a fault.","cells.mos_unexpected":"unexpected MOSFET status","cells.mos_off":"both MOSFETs off","cells.mos_charge":"charge only","cells.mos_discharge":"discharge only","cells.mos_both":"charge and discharge","cells.lock_on":"active","cells.lock_off":"inactive","cells.cell_voltages":"Cell voltages","cells.raised":"raised","cells.bms":"BMS","cells.bms_version":"BMS version","cells.uniform":"same on every pack","packs.device_reading":"as the device reports it","packs.mean_soc":"Mean of the packs","packs.from_n_packs":"from {count} packs","packs.spread":"Spread","packs.stored_total":"Stored energy","packs.of_max":"of {value} kWh possible","packs.per_pack":"Per pack","packs.nominal":"nominal, capacity ÷ packs","packs.cycles_mean":"Cycles","packs.cycles_basis":"mean across packs","packs.cycles_partial":"{have} of {total} packs report","packs.fill_title":"State of charge per pack","packs.fill_axis":"column height = SOC","packs.fill_legend":"The dashed line marks the discharge floor at {floor} %. Energy per pack is worked out from its SOC and the nominal pack size; the battery reports no energy figure of its own per pack.","packs.fill_legend_backup":"The dotted line at {backup} % is as far as the backup socket discharges during an outage.","packs.fill_legend_nofloor":"Energy per pack is worked out from its SOC and the nominal pack size; the battery reports no energy figure of its own per pack.","packs.none":"This battery reports no per-pack state of charge.","packs.table_title":"Every pack in detail","packs.table_legend":"Nothing is highlighted until the spread above reaches {spread} %; then the packs further than {points} % from the median pack are. While the stack stays together, columns and rows stay quiet. A pack that reports a high SOC at a low cell voltage is worth a second look: the two readings disagree.","packs.conducting":"conducting now","packs.col_soc":"SOC","packs.col_energy":"kWh","packs.col_min":"Cell min","packs.col_max":"Cell max","packs.col_delta":"Delta","packs.col_voltage":"Voltage","packs.col_current":"Current","packs.col_cycles":"Cycles","packs.col_mos":"MOSFET","packs.col_env":"Ambient","packs.col_ntc":"NTC 1–4","solar.active":"ACTIVE","solar.floating":"FLOATING","solar.summary":"All inputs","solar.some_active":"carrying power","solar.all_idle":"nothing connected","solar.note_active":"Voltage follows the panels and power follows the sun through the day.","solar.note_floating":"All inputs sit at a low voltage without current, which is what an unused MPPT input looks like. Connect panels and the voltage rises to module level.","solar.diagnostics":"Diagnostics","solar.channels_reporting":"Inputs reporting","solar.none":"This battery has no MPPT inputs.","energy.today":"Today","energy.month":"This month","energy.lifetime":"Since commissioning","energy.charged":"charged kWh","energy.discharged":"discharged kWh","energy.loss":"Loss","energy.returned":"Returned","energy.rte":"Round trip","energy.rte_hint":"Round-trip efficiency is how much of the energy put into the battery comes back out of it. Conversion efficiency is the loss in the moment, at the current operating point.","energy.efficiency":"Efficiency compared","energy.throughput":"Throughput and wear","energy.gap_hint":"The monthly figure sits {value} points below the lifetime one. That gap is not conversion loss but standby draw between cycles: the shallower the cycling, the heavier it weighs.","system.no_faults":"No fault register is raised.","system.faults_raised":"Raised: {list}","system.grid_wait":"The inverter is waiting for the grid release (alarm word bit 0). This is not a fault; it clears once the grid is accepted.","system.bms_lock_active":"BMS lock active: the BMS holds the pack MOSFETs open after a fault, so the battery neither charges nor discharges.","system.bms_factory_mode":"BMS factory mode is on: the BMS is not in its normal operating mode.","system.device":"Device","system.packs":"Battery packs","system.firmware":"Firmware","system.connection":"Connection","system.faults":"Fault registers","system.control":"Control and limits","system.thermal":"Thermal and electrical","system.cell_temp_max_all":"Cell temperature, highest (all packs)","system.cell_temp_min_all":"Cell temperature, lowest (all packs)","system.cell_temp_max":"Cell temperature, highest","system.cell_temp_min":"Cell temperature, lowest","system.cell_temp_max_bms":"Cell temperature, highest (BMS)","system.cell_temp_min_bms":"Cell temperature, lowest (BMS)","system.cell_temp_holder":"Pack {packs}","system.set_charge_power":"Charge power set-point","system.set_discharge_power":"Discharge power set-point","system.set_power_hint":"Currently requested by the controller (force mode, schedule or an external controller); not the measured power.","system.selftest_5":"Ethernet chip reports another version than expected (harmless)","system.selftest_5_hint":"The self-test compares the version of the Ethernet chip (CH395) with the one the firmware expects: the chip reports 0x4A instead of 0x4B. Measured on two Venus D with a working LAN, harmless. A real SRAM fault would stop the controller; the real faults are 2 (EEPROM) and 3 (flash).","system.ceiling_used":"The panel treats {value} % as the charge ceiling, read from this register.","system.ceiling_ignored":"This register reads {value} %, outside its own {min}-100 range, so the device is not using it. The panel charges towards 100 % instead.","maint.title":"Maintenance · danger zone","maint.warning":"These commands act on the device directly. Several of them cannot be undone - a factory reset deletes the Wi-Fi and cloud settings. Use them only when you know what they do.","maint.buttons":"Commands","maint.none":"No command is enabled for this battery. The command entities are disabled by default; enable the ones you need on the device page and they appear here.","maint.buttons_hint":"A command with a two-step confirmation shows the integration's warning first and is only sent when you confirm within its time window.","maint.press":"Press","maint.run":"Run","maint.pressing":"Sending…","maint.confirm":"Send now","maint.close":"Close","maint.countdown":"Confirm within {seconds} s. Nothing has been sent yet.","maint.expired":"The confirmation window has run out. Nothing was sent. Close this and press the command again to start over.","maint.admin_required":"This needs an administrator account. Ask a Home Assistant administrator to do it.","maint.sent":"{name}: sent.","maint.cancelled":"{name}: cancelled, nothing was sent.","maint.ask_message":"This command is sent on the first press, without a confirmation step of the integration. Send it now?","settings.title":"Settings","settings.scheme":"Colour scheme","settings.scheme_hint":"Each scheme brings its own light and dark version. The swatch is painted in the scheme it offers.","settings.scheme_theme":"follows your theme","settings.appearance":"Appearance","settings.mode":"Light or dark","settings.mode.auto":"Home Assistant","settings.mode.dark":"Dark","settings.mode.light":"Light","settings.mode_ha":"This scheme takes its colours from your Home Assistant theme, which already decides light or dark.","settings.font":"Typeface","settings.font.technical":"Technical","settings.font.standard":"Standard","settings.font.system":"System","settings.font.rounded":"Rounded","settings.font.verdana":"Verdana","settings.digits":"Decimal places","settings.digits.normal":"Normal","settings.digits.more":"One more","settings.spread":"Pack spread","settings.spread_hint":"When the packs count as having drifted apart. The device works one pack at a time, so during normal operation they routinely sit a good ten points apart — that is the design working. The table only marks individual packs once the spread itself reaches the warning level.","settings.spread_warn":"Warn above","settings.spread_crit":"Critical above","settings.start_tab":"Tab when opening","settings.start_tab.last":"Last used","settings.start_tab_hint":"A fixed tab that the battery cannot fill falls back to the overview.","settings.tabs":"Tabs","settings.tabs_hint":"Greyed out means this battery does not report what the tab shows, so hiding it is not a choice you have to make.","settings.always":"always shown","settings.unavail.cells":"no per-cell voltages","settings.unavail.packs":"no state of charge per pack","settings.unavail.solar":"no PV inputs","settings.unavail.control":"no writable registers","settings.scale":"Scale","settings.width":"Content width","settings.width.full":"Full width","settings.screen_hint":"Scale and width belong to this browser: a phone and a 4K monitor want different answers, so they are not carried across devices or included in the export.","settings.storage":"Stored settings","settings.reset":"Reset to defaults","settings.transfer":"Import / export","settings.transfer_hint":"Copy this out, paste it in somewhere else. Scale and width are not part of it.","settings.transfer_bad":"That is not a settings object.","settings.import":"Apply pasted","settings.export_again":"Show current","settings.storage_hint":"Everything except scale and width is stored in Home Assistant under your user, so the same panel follows you to every device. Other people keep their own.","settings.offline":"Home Assistant did not answer, so nothing changed here will be kept. Reload the panel to try again.","empty.no_device":"No Marstek battery found","empty.no_device_hint":"This panel reads the Marstek Modbus Suite integration. Add a battery there first.","common.unavailable":"—","tab.overview":"ALL BATTERIES","overview.empty":"No battery chosen. Pick the batteries for this view under Settings, Batteries.","overview.open":"Open this battery","overview.temp_max":"Temperature (max)","overview.status.ok":"No fault","overview.status.warn":"Warning","overview.status.crit":"Fault","overview.status.offline":"Offline","settings.start_device":"Battery shown on opening","settings.start_device.last":"Last used","settings.start_device_hint":"Which battery the panel opens on. Follows you across your devices; “Last used” keeps the battery picked last in this browser.","settings.slots":"Compact overview","settings.slot":"Position {n}","settings.slot.none":"— empty —","settings.slots_hint":"Which batteries the tab All batteries shows, in order. Two sit side by side, three put the third across the full width below, four make two by two. Leave all empty to show every battery, up to four.","settings.unavail.overview":"needs two or more batteries","code.mppt_error.0":"No error","code.mppt_error.1088":"Battery over-voltage","code.mppt_error.1089":"Battery over-current","code.mppt_error.1093":"MPPT chip over-temperature","code.mppt_error.1094":"PV4 over-current","code.mppt_error.1095":"PV3 over-current","code.mppt_error.1096":"PV2 over-current","code.mppt_error.1097":"PV1 over-current","code.mppt_error.1098":"PV4 reverse current","code.mppt_error.1099":"PV3 reverse current","code.mppt_error.1100":"PV2 reverse current","code.mppt_error.1101":"PV1 reverse current","code.mppt_error.1105":"PE (earth) voltage warning","code.mppt_error.1106":"PE (earth) over-voltage","code.mppt_error.1107":"Battery over-voltage (hardware trip)","code.mppt_error.1109":"PV4 over-voltage","code.mppt_error.1110":"PV3 over-voltage","code.mppt_error.1111":"PV2 over-voltage","code.mppt_error.1112":"PV1 over-voltage","code.mppt_error.1123":"PV4 over-current (hardware trip)","code.mppt_error.1124":"PV3 over-current (hardware trip)","code.mppt_error.1125":"PV2 over-current (hardware trip)","code.mppt_error.1126":"PV1 over-current (hardware trip)","code.mppt_error.1127":"Radiator 1 above 90 °C","code.mppt_error.1128":"Radiator 2 above 90 °C","code.mppt_error.1129":"Ambient above 90 °C","code.mppt_error.1130":"Battery over-current (hardware trip)","code.mppt_warning.0":"No warning","code.mppt_warning.1345":"MPPT power or voltage reference out of range","code.mppt_warning.1363":"Power derating, radiator or ambient above 73 °C","code.mppt_warning.1364":"Radiator 1 sensor open or shorted","code.mppt_warning.1365":"Radiator 2 sensor open or shorted","code.mppt_warning.1366":"Ambient sensor open or shorted","code.mppt_warning.1367":"MPPT chip above 85 °C","code.mppt_warning.1368":"Radiator 1 above 73 °C","code.mppt_warning.1369":"Radiator 2 above 73 °C","code.mppt_warning.1370":"Ambient above 73 °C","customfw.control":"Operation and control","customfw.pv":"PV and surplus","customfw.battery":"Battery","customfw.calibration":"Calibration charge","customfw.balancing":"Cell balancing","customfw.meter":"Meter (CT)","customfw.device":"Device","customfw.energy":"Energy","customfw.codes":"Fault codes","customfw.yes":"Yes","customfw.no":"No","customfw.firmware_default":"Firmware default","customfw.external":"Grid-independent charge source","customfw.external_on":"Switch on","customfw.external_off":"Switch off","customfw.external_state":"State","customfw.external_hint":"Switching on and off only without a grid at the plug! While on, the device feeds nothing into the grid plug; charging and the backup socket keep working. Order: unplug, switch on, then connect the grid-independent charge source and set the charge power.","customfw.packs_for_run":"Packs for this run","customfw.pack_skipped":"(skipped)","customfw.recommended_hint":"Framed packs are recommended: {days} days without a full charge, or cells {delta} mV apart or more.","customfw.start_recommended":"Start recommended","customfw.start_chosen":"Start ticked","customfw.start_all":"Start all","customfw.no_pack_chosen":"No pack to charge: all are full.","customfw.packs_running":"Being calibrated","customfw.packs_selected":"Selected for the next run","customfw.all_packs":"All packs","customfw.calibration_blocked":"No calibration while the grid-independent charge source is on.","customfw.external_grid_hint":"While on, the inverter accepts a grid of 50 Hz up to 53 Hz (connecting up to 52.5 Hz), for example from a generator.","customfw.low_balancing_hint":"While on, every pack that rests empty (lowest cell 2.75 to 3.0 V, spread of 30 mV or more, 30 minutes without charging or discharging) brings its higher cells down. This uses some charge and runs for at most 6 hours per empty spell. Charging ends it.","customfw.intermediate_stage_hint":"While on, all packs are charged to 95 % first and then to 100 % (or to the charge limit). If a pack falls below 90 %, a new round begins. No effect with a charge limit of 95 % or less. Off again after a restart of the control.","customfw.opt.none":"no meter","customfw.opt.shelly_3em":"Shelly three-phase · UDP 1010","customfw.opt.shelly_em1_2222":"Shelly one channel · UDP 2222","customfw.opt.shelly_em1_2223":"Shelly one channel · UDP 2223","customfw.opt.ct_hme4":"Marstek CT HME-4 · UDP 12345","customfw.opt.ct_hme3":"Marstek CT HME-3 · UDP 12345","customfw.opt.ct_smr0":"Marstek CT SMR-0 · UDP 12345","customfw.opt.ct_smr1":"Marstek CT SMR-1 · UDP 12345","customfw.opt.ct_smr2":"Marstek CT SMR-2 · UDP 12345","customfw.opt.ct_tpm2":"Marstek CT TPM2-0 · UDP 12345","customfw.opt.p1":"P1","customfw.opt.ecotracker":"EcoTracker","customfw.opt.stormone":"StormOne","customfw.opt.zero":"Off (0 W)","customfw.opt.offset":"Offset","customfw.opt.peak_shaving":"Peak Shaving","customfw.meter_unsupported":"Not supported: P1, EcoTracker and StormOne. These HTTP meters work in no version of this custom firmware.","customfw.meter_unsupported_set":"{name} is configured: the custom firmware does not support this meter. Choose another meter type.","customfw.meter_rpc":"“RPC over UDP” with the port named above has to be enabled on the Shelly.","customfw.meter_smr2":"SMR-2: a control of its own. Offset and peak shaving have no effect. The battery discharges to cover grid import but does not charge from surplus by the meter values.","customfw.meter_ip_hint":"0.0.0.0 looks for the Shelly by itself.","customfw.meter_ct_hint":"12 characters (0-9, a-z, A-Z). An empty field deletes the ID.","customfw.search_start":"Search meter","customfw.search_cancel":"Cancel search","customfw.search_running":"Searching","customfw.search_progress":"{asked}/254 · {hits} hits","customfw.search_take":"Take over","customfw.search_nothing":"Nothing found.","customfw.search_hint":"Looks only for the configured type in the own subnet (/24) and takes several minutes; meanwhile the control gets no meter values. Whether a real CT answers the search is not verified yet.","customfw.threshold_hint":"With peak shaving: power at the meter, + import, - feed-in. A negative discharge threshold feeds the grid from the battery.","customfw.threshold_order":"The charge threshold is above the discharge threshold. The discharge threshold then applies to both directions.","customfw.external_power_hint":"The charge power above applies only while the source is on, and then whatever the mode. 0 = no power of its own. After a restart of the device it is 0 again.","control.external_locked":"Locked while the grid-independent charge source is on. Only its charge power applies then.","customfw.calibration_ask":"The calibration charge fills the battery, from the grid too. From control 9023 the device takes hardly any other changes meanwhile.","customfw.external_ask":"Unplug the grid plug first: switching on and off only works without a grid at the plug. The device then feeds nothing into the grid plug.","customfw.external_ask_off":"Unplug the grid plug first: switching on and off only works without a grid at the plug.","common.balancing":"Balancing active","customfw.state_on":"On","customfw.state_off":"Off","customfw.no_flags":"None","storage.eeprom":"Stored permanently in the device. Every write wears the memory, so do not change it over and over from an automation.","storage.ram":"Held in working memory only. Changing it often wears nothing out.","storage.legend":"EEPROM: writing wears the permanent memory, so do not set it from a repeating automation. RAM: working memory only. No badge: not verified.","customfw.calibration_start":"Start calibration","customfw.calibration_stop":"Stop calibration","customfw.limit":"SoC limits","customfw.since_full":"Since the last full charge","customfw.days":"{count} d","customfw.cycles":"{count} cycles","customfw.limit_per_pack":"The maximum SoC applies to each pack on its own.","customfw.limit_needs_bms":"The maximum SoC needs BMS 7024 (release 703) on every pack.","control.no_target":"no target","panel.calibrating":"Calibration charge running: the device accepts no other changes until it ends.","customfw.opt.anti_feed":"Anti-feed","customfw.opt.manual":"Manual","customfw.opt.passive":"Passive","customfw.opt.ai":"AI","customfw.opt.rs485":"RS485 control","customfw.opt.standby":"Standby","customfw.opt.charge":"Charge","customfw.opt.discharge":"Discharge","customfw.opt.target_soc":"Target SoC","customfw.opt.idle":"Not started","customfw.opt.running":"Running","customfw.opt.finished":"Finished","customfw.opt.stopped":"Stopped","customfw.opt.pack_timeout":"Aborted: pack took more than 8 h","customfw.opt.no_current":"Aborted: no charge current","customfw.opt.never_full":"Aborted: pack does not get full","customfw.opt.packs_changed":"Aborted: packs changed or BMS lost","customfw.opt.mode_changed":"Aborted: mode or charge setting changed","customfw.opt.device_error":"Aborted: device error","customfw.opt.grid_lost":"Aborted: grid lost","customfw.opt.balance_hold":"Running: balancing hold","customfw.opt.finished_hold_timeout":"Finished: pack ended after 60 min","customfw.opt.w800":"800 W","customfw.opt.w2200":"2200 W","customfw.opt.w2500":"2500 W","customfw.opt.off":"Off","customfw.opt.standard":"Standard","customfw.opt.house_battery_grid":"House → battery → grid","customfw.opt.0":"0","customfw.opt.1":"1","customfw.opt.2":"2","customfw.opt.ready":"Ready","customfw.opt.on":"On"},Us={de:()=>se(()=>import("./marstek-modbus-lang-de.js"),[]).then(e=>e.de),nl:()=>se(()=>import("./marstek-modbus-lang-nl.js"),[]).then(e=>e.nl),uk:()=>se(()=>import("./marstek-modbus-lang-uk.js"),[]).then(e=>e.uk)};["en",...Object.keys(Us)].sort();const zt={en:Ot};function Ha(e){return e.split("-")[0].toLowerCase()}async function Ka(e){const t=Ha(e);if(zt[t])return zt[t];const s=Us[t];if(!s)return Ot;try{return zt[t]=await s(),zt[t]}catch{return Ot}}function Ga(e,t,s){let a=e[t]??Ot[t]??t;if(s)for(const[i,r]of Object.entries(s))a=a.replace(`{${i}}`,String(r));return a}const wt="—";class ds{constructor(t,s=0,a=!1){this.language=t,this.extra=s,this.amPm=a,this.cache=new Map}get extraDigits(){return this.extra}formatter(t){const s=String(t);let a=this.cache.get(s);return a||(a=new Intl.NumberFormat(this.language||"en",{minimumFractionDigits:t,maximumFractionDigits:t}),this.cache.set(s,a)),a}num(t,s=0){return t==null||!Number.isFinite(t)?wt:this.formatter(s+this.extra).format(t)}signed(t,s=0){if(t==null||!Number.isFinite(t))return wt;const a=this.formatter(s+this.extra).format(Math.abs(t));return t>0?`+${a}`:t<0?`−${a}`:a}version(t){return t==null||t===""?wt:/^\d{4}$/.test(t)?`${t.slice(0,3)}.${t.slice(3)}`:t}duration(t){if(t==null||!Number.isFinite(t))return wt;const s=Math.round(Math.abs(t)*60),a=Math.floor(s/60),i=s%60,r=t<0?"−":"";return a===0?`${r}${this.formatter(0).format(i)} min`:i===0?`${r}${this.formatter(0).format(a)} h`:`${r}${this.formatter(0).format(a)} h ${this.formatter(0).format(i)} min`}millivolts(t){return t==null||!Number.isFinite(t)?wt:this.formatter(0).format(Math.round(t*1e3))}}function Ya(e){const t=e.locale?.time_format??"language";if(t==="12")return!0;if(t==="24")return!1;const s=t==="system"?void 0:e.language;return new Date(2023,0,1,22,0).toLocaleTimeString(s).includes("10")}function Vt(e,t){if(e===null||e<0)return"";const s=Math.floor(e/100),a=e%100;if(s>23||a>59)return"";const i=String(a).padStart(2,"0");return t?`${s%12||12}:${i} ${s<12?"AM":"PM"}`:`${String(s).padStart(2,"0")}:${i}`}function qa(e,t,s){const a=/^(\d{1,2})(?:[:.]?(\d{2}))?\s*(?:([ap])\.?(?:m\.?)?)?$/i.exec(e.trim());if(!a)return null;let i=Number(a[1]);const r=Number(a[2]??0),n=a[3]?.toLowerCase();if(n){if(i<1||i>12)return null;i=i%12+(n==="p"?12:0)}else t&&i>=1&&i<=12&&(i=i%12+(s!==null&&s>=1200?12:0));return i>23||r>59?null:i*100+r}var Xa=Object.defineProperty,Za=Object.getOwnPropertyDescriptor,ft=(e,t,s,a)=>{for(var i=a>1?void 0:a?Za(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Xa(t,s,i),i};const ae=8,hs=6;let Y=class extends k{constructor(){super(...arguments),this.kind="",this.text="",this.open=!1,this.pinned=!1,this.frame=0,this.follow=()=>{this.place(),this.frame=requestAnimationFrame(this.follow)},this.toggle=e=>{if(e.preventDefault(),e.stopPropagation(),this.pinned){this.close();return}this.pinned=!0,this.open=!0},this.enter=e=>{e.pointerType==="mouse"&&(this.open=!0)},this.leave=e=>{e.pointerType==="mouse"&&!this.pinned&&this.close()},this.close=()=>{this.pinned=!1,this.open=!1},this.outside=e=>{e.composedPath().includes(this)||this.close()},this.escape=e=>{e.key==="Escape"&&this.close()}}render(){return o`
      <button
        type="button"
        class="storage ${this.kind}"
        aria-expanded=${this.open}
        aria-describedby="tip"
        @click=${this.toggle}
        @pointerenter=${this.enter}
        @pointerleave=${this.leave}
        @blur=${this.close}
      >
        ${this.kind.toUpperCase()}
      </button>
      <span class="tip" id="tip" role="tooltip" popover="manual" ?hidden=${!this.open}
        >${this.text}</span
      >
    `}updated(e){e.has("open")&&(this.open?(this.tip.showPopover?.(),document.addEventListener("pointerdown",this.outside,!0),document.addEventListener("keydown",this.escape,!0),this.follow()):(e.get("open")&&this.tip.hidePopover?.(),this.detach()))}disconnectedCallback(){this.close(),this.detach(),super.disconnectedCallback()}detach(){cancelAnimationFrame(this.frame),document.removeEventListener("pointerdown",this.outside,!0),document.removeEventListener("keydown",this.escape,!0)}place(){const e=this.tip;e.style.left="0px",e.style.top="0px";const t=e.getBoundingClientRect(),s=t.width/e.offsetWidth||1,a=this.badge.getBoundingClientRect(),i=document.documentElement.clientWidth-ae-t.width,r=Math.max(ae,Math.min(a.left+a.width/2-t.width/2,i));let n=a.bottom+hs;n+t.height>window.innerHeight-ae&&(n=a.top-hs-t.height),e.style.left=`${(r-t.left)/s}px`,e.style.top=`${(n-t.top)/s}px`}};Y.styles=[_,v`
      :host {
        display: inline-block;
        font-size: inherit;
      }
      button.storage {
        position: relative;
        background: none;
        cursor: help;
        -webkit-tap-highlight-color: transparent;
      }
      /* A finger needs more than the badge itself to aim at. */
      button.storage::after {
        content: "";
        position: absolute;
        inset: -9px -6px;
      }
      button.storage:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      .tip {
        position: fixed;
        inset: auto;
        margin: 0;
        width: max-content;
        max-width: min(280px, calc(100vw - 16px));
        padding: 9px 12px;
        background: var(--mk-surface-2);
        border: 1px solid var(--mk-fg-2);
        color: var(--mk-fg);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        font-weight: 400;
        letter-spacing: normal;
        line-height: 1.6;
        text-transform: none;
        text-align: left;
        white-space: normal;
        z-index: 10;
      }
      .tip[hidden] {
        display: none;
      }
    `];ft([h({type:String})],Y.prototype,"kind",2);ft([h({type:String})],Y.prototype,"text",2);ft([g()],Y.prototype,"open",2);ft([Ne("button")],Y.prototype,"badge",2);ft([Ne(".tip")],Y.prototype,"tip",2);Y=ft([b("mk-hint")],Y);var Ja=Object.defineProperty,Ie=(e,t,s,a)=>{for(var i=void 0,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=n(t,s,i)||i);return i&&Ja(t,s,i),i};const Qa=["reset_device","custom_fw_ct_profile"],ti=[1,2,3,4],He=class He extends k{storageTag(t){if(Qa.includes(t))return l;const s=this.reader.attr(t,"write_storage","");return s!=="eeprom"&&s!=="ram"?l:o`<mk-hint kind=${s} text=${this.t(`storage.${s}`)}></mk-hint>`}kv(t,s=1,a={}){const i=this.reader;if(!i.entityId(t))return l;const r=i.state(t);if(!r)return l;if(a.version)return o`
        <div class="kv" title=${a.title||l}>
          <span>${a.label??i.label(t)}</span>
          <b class=${a.tone??""}>${this.fmt.version(r.state)}</b>
        </div>
      `;const n=a.raw?null:i.num(t),c=i.unit(t),p=n===null?r.state:`${this.fmt.num(n,s)}${c?` ${c}`:""}`,d=a.wrap??n===null;return o`
      <div class="kv" title=${a.title||l}>
        <span>${a.label??i.label(t)}</span>
        <b class="${a.tone??""} ${d?"wrap":""}">${p}</b>
      </div>
    `}codeLabel(t){const s=this.reader,a=s.codeText(t);if(a===null)return null;const i=s.code(t);if(i!==null){const r=`code.${t}.${i}`,n=this.t(r);if(n!==r)return n}return a}codeRow(t,s=""){const a=this.reader;if(!a.entityId(t)||!a.state(t))return l;const i=this.codeLabel(t);if(i===null)return this.kv(t,0,{raw:!0,tone:s});const r=a.code(t);return this.row(a.label(t),i,s,{title:r===null?void 0:String(r),wrap:!0})}kvFirst(t,s=1,a={}){const i=t.find(r=>this.reader.entityId(r));return i?this.kv(i,s,a):l}packElectrical(){const t=this.reader;if(!t.entityId("battery_1_voltage"))return[this.kv("battery_voltage",2),this.kv("battery_current",2)];const s=t.conductingPack(),a=s===null?this.t("common.standby"):this.t("common.active_pack",{pack:s}),i=this.t("common.active_pack_hint");if(s===null){const r=this.t("common.unavailable");return[this.row(`${this.t("common.voltage")} · ${a}`,r,"",{title:i}),this.row(`${this.t("common.current")} · ${a}`,r,"",{title:i})]}return[this.kv(`battery_${s}_voltage`,2,{label:`${this.t("common.voltage")} · ${a}`,title:i}),this.kv(`battery_${s}_current`,2,{label:`${this.t("common.current")} · ${a}`,title:i})]}row(t,s,a="",i={}){return o`
      <div class="kv">
        <span>${t}</span>
        <b class="${a} ${i.wrap?"wrap":""}" title=${i.title||l}>${s}</b>
      </div>
    `}unitOf(...t){for(const s of t){const a=this.reader.unit(s);if(a)return a}return""}disabledPackNote(t){const s=this.reader;return!s.isSinglePack()||!t.filter(i=>!s.entityId(s.packKey(1,i))).length?l:o`<div
      class="panel note"
      role="note"
      style="margin:0 0 var(--mk-gap);border-color:var(--mk-warn)"
    >
      ${this.t("common.pack_entities_disabled")}
    </div>`}get packs(){return Array.from({length:this.reader.packCount()},(t,s)=>s+1)}packCellTemps(t){return ti.map(s=>this.reader.num(`battery_${t}_cell_temperature_${s}`)).filter(s=>s!==null)}cellTempExtremes(){const t=this.packs.map(i=>({pack:i,temps:this.packCellTemps(i)})).filter(i=>i.temps.length>0);if(!t.length)return null;const s=Math.max(...t.map(i=>Math.max(...i.temps))),a=Math.min(...t.map(i=>Math.min(...i.temps)));return{hi:{value:s,packs:t.filter(i=>Math.max(...i.temps)===s).map(i=>i.pack)},lo:{value:a,packs:t.filter(i=>Math.min(...i.temps)===a).map(i=>i.pack)}}}};He.styles=[_];let $=He;Ie([h({attribute:!1})],$.prototype,"reader");Ie([h({attribute:!1})],$.prototype,"fmt");Ie([h({attribute:!1})],$.prototype,"t");var ei=Object.defineProperty,si=Object.getOwnPropertyDescriptor,Dt=(e,t,s,a)=>{for(var i=a>1?void 0:a?si(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&ei(t,s,i),i};const de=118,he=97,ai=2*Math.PI*de,ii=2*Math.PI*he;let st=class extends k{constructor(){super(...arguments),this.soc=null,this.usable=null,this.caption="",this.sub=""}arc(e,t){const s=e===null?0:Math.min(Math.max(e,0),100);return`${t*s/100} ${t}`}render(){const e=this.soc===null?"—":Math.round(this.soc).toString();return o`
      <svg
        viewBox="0 0 300 268"
        role="img"
        aria-label=${this.soc===null?this.caption:`${this.caption} ${Math.round(this.soc)} %`}
      >
        <defs>
          <linearGradient id="mk-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="var(--mk-accent)" />
            <stop offset="100%" stop-color="var(--mk-accent-deep)" />
          </linearGradient>
        </defs>

        <circle class="track" cx="150" cy="134" r=${de} stroke-width="15" />
        <circle
          class="arc-outer"
          cx="150"
          cy="134"
          r=${de}
          stroke-width="15"
          stroke-dasharray=${this.arc(this.soc,ai)}
          transform="rotate(-90 150 134)"
        />

        ${this.usable===null?l:as`
              <circle class="track" cx="150" cy="134" r=${he} stroke-width="5" />
              <circle
                class="arc-inner"
                cx="150" cy="134" r=${he} stroke-width="5"
                stroke-dasharray=${this.arc(this.usable,ii)}
                transform="rotate(-90 150 134)"
              />
            `}

        <text class="num" x="146" y="132" text-anchor="middle">${e}</text>
        <text class="pct" x="196" y="132" text-anchor="start">%</text>
        <text class="cap" x="150" y="158" text-anchor="middle">${this.caption}</text>
        ${this.sub?as`<text class="sub" x="150" y="186" text-anchor="middle">${this.sub}</text>`:l}
      </svg>
    `}};st.styles=[_,v`
      :host {
        display: block;
      }
      svg {
        width: 100%;
        max-width: 320px;
        height: auto;
        display: block;
        margin: 0 auto;
      }
      .track {
        fill: none;
        stroke: var(--mk-track);
      }
      .arc-outer {
        fill: none;
        stroke: url(#mk-ring);
        stroke-linecap: butt;
      }
      .arc-inner {
        fill: none;
        stroke: var(--mk-magenta);
      }
      text {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
      }
      .num {
        fill: var(--mk-fg);
        font-size: 66px;
        font-weight: 600;
      }
      .pct {
        fill: var(--mk-dim);
        font-size: 21px;
      }
      .cap {
        fill: var(--mk-dim);
        font-size: 12.5px;
        letter-spacing: 3.5px;
      }
      .sub {
        fill: var(--mk-magenta);
        font-size: 14px;
      }
    `];Dt([h({type:Number})],st.prototype,"soc",2);Dt([h({type:Number})],st.prototype,"usable",2);Dt([h({type:String})],st.prototype,"caption",2);Dt([h({type:String})],st.prototype,"sub",2);st=Dt([b("mk-gauge")],st);var ri=Object.defineProperty,ni=Object.getOwnPropertyDescriptor,Z=(e,t,s,a)=>{for(var i=a>1?void 0:a?ni(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&ri(t,s,i),i};let F=class extends k{constructor(){super(...arguments),this.label="",this.value="—",this.unit="",this.foot="",this.tone="",this.bar=null,this.max=null}get fill(){return this.bar===null||this.max===null||this.max===0?null:Math.min(Math.max(this.bar/this.max*100,0),100)}render(){const e=this.fill;return o`
      <div class="label">${this.label}</div>
      <div class="num ${this.tone}">
        ${this.value}${this.unit?o`<span class="unit">${this.unit}</span>`:l}
      </div>
      ${e===null?l:o`<div class="track"><i style="width:${e}%"></i></div>`}
      ${this.foot?o`<div class="foot">${this.foot}</div>`:l}
    `}};F.styles=[_,v`
      :host {
        display: block;
        background: var(--mk-surface);
        border: 1px solid var(--mk-line);
        padding: 15px 17px;
      }
      .num {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        font-size: 24px;
        margin-top: 5px;
        letter-spacing: -0.01em;
      }
      .unit {
        font-size: 12.5px;
        color: var(--mk-dim);
        margin-left: 4px;
        font-weight: 400;
      }
      .track {
        height: 5px;
        background: var(--mk-track);
        margin-top: 9px;
        position: relative;
        overflow: hidden;
      }
      .track > i {
        position: absolute;
        inset: 0 auto 0 0;
        display: block;
        background: var(--mk-accent);
      }
      .foot {
        font-family: var(--mk-mono);
        font-size: 12px;
        color: var(--mk-dim);
        margin-top: 7px;
        line-height: 1.6;
      }
      .ok > i,
      :host([tone="ok"]) .track > i {
        background: var(--mk-ok);
      }
      :host([tone="warn"]) .track > i {
        background: var(--mk-warn);
      }
      :host([tone="crit"]) .track > i {
        background: var(--mk-crit);
      }
      :host([tone="magenta"]) .track > i {
        background: var(--mk-magenta);
      }
    `];Z([h({type:String})],F.prototype,"label",2);Z([h({type:String})],F.prototype,"value",2);Z([h({type:String})],F.prototype,"unit",2);Z([h({type:String})],F.prototype,"foot",2);Z([h({type:String})],F.prototype,"tone",2);Z([h({type:Number})],F.prototype,"bar",2);Z([h({type:Number})],F.prototype,"max",2);F=Z([b("mk-stat")],F);const oi=.05,js=.1;function Vs(e){return e===null?"":e>=js?"crit":e>=oi?"warn":"ok"}function Fe(e){const t=Vs(e);return t==="ok"?"":t}const Lt=19,ze=25,pe=5,me=60,ps=1;function li(e){return e+5}function ci(e,t=Lt,s=ze){return e===null?"":e>=s?"crit":e>=t?"warn":"ok"}function Bs(e,t,s,a=Lt){return e===null||t===null||s===null||s<a?!1:Math.abs(e-t)>a/2}var di=Object.getOwnPropertyDescriptor,hi=(e,t,s,a)=>{for(var i=a>1?void 0:a?di(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=n(i)||i);return i};const pi=30;let ue=class extends ${render(){const e=this.reader,t=this.fmt,s=this.t,a=e.num("battery_soc"),i=e.numFirst(G),r=e.num("stored_energy"),n=e.num("battery_power"),c=e.num("usable_energy"),p=c!==null&&i?c/i*100:null,d=n!==null&&Math.abs(n)>pi,m=d&&n<0,f=e.packCount();return o`
      <div class="top">
        <div class="panel">
          <div class="head"><div class="label">${s("core.electrical")}</div></div>
          ${this.kv("ac_power",0)} ${this.kv("battery_power",0)}
          ${this.packElectrical()}
          ${this.kv("ac_voltage",1)} ${this.kv("ac_frequency",1)}
          ${this.kv("conversion_efficiency",1)}
        </div>

        <div class="centre">
          <mk-gauge
            .soc=${a}
            .usable=${p}
            caption=${s("core.soc_bms")}
            sub=${p===null?"":s("core.soc_usable",{value:t.num(p,1)})}
          ></mk-gauge>

          <div class="split">
            <div>
              <div class="label">${s("core.stored_of_total")}</div>
              <div class="value">
                ${t.num(r,2)}<span class="of">/ ${t.num(i,2)}</span
                ><span class="unit">kWh</span>
              </div>
            </div>
            ${this.energyCell(d&&!m)}
            ${this.runtimeCell(d,m)}
            ${f?o`<div>
                  <div class="label">${s("core.packs")}</div>
                  <div class="value" style="color:var(--mk-fg-2)">
                    ${t.num(f,0)}
                  </div>
                </div>`:l}
          </div>

          <div
            class="flow ${d?"":"rest"}"
            style=${d?`color: var(${m?"--mk-magenta":"--mk-accent"})`:""}
          >
            ${d?m?"▼":"▲":"•"}
            ${t.num(n===null?null:Math.abs(n),0)} W
          </div>
          <div class="label" style="margin-top:2px">
            ${s(d?m?"core.discharging_to_house":"core.charging_from_grid":"core.at_rest")}
            ${e.inverterState(s)?` · ${e.inverterState(s)}`:""}
          </div>
        </div>

        <div class="panel">
          <div class="head"><div class="label">${s("core.reserve")}</div></div>
          ${this.kv("usable_energy",2)} ${this.kv("energy_to_full",2)}
          ${this.kv("backup_reserve_energy",2)}
          ${this.kv("battery_cycle_count_calc",2)}
          ${this.kv("battery_cycle_count",0)} ${this.kv("remaining_cycles",0)}
          ${this.kv("battery_health",2)}
        </div>
      </div>

      <div class="grid tiles">
        <mk-stat
          label=${s("core.today_charged")}
          value=${t.num(e.num(e.firstKey(["total_daily_ac_input_energy","total_daily_charging_energy"])??""),2)}
          unit="kWh"
        ></mk-stat>
        <mk-stat
          label=${s("core.today_discharged")}
          value=${t.num(e.num(e.firstKey(["total_daily_ac_output_energy","total_daily_discharging_energy"])??""),2)}
          unit="kWh"
          tone="magenta"
        ></mk-stat>
        ${this.deltaTile()}
        <mk-stat
          label=${s("core.internal_temp")}
          value=${t.num(e.numFirst(Yt),1)}
          unit=${this.unitOf(...Yt)}
          tone="ok"
        ></mk-stat>
        <mk-stat
          label=${s("core.mppt_total")}
          value=${t.num(e.sum(["mppt1_power","mppt2_power","mppt3_power","mppt4_power"]),0)}
          unit="W"
        ></mk-stat>
        <mk-stat
          label=${e.label("round_trip_efficiency_total")}
          value=${t.num(e.num("round_trip_efficiency_total"),1)}
          unit="%"
          .bar=${e.num("round_trip_efficiency_total")}
          .max=${100}
        ></mk-stat>
      </div>
    `}energyCell(e){const t=e?"energy_to_full":"usable_energy",s=this.reader.num(t);return s===null&&!this.reader.entityId(t)?l:o`
      <div>
        <div class="label">${this.t(e?"core.to_full":"core.usable")}</div>
        <div class="value" style="color:var(${e?"--mk-accent":"--mk-fg"})">
          ${this.fmt.num(s,2)}<span class="unit">kWh</span>
        </div>
      </div>
    `}runtimeCell(e,t){const s=t?"runtime_to_empty":"runtime_to_full";if(!this.reader.entityId(s))return l;const a=e?this.t(t?"core.to_empty":"core.until_full"):this.t("core.runtime");return o`
      <div>
        <div class="label">${a}</div>
        <div class="value" style=${e?"":"color:var(--mk-dim)"}>
          ${e?o`${this.fmt.duration(this.reader.num(s))}`:"—"}
        </div>
        ${e&&!t?this.chargeSteps():l}
      </div>
    `}chargeSteps(){const e=[95,90].map(t=>({pct:t,hours:this.reader.attr("runtime_to_full",`hours_to_${t}`,null)})).filter(t=>typeof t.hours=="number"&&t.hours>0);return e.length?o`
      <div class="steps">
        ${e.map(t=>o`<div>
            ${this.t("core.until_pct",{value:String(t.pct)})}
            ${this.fmt.duration(t.hours)}
          </div>`)}
      </div>
    `:l}deltaTile(){const e=this.reader;let t=null;for(let a=1;a<=e.packCount();a++){const i=e.packNum(a,"max_cell_voltage"),r=e.packNum(a,"min_cell_voltage");if(i===null||r===null)continue;const n=i-r;(!t||n>t.delta)&&(t={pack:a,delta:n})}const s=Vs(t?.delta??null);return o`
      <mk-stat
        label=${this.t("core.cell_delta")}
        value=${this.fmt.millivolts(t?.delta??null)}
        unit="mV"
        tone=${s}
        .bar=${t?.delta??null}
        .max=${js}
        foot=${t?this.t("core.in_pack",{pack:t.pack}):this.t("core.no_delta")}
      ></mk-stat>
    `}};ue.styles=[_,v`
      .top {
        display: grid;
        grid-template-columns: 262px 1fr 262px;
        gap: var(--mk-gap);
        align-items: start;
      }
      @media (max-width: 1100px) {
        .top {
          grid-template-columns: 1fr;
        }
      }


      .centre {
        text-align: center;
        padding: 4px 0;
      }
      .split {
        display: flex;
        border: 1px solid var(--mk-line);
        background: var(--mk-surface);
        margin-top: 2px;
      }
      .split > div {
        flex: 1;
        padding: 11px 8px;
        border-right: 1px solid var(--mk-line);
      }
      .split > div:last-child {
        border-right: 0;
      }
      .split .value {
        font-size: 21px;
        margin-top: 3px;
      }
      .split .of {
        font-size: 14.5px;
        color: var(--mk-dim);
        font-weight: 400;
        margin-left: 5px;
      }
      .split .unit {
        font-size: 12.5px;
        color: var(--mk-dim);
        margin-left: 4px;
        font-weight: 400;
      }
      .split .steps {
        margin-top: 4px;
        font-size: 12.5px;
        color: var(--mk-dim);
        line-height: 1.5;
      }

      .flow {
        margin-top: 11px;
        font-family: var(--mk-mono);
        font-size: 26px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .flow.rest {
        color: var(--mk-dim);
      }

      .tiles {
        grid-template-columns: repeat(6, 1fr);
        margin-top: var(--mk-gap);
      }
      @media (max-width: 1400px) {
        .tiles {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (max-width: 700px) {
        .tiles {
          grid-template-columns: repeat(2, 1fr);
        }
      }
    `];ue=hi([b("mk-view-core")],ue);const mi=30,ui=37,ms=1e-6,fi=10;function gi(e){let t=mi,s=ui;for(const a of e)Number.isFinite(a)&&(t=Math.min(t,Math.floor(a*10+ms)),s=Math.max(s,Math.ceil(a*10-ms)));return{lo:t/10,hi:s/10}}function vi({lo:e,hi:t}){const s=Math.round(e*10),a=Math.round(t*10),i=[1,2,5,10,20].find(n=>(a-s)/n<=fi)??20,r=[];for(let n=Math.ceil(s/i)*i;n<=a;n+=i)r.push(n/10);return r}var _i=Object.defineProperty,bi=Object.getOwnPropertyDescriptor,Wt=(e,t,s,a)=>{for(var i=a>1?void 0:a?bi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&_i(t,s,i),i};let at=class extends k{constructor(){super(...arguments),this.ranges=[],this.packLabel="PACK",this.formatVolts=e=>e.toFixed(3),this.formatTick=e=>e.toFixed(1)}get bounds(){return gi(this.ranges.flatMap(e=>[e.min,e.max]))}pct(e){const{lo:t,hi:s}=this.bounds,a=s-t||1;return Math.min(100,Math.max(0,(e-t)/a*100))}render(){if(!this.ranges.length)return l;const{lo:e,hi:t}=this.bounds,s=vi({lo:e,hi:t}),a=s.map((i,r)=>({at:(i-e)/(t-e)*100,value:i,cls:[r===0&&i===e?"first":"",r===s.length-1&&i===t?"last":"",r%2?"alt":""].filter(Boolean).join(" ")}));return o`
      <div class="axis">
        <div></div>
        <div class="ticks">
          ${a.map(i=>o`<span class=${i.cls} style="left:${i.at}%"
                >${this.formatTick(i.value)}</span
              >`)}
        </div>
        <div class="right"><span class="label">Δ</span></div>
      </div>

      ${this.ranges.map(i=>{const r=i.max-i.min,n=Fe(r),c=Math.max(this.pct(i.max)-this.pct(i.min),.6),p=Math.min(this.pct(i.min),100-c),d=this.pct((i.min+i.max)/2);return o`
          <div class="row">
            <div>
              <span class="name ${n}">${this.packLabel} ${i.index}</span>
              ${i.balancing?o`<div class="balancing">${i.balancing}</div>`:l}
            </div>
            <div class="rail">
              ${a.map(m=>o`<i class="gl" style="left:${m.at}%"></i>`)}
              <i class="bar ${n}" style="left:${p}%;width:${c}%"></i>
              <i class="mid" style="left:${d}%"></i>
            </div>
            <div class="right">
              <span class="delta ${n}">${Math.round(r*1e3)} mV</span>
              ${i.note?o`<span class="label note wide">${i.note}</span>`:l}
            </div>
            <div class="span">
              ${this.formatVolts(i.min)} – ${this.formatVolts(i.max)} V
              ${i.note?o`<span class="label note">${i.note}</span>`:l}
            </div>
          </div>
        `})}
    `}};at.styles=[_,v`
      .axis {
        display: grid;
        grid-template-columns: 104px 1fr 172px;
        margin-bottom: 2px;
      }
      .ticks {
        position: relative;
        height: 15px;
        border-bottom: 1px solid var(--mk-line);
      }
      .ticks > span {
        position: absolute;
        font-family: var(--mk-mono);
        font-size: 11px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--mk-dim);
      }
      .ticks > span.first {
        transform: none;
      }
      .ticks > span {
        transform: translateX(-50%);
        letter-spacing: 0.04em;
        white-space: nowrap;
      }
      .ticks > span.last {
        transform: translateX(-100%);
      }
      /* Faint lines at the labelled values, so a bar's position can be read
         against the same grid on every refresh. */
      .gl {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        display: block;
        background: var(--mk-line-soft);
      }
      /* Medium widths: label every second tick (the grid lines stay). */
      @media (max-width: 960px) {
        .ticks > span.alt {
          display: none;
        }
      }
      .row {
        display: grid;
        grid-template-columns: 104px 1fr 172px;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid var(--mk-line-soft);
      }
      .row:last-of-type {
        border-bottom: 0;
      }
      .rail {
        position: relative;
        height: 17px;
        background: var(--mk-inset);
      }
      .bar {
        position: absolute;
        top: 2px;
        bottom: 2px;
        display: block;
        background: var(--mk-ok);
        min-width: 2px;
      }
      .bar.warn {
        background: var(--mk-warn);
      }
      .bar.crit {
        background: var(--mk-crit);
      }
      .mid {
        position: absolute;
        top: -2px;
        bottom: -2px;
        width: 1px;
        display: block;
        background: var(--mk-fg);
      }
      .name {
        font-family: var(--mk-mono);
        font-size: 14px;
        font-weight: 600;
      }
      .right {
        text-align: right;
      }
      .balancing {
        font-family: var(--mk-mono);
        font-size: 11.5px;
        color: var(--mk-accent);
      }
      .delta {
        font-family: var(--mk-mono);
        font-size: 14px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .note {
        margin: 0 0 0 10px;
        display: inline;
      }
      /* On a phone the bar gets its own line under the name, so the shared
         axis stays; the range is written out as well, because a bar a few
         millimetres wide cannot be read to the millivolt. */
      .span {
        display: none;
        font-family: var(--mk-mono);
        font-size: 13px;
        font-variant-numeric: tabular-nums;
        color: var(--mk-fg-2);
      }
      @media (max-width: 640px) {
        .axis {
          grid-template-columns: 1fr;
        }
        .axis > :not(.ticks) {
          display: none;
        }
        .row {
          grid-template-columns: 1fr auto;
          row-gap: 6px;
          padding: 9px 0;
        }
        .row > :nth-child(1) {
          grid-column: 1;
          grid-row: 1;
        }
        .row > .right {
          grid-column: 2;
          grid-row: 1;
        }
        .rail {
          grid-column: 1 / -1;
          grid-row: 2;
        }
        .span {
          display: block;
          grid-column: 1 / -1;
          grid-row: 3;
        }
        .note {
          margin-left: 8px;
        }
        .note.wide {
          display: none;
        }
      }
    `];Wt([h({attribute:!1})],at.prototype,"ranges",2);Wt([h({type:String})],at.prototype,"packLabel",2);Wt([h({attribute:!1})],at.prototype,"formatVolts",2);Wt([h({attribute:!1})],at.prototype,"formatTick",2);at=Wt([b("mk-pack-matrix")],at);var wi=Object.getOwnPropertyDescriptor,ki=(e,t,s,a)=>{for(var i=a>1?void 0:a?wi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=n(i)||i);return i};const $i={[Da]:"cells.mos_off",[Ws]:"cells.mos_charge",[La]:"cells.mos_discharge",[Le]:"cells.mos_both"};let fe=class extends ${get ranges(){const e=this.reader,t=this.unitOf(...this.packs.map(a=>`battery_${a}_mos_temperature`)),s=[];for(const a of this.packs){const i=e.packNum(a,"min_cell_voltage"),r=e.packNum(a,"max_cell_voltage");if(i===null||r===null)continue;const n=e.packNum(a,"cycle_count"),c=e.num(`battery_${a}_mos_temperature`),p=[n===null?null:`${this.fmt.num(n,0)} ⟳`,c===null?null:`${this.fmt.num(c,1)}${t?` ${t}`:""}`].filter(Boolean).join(" · ");s.push({index:a,min:i,max:r,note:p})}return s}render(){const e=this.reader,t=this.fmt,s=this.t,a=this.ranges.map(u=>e.balancing(u.index)?{...u,balancing:s("common.balancing")}:u),i=a.map(u=>u.max),r=a.map(u=>u.min),n=a.length?Math.max(...i)-Math.min(...r):null,c=a.reduce((u,w)=>!u||w.max-w.min>u.max-u.min?w:u,null),p=a.length*e.cellsPerPack(),d=a.map(u=>u.max-u.min),m=d.length?d.reduce((u,w)=>u+w,0)/d.length:null,f=this.unitOf(...this.packs.map(u=>`battery_${u}_cell_temperature_1`),"max_cell_temperature",...ce);return o`
      ${this.disabledPackNote(["max_cell_voltage","min_cell_voltage","cell_1_voltage","cell_temperature_1","protection_1","bms_warnings","mos_status"])}
      <div class="grid tiles">
        <mk-stat
          label=${s("cells.highest")}
          value=${t.num(i.length?Math.max(...i):null,3)}
          unit="V"
          foot=${i.length?s("cells.in_pack",{pack:a[i.indexOf(Math.max(...i))].index}):""}
        ></mk-stat>
        <mk-stat
          label=${s("cells.lowest")}
          value=${t.num(r.length?Math.min(...r):null,3)}
          unit="V"
          foot=${r.length?s("cells.in_pack",{pack:a[r.indexOf(Math.min(...r))].index}):""}
        ></mk-stat>
        <mk-stat
          label=${s("cells.stack_spread")}
          value=${t.millivolts(n)}
          unit="mV"
          foot=${s("cells.stack_hint")}
        ></mk-stat>
        <mk-stat
          label=${s("cells.mean_delta")}
          value=${t.millivolts(m)}
          unit="mV"
          foot=${c?s("cells.worst_pack",{pack:c.index,value:t.millivolts(c.max-c.min)}):""}
        ></mk-stat>
        ${this.tempSpanTile(f)}
        <mk-stat
          label=${s("cells.packs_online")}
          value=${`${a.length} / ${e.num("bms_pack_count")??a.length}`}
          foot=${p?s("cells.cells_total",{count:p}):""}
        ></mk-stat>
      </div>

      <div class="panel">
        <div class="head">
          <div class="label">${s("cells.matrix_title")}</div>
          <div class="label">${s("cells.matrix_axis")}</div>
        </div>
        ${a.length?o`
              <mk-pack-matrix
                .ranges=${a}
                packLabel=${s("common.pack")}
                .formatVolts=${u=>t.num(u,3)}
                .formatTick=${u=>t.num(u,1)}
              ></mk-pack-matrix>
            `:o`<div class="note">${s("cells.no_ranges")}</div>`}
        <div class="note">${s("cells.matrix_legend")}</div>
      </div>

      ${this.cellVoltages()}

      <div class="grid below">
        <div class="panel">
          <div class="head"><div class="label">${s("cells.protection")}</div></div>
          ${this.protectionRows()}
        </div>
        <div class="panel">
          <div class="head"><div class="label">${s("cells.bms")}</div></div>
          ${this.kv("bms_pack_count",0)} ${this.kv("bms_online_mask",0)}
          ${this.kv("bms_active_pack_index",0)} ${this.kv("bms_battery_voltage",2)}
          ${this.kv("bms_charge_voltage_limit",2)}
          ${this.currentLimit("bms_charge_current_limit")} ${this.currentLimit("bms_discharge_current_limit")}
          ${this.kv("battery_1_profile",0,{raw:!0})}
        </div>
      </div>

    `}tempSpanTile(e){const t=this.reader,s=this.fmt,a=this.t,i=e?` ${e}`:"";let r=null;for(const p of this.packs){const d=this.packCellTemps(p);if(d.length<2)continue;const m=Math.min(...d),f=Math.max(...d);(!r||f-m>r.hi-r.lo)&&(r={pack:p,lo:m,hi:f})}if(r)return o`<mk-stat
        label=${a("cells.temp_span")}
        value=${s.num(r.hi-r.lo,1)}
        unit=${e}
        foot=${a("cells.temp_span_pack",{pack:r.pack,range:`${s.num(r.lo,1)} – ${s.num(r.hi,1)}${i}`})}
      ></mk-stat>`;const n=this.packs.length<=1?t.num("max_cell_temperature"):null,c=this.packs.length<=1?t.numFirst(ce):null;return o`<mk-stat
      label=${a("cells.temp_span")}
      value=${s.num(n===null||c===null?null:n-c,1)}
      unit=${e}
      foot=${n===null||c===null?"":`${s.num(c,1)} – ${s.num(n,1)}${i}`}
    ></mk-stat>`}currentLimit(e){const t=this.reader,s=t.num(e),a=t.num("bms_battery_voltage");return s===null||a===null?this.kv(e,1):this.row(t.label(e),`${this.fmt.num(s,1)} A · ≈ ${this.fmt.num(s*a,0)} W`)}faultStatus(){const e=this.reader;return e.entityId("fault_status")&&e.codeText("fault_status")===null&&e.code("fault_status")===0?this.row(e.label("fault_status"),this.t("customfw.no_flags"),"ok"):this.kv("fault_status",0,{raw:!0})}cellVoltages(){const e=this.reader;if(this.packs.length!==1)return l;const t=e.cellsPerPack();if(!t)return l;const s=Array.from({length:t},(n,c)=>c+1).filter(n=>e.entityId(`battery_1_cell_${n}_voltage`)),a=s.map(n=>e.num(`battery_1_cell_${n}_voltage`)).filter(n=>n!==null),i=a.length?Math.max(...a):null,r=a.length?Math.min(...a):null;return o`
      <div class="panel" style="margin-top:var(--mk-gap)">
        <div class="head">
          <div class="label">${this.t("cells.cell_voltages")}</div>
          <div class="label">
            ${e.balancing(1)?`${this.t("common.balancing")} · `:""}${this.t("cells.cells_total",{count:s.length})}
          </div>
        </div>
        <div class="cellgrid">
          ${s.map(n=>{const c=e.num(`battery_1_cell_${n}_voltage`),p=c===null||a.length<2?"":c===i?"accent":c===r?"warn":"";return this.row(`#${n}`,`${this.fmt.num(c,3)} V`,p)})}
        </div>
      </div>
    `}protectionRows(){const e=this.reader,t=this.t,s=[],a=[],i=[],r=[],n=this.packs.length===1;for(const d of this.packs){for(const w of[`battery_${d}_protection_1`,`battery_${d}_protection_2`]){const S=e.num(w);S&&s.push(this.bitRow(w,S,"crit"))}const m=e.num(`battery_${d}_bms_warnings`);m&&a.push(this.bitRow(`battery_${d}_bms_warnings`,m,"warn"));const f=e.packNum(d,"mos_status");if(f===null)continue;const u=$i[f];u?We(f)&&i.push(n?t(u):`${t("common.pack")} ${d} · ${t(u)}`):r.push(`${t("common.pack")} ${d}: ${f}`)}if(!this.packs.length)return o`<div class="note">${t("cells.no_ranges")}</div>`;const c=this.packs.some(d=>e.has(`battery_${d}_protection_1`)),p=this.packs.some(d=>e.has(e.packKey(d,"mos_status")));return o`
      ${this.lockRows()}
      ${s.length?s:c?this.row(t("cells.protection_all",{count:this.packs.length}),t("cells.clear"),"ok"):l}
      ${a}
      ${p?this.row(t("cells.conducting"),i.length?i.join(", "):t("cells.conducting_none"),i.length?"ok":""):l}
      ${r.map(d=>this.row(d,t("cells.mos_unexpected"),"warn"))}
      ${this.faultStatus()}
      ${this.bmsVersions()}
      ${p?o`<div class="note">${t("cells.conducting_hint")}</div>`:l}
    `}bitRow(e,t,s){const a=this.reader.activeFaults(e);return this.row(this.reader.label(e),a&&a.length?a.join(", "):String(t),s,{title:String(t),wrap:!0})}lockRows(){const e=this.reader,t=this.t;return["bms_lock_active","bms_factory_mode"].map(s=>e.has(s)?this.row(e.label(s),e.isOn(s)?t("cells.lock_on"):t("cells.lock_off"),e.isOn(s)?"warn":"ok"):l)}bmsVersions(){const e=this.reader,t=new Map;for(const s of this.packs){const a=e.str(e.packKey(s,"bms_version"));a!==null&&t.set(a,[...t.get(a)??[],s])}if(!t.size)return l;if(t.size===1){const[s]=[...t.keys()];return this.row(this.t("cells.bms_version"),`${this.fmt.version(s)} · ${this.t("cells.uniform")}`)}return[...t.entries()].map(([s,a])=>this.row(`${this.t("cells.bms_version")} ${this.fmt.version(s)}`,a.map(i=>`#${i}`).join(" "),"warn"))}};fe.styles=[_,v`
      .tiles {
        grid-template-columns: repeat(6, 1fr);
        margin-bottom: var(--mk-gap);
      }
      @media (max-width: 1400px) {
        .tiles {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (max-width: 700px) {
        .tiles {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      .below {
        grid-template-columns: 1.5fr 1fr;
        margin-top: var(--mk-gap);
      }
      .cellgrid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
        gap: 0 18px;
      }
      @media (max-width: 1100px) {
        .below {
          grid-template-columns: 1fr;
        }
      }
    `];fe=ki([b("mk-view-cells")],fe);var yi=Object.defineProperty,xi=Object.getOwnPropertyDescriptor,O=(e,t,s,a)=>{for(var i=a>1?void 0:a?xi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&yi(t,s,i),i};const Si=300;let P=class extends k{constructor(){super(...arguments),this.open=!1,this.heading="",this.message="",this.confirmLabel="",this.cancelLabel="",this.note="",this.confirmDisabled=!1,this.openedAt=0}updated(e){e.has("open")&&(this.open&&!this.dialog.open&&(this.openedAt=performance.now(),this.dialog.showModal()),!this.open&&this.dialog.open&&this.dialog.close())}disconnectedCallback(){this.dialog?.open&&this.dialog.close(),super.disconnectedCallback()}render(){return o`
      <dialog
        aria-labelledby="heading"
        @click=${this.backdrop}
        @keydown=${this.keys}
      >
        <div class="body">
          <h2 id="heading">${this.heading}</h2>
          <p>${this.message}</p>
          <slot></slot>
          ${this.note?o`<p class="note" role="timer">${this.note}</p>`:""}
          <div class="buttons ${this.choices?"stacked":""}">
            <!-- Cancel first, so the dialog opens with the harmless answer
                 focused and Enter does nothing anyone has to undo. -->
            <button data-tone=${this.choices?"red":l} @click=${this.cancel}>${this.cancelLabel}</button>
            ${this.choices?this.choices.map(e=>o`<button
                    class="confirm"
                    data-tone=${e.tone}
                    ?disabled=${e.disabled}
                    @click=${()=>this.choose(e)}
                  >
                    ${e.label}
                  </button>`):o`<button class="confirm" ?disabled=${this.confirmDisabled} @click=${this.confirm}>
                  ${this.confirmLabel}
                </button>`}
          </div>
        </div>
      </dialog>
    `}confirm(){this.confirmDisabled||(this.dialog.close(),this.onConfirm?.())}choose(e){e.disabled||(this.dialog.close(),e.run())}cancel(){this.dialog.close(),this.onCancel?.()}keys(e){e.key==="Escape"&&(e.preventDefault(),this.cancel())}backdrop(e){e.target===this.dialog&&(performance.now()-this.openedAt<Si||this.cancel())}};P.styles=[_,v`
      /* No padding of its own: every pixel of the dialog itself is backdrop
         as far as the click handler is concerned, and the box inside carries
         the spacing. */
      dialog {
        padding: 0;
        border: 1px solid var(--mk-line);
        background: var(--mk-surface);
        color: var(--mk-fg);
        width: min(420px, calc(100vw - 32px));
      }
      dialog::backdrop {
        background: rgb(2 8 14 / 0.72);
      }
      .body {
        padding: 18px;
      }
      h2 {
        font-family: var(--mk-mono);
        font-size: 13.5px;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--mk-crit);
        margin: 0 0 10px;
      }
      p {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
        margin: 0 0 18px;
      }
      .buttons {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
      /* Several answers stand below each other, all the same size. */
      .buttons.stacked {
        flex-direction: column;
      }
      button {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
      }
      button:hover {
        border-color: var(--mk-fg-2);
        color: var(--mk-fg);
      }
      button.confirm {
        border-color: var(--mk-crit);
        color: var(--mk-crit);
      }
      button.confirm:hover {
        border-color: var(--mk-crit);
        color: var(--mk-crit);
        background: var(--mk-surface-2);
      }
      button.confirm:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      /* Where there are several answers, each has a colour of its own and
         cancel is the red one. */
      button[data-tone],
      button[data-tone]:hover {
        border-color: var(--tone);
        color: var(--tone);
      }
      button[data-tone]:hover:enabled {
        background: var(--mk-surface-2);
      }
      button[data-tone="red"] {
        --tone: var(--mk-pick-red);
      }
      button[data-tone="green"] {
        --tone: var(--mk-pick-green);
      }
      button[data-tone="blue"] {
        --tone: var(--mk-pick-blue);
      }
      button[data-tone="violet"] {
        --tone: var(--mk-pick-violet);
      }
      button[data-tone]:focus-visible {
        outline-color: var(--tone);
      }
      p.note {
        color: var(--mk-warn);
        margin-top: -8px;
      }
      button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
    `];O([h({type:Boolean})],P.prototype,"open",2);O([h({type:String})],P.prototype,"heading",2);O([h({type:String})],P.prototype,"message",2);O([h({type:String})],P.prototype,"confirmLabel",2);O([h({type:String})],P.prototype,"cancelLabel",2);O([h({type:String})],P.prototype,"note",2);O([h({type:Boolean})],P.prototype,"confirmDisabled",2);O([h({attribute:!1})],P.prototype,"choices",2);O([h({attribute:!1})],P.prototype,"onConfirm",2);O([h({attribute:!1})],P.prototype,"onCancel",2);O([Ne("dialog")],P.prototype,"dialog",2);P=O([b("mk-confirm")],P);var Ti=Object.defineProperty,Pi=Object.getOwnPropertyDescriptor,T=(e,t,s,a)=>{for(var i=a>1?void 0:a?Pi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Ti(t,s,i),i};let y=class extends k{constructor(){super(...arguments),this.label="",this.tag="",this.value=null,this.min=0,this.max=100,this.step=1,this.zeroOrMin=0,this.unit="",this.offText="",this.disabled=!1,this.formatNumber=e=>e===null?"—":String(e),this.dragging=null,this.pending=null}willUpdate(e){e.has("value")&&this.pending!==null&&this.value===this.pending&&(this.pending=null)}get shown(){return this.dragging??this.pending??this.value}render(){const e=this.shown,t=e===0&&this.offText!=="";return o`
      <div class="row">
        <span class="label">${this.label}${this.tag}</span>
        <span class="val ${this.pending!==null?"pending":""}">
          ${t?this.offText:this.formatNumber(e)}${this.unit&&!t?o`<span class="unit">${this.unit}</span>`:l}
        </span>
      </div>
      <input
        type="range"
        .min=${String(this.min)}
        .max=${String(this.max)}
        .step=${String(this.step)}
        .value=${String(e??this.min)}
        ?disabled=${this.disabled||this.value===null}
        aria-label=${this.label}
        @input=${s=>this.dragging=Number(s.target.value)}
        @change=${s=>this.commit(Number(s.target.value))}
      />
      <div class="ends">
        <span class="label">${this.formatNumber(this.min)}</span>
        <span class="label">${this.formatNumber(this.max)}</span>
      </div>
    `}commit(e){if(this.dragging=null,e>0&&e<this.zeroOrMin&&(e=e<this.zeroOrMin/2?0:this.zeroOrMin),e===this.value)return;this.pending=e;const t=this.onCommit?.(e);t instanceof Promise&&t.catch(()=>{this.pending===e&&(this.pending=null)})}};y.styles=[_,v`
      :host {
        display: block;
      }
      .row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 7px;
      }
      .val {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        font-size: 17px;
      }
      .val .unit {
        font-size: 11.5px;
        color: var(--mk-dim);
        margin-left: 3px;
        font-weight: 400;
      }
      .val.pending {
        color: var(--mk-warn);
      }
      input[type="range"] {
        appearance: none;
        width: 100%;
        height: 6px;
        border-radius: 3px;
        background: var(--mk-track);
        outline: none;
        margin: 0;
      }
      input[type="range"]::-webkit-slider-thumb {
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--mk-accent);
        border: 2px solid var(--mk-surface);
        cursor: pointer;
      }
      input[type="range"]::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--mk-accent);
        border: 2px solid var(--mk-surface);
        cursor: pointer;
        border-width: 2px;
      }
      input[type="range"]:disabled {
        opacity: 0.4;
      }
      input[type="range"]:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 3px;
      }
      .ends {
        display: flex;
        justify-content: space-between;
        margin-top: 5px;
      }
    `];T([h({type:String})],y.prototype,"label",2);T([h({attribute:!1})],y.prototype,"tag",2);T([h({type:Number})],y.prototype,"value",2);T([h({type:Number})],y.prototype,"min",2);T([h({type:Number})],y.prototype,"max",2);T([h({type:Number})],y.prototype,"step",2);T([h({type:Number})],y.prototype,"zeroOrMin",2);T([h({type:String})],y.prototype,"unit",2);T([h({type:String})],y.prototype,"offText",2);T([h({type:Boolean})],y.prototype,"disabled",2);T([h({attribute:!1})],y.prototype,"formatNumber",2);T([h({attribute:!1})],y.prototype,"onCommit",2);T([g()],y.prototype,"dragging",2);T([g()],y.prototype,"pending",2);y=T([b("mk-slider")],y);var Ei=Object.defineProperty,Ci=Object.getOwnPropertyDescriptor,j=(e,t,s,a)=>{for(var i=a>1?void 0:a?Ci(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Ei(t,s,i),i};let N=class extends k{constructor(){super(...arguments),this.label="",this.tag="",this.hint="",this.options=[],this.value=null,this.disabled=!1,this.pending=null}willUpdate(e){e.has("value")&&this.pending!==null&&this.value===this.pending&&(this.pending=null)}render(){const e=this.pending??this.value;return o`
      <span class="label">${this.label}${this.tag}</span>
      ${this.hint?o`<span class="hint">${this.hint}</span>`:l}
      <div class="bar" role="group" aria-label=${this.label}>
        ${this.options.map(t=>o`
            <button
              class=${this.pending===t.value?"pending":""}
              aria-pressed=${e===t.value}
              ?disabled=${this.disabled}
              @click=${()=>this.pick(t.value)}
            >
              ${t.label}
            </button>
          `)}
      </div>
    `}pick(e){e!==this.value&&(this.pending=e,this.onSelect?.(e))}};N.styles=[_,v`
      :host {
        display: block;
      }
      .label {
        display: block;
        margin-bottom: 7px;
      }
      .hint {
        display: block;
        font-family: var(--mk-mono);
        font-size: 11px;
        color: var(--mk-dim);
        line-height: 1.5;
        margin: -3px 0 7px;
      }
      /* Options that do not fit beside each other drop onto their own row
         instead of pushing the bar - and the whole page with it - out past
         the edge of a phone. The polling choice spells out what pausing does
         to the entities, which is three sentences wide; the mode choice is
         three words and stays on one line where it always was. */
      .bar {
        display: flex;
        flex-wrap: wrap;
        border: 1px solid var(--mk-line);
        background: var(--mk-inset);
        /* Clips each button's separator where it would land on the frame. */
        overflow: hidden;
      }
      button {
        flex: 1 1 auto;
        /* Without this a flex item refuses to shrink below its text. */
        min-width: 0;
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        padding: 9px 6px;
        color: var(--mk-dim);
        background: none;
        border: 0;
        cursor: pointer;
        transition: color 0.15s, background 0.15s;
        overflow-wrap: break-word;
        /* Drawn rather than bordered: a border only ever divides one way, and
           these sit beside each other on a wide panel and above each other on
           a narrow one. */
        box-shadow: 1px 0 0 var(--mk-line), 0 1px 0 var(--mk-line);
      }
      button:hover:not(:disabled) {
        color: var(--mk-fg-2);
        background: var(--mk-surface);
      }
      button[aria-pressed="true"] {
        color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      button.pending[aria-pressed="true"] {
        color: var(--mk-warn);
        background: transparent;
        box-shadow: inset 0 -2px 0 var(--mk-warn), 1px 0 0 var(--mk-line),
          0 1px 0 var(--mk-line);
      }
      button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: -2px;
      }
    `];j([h({type:String})],N.prototype,"label",2);j([h({attribute:!1})],N.prototype,"tag",2);j([h({type:String})],N.prototype,"hint",2);j([h({attribute:!1})],N.prototype,"options",2);j([h({type:String})],N.prototype,"value",2);j([h({type:Boolean})],N.prototype,"disabled",2);j([h({attribute:!1})],N.prototype,"onSelect",2);j([g()],N.prototype,"pending",2);N=j([b("mk-segment")],N);var Ai=Object.defineProperty,Oi=Object.getOwnPropertyDescriptor,V=(e,t,s,a)=>{for(var i=a>1?void 0:a?Oi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Ai(t,s,i),i};let R=class extends k{constructor(){super(...arguments),this.label="",this.tag="",this.hint="",this.bare=!1,this.checked=null,this.disabled=!1,this.pending=null}willUpdate(e){e.has("checked")&&this.pending!==null&&this.checked===this.pending&&(this.pending=null)}render(){const e=this.pending??this.checked;return o`
      ${this.bare?l:o`
            <div class="text">
              <div class="name">${this.label}${this.tag}</div>
              ${this.hint?o`<div class="hint">${this.hint}</div>`:l}
            </div>
          `}
      <button
        class=${this.pending!==null?"pending":""}
        role="switch"
        aria-checked=${e===!0}
        aria-label=${this.label}
        ?disabled=${this.disabled||this.checked===null}
        @click=${()=>this.flip()}
      >
        <i></i>
      </button>
    `}flip(){const e=!(this.pending??this.checked);this.pending=e,Promise.resolve(this.onToggle?.(e)).then(t=>{t===!1&&(this.pending=null)})}};R.styles=[_,v`
      :host {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 9px 0;
        border-bottom: 1px dashed var(--mk-line-soft);
      }
      :host(:last-of-type),
      :host([bare]) {
        border-bottom: 0;
      }
      :host([bare]) {
        padding: 0;
        gap: 0;
      }
      .text {
        flex: 1;
        min-width: 0;
      }
      .name {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg);
      }
      .hint {
        font-family: var(--mk-mono);
        font-size: 11px;
        color: var(--mk-dim);
        margin-top: 2px;
        line-height: 1.5;
      }
      button {
        flex: none;
        width: 42px;
        height: 22px;
        border-radius: 11px;
        border: 1px solid var(--mk-line);
        background: var(--mk-inset);
        position: relative;
        cursor: pointer;
        transition: background 0.18s, border-color 0.18s;
        padding: 0;
      }
      button > i {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--mk-dim);
        display: block;
        transition: transform 0.18s, background 0.18s;
      }
      button[aria-checked="true"] {
        background: var(--mk-accent-wash);
        border-color: var(--mk-accent);
      }
      button[aria-checked="true"] > i {
        transform: translateX(20px);
        background: var(--mk-accent);
      }
      button.pending {
        border-color: var(--mk-warn);
      }
      button.pending > i {
        background: var(--mk-warn);
      }
      button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
    `];V([h({type:String})],R.prototype,"label",2);V([h({attribute:!1})],R.prototype,"tag",2);V([h({type:String})],R.prototype,"hint",2);V([h({type:Boolean})],R.prototype,"bare",2);V([h({type:Boolean})],R.prototype,"checked",2);V([h({type:Boolean})],R.prototype,"disabled",2);V([h({attribute:!1})],R.prototype,"onToggle",2);V([g()],R.prototype,"pending",2);R=V([b("mk-toggle")],R);var Mi=Object.defineProperty,Ni=Object.getOwnPropertyDescriptor,z=(e,t,s,a)=>{for(var i=a>1?void 0:a?Ni(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Mi(t,s,i),i};const Bt="custom_fw_meter_type",Ri="custom_fw_meter_source_type",ge="custom_fw_meter_target",ve="custom_fw_charge_threshold",_e="custom_fw_discharge_threshold",be="custom_fw_shelly_ip",we="custom_fw_meter_ip",ke="custom_fw_ct_id",$e="custom_fw_meter_search_state",Hs="custom_fw_meter_search_progress",ye="custom_fw_meter_search_hits",yt="custom_fw_meter_search_start",Ks="custom_fw_meter_search_cancel",Gs=[Bt,ge,ve,_e,be,we,ke,$e,Hs,ye,yt,Ks],Di=["p1","ecotracker","stormone"],Ys=v`
  .field {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    margin: 12px 0;
  }
  .field input,
  .field select {
    font-family: var(--mk-mono);
    font-size: 13px;
    color: var(--mk-fg);
    background: var(--mk-inset);
    border: 1px solid var(--mk-line);
    padding: 6px 8px;
    max-width: 100%;
  }
  .field input {
    width: 16ch;
    text-align: right;
  }
  .field input:disabled,
  .field select:disabled {
    opacity: 0.4;
  }
`;let it=class extends ${constructor(){super(...arguments),this.entity="",this.mode="number"}render(){const e=this.reader,t=this.entity,s=e.rawState(t)?.state;if(s===void 0)return l;const a=s==="unavailable"||s==="unknown"?"":s,i=e.unit(t);return o`
      <label class="field">
        <span class="label">${e.label(t)}${this.storageTag(t)}</span>
        <span>
          <input
            type=${this.mode}
            .value=${a}
            min=${this.mode==="number"?e.attr(t,"min",0):l}
            max=${this.mode==="number"?e.attr(t,"max",100):l}
            spellcheck="false"
            autocomplete="off"
            ?disabled=${!e.writable(t)}
            @change=${r=>this.send(r.target,a)}
          />
          ${i?o`<span class="label">${i}</span>`:l}
        </span>
      </label>
    `}send(e,t){let s;if(this.mode==="number"){if(e.value.trim()===""){e.value=t;return}s=this.controls.setNumber(this.entity,Number(e.value))}else s=this.controls.setText(this.entity,e.value.trim());this.onWrite(s).catch(()=>e.value=t)}};it.styles=[_,Ys];z([h({type:String})],it.prototype,"entity",2);z([h({type:String})],it.prototype,"mode",2);z([h({attribute:!1})],it.prototype,"controls",2);z([h({attribute:!1})],it.prototype,"onWrite",2);it=z([b("mk-input")],it);let rt=class extends ${constructor(){super(...arguments),this.hits=[],this.asking=null,this.readFor=""}updated(e){const t=this.reader.str($e),s=this.reader.num(ye)??0,a=t===null?"":`${t}/${s}`;if(a!==this.readFor){if(this.readFor=a,!s){this.hits.length&&(this.hits=[]);return}this.controls.meterHits().then(i=>this.hits=i).catch(()=>this.hits=[])}}select(e){const t=this.reader,s=t.rawState(e)?.state;if(s===void 0)return l;const a=t.attr(e,"options",[]);return o`
      <label class="field">
        <span class="label">${t.label(e)}${this.storageTag(e)}</span>
        <select
          ?disabled=${!t.writable(e)}
          @change=${i=>{const r=i.target;this.onWrite(this.controls.selectOption(e,r.value)).catch(()=>r.value=s)}}
        >
          ${a.includes(s)?l:o`<option value=${s} selected disabled>—</option>`}
          ${a.map(i=>o`<option value=${i} ?selected=${i===s}>
                ${this.t(`customfw.opt.${i}`)}
              </option>`)}
        </select>
      </label>
    `}input(e,t){return this.reader.entityId(e)?o`<mk-input
      .entity=${e}
      .mode=${t}
      .reader=${this.reader}
      .fmt=${this.fmt}
      .t=${this.t}
      .controls=${this.controls}
      .onWrite=${this.onWrite}
    ></mk-input>`:l}note(e,t){return o`<div class="note">${this.t(e,t)}</div>`}served(e){const t=this.reader.rawState(e)?.state;return t===void 0||t==="unavailable"?null:t}meter(){const e=this.served(Bt),t=this.served(Ri),s=e??t??"",a=[e,t].find(i=>i!==null&&Di.includes(i));return o`
      ${a?o`<p class="error" role="alert">
            ${this.t("customfw.meter_unsupported_set",{name:this.t(`customfw.opt.${a}`)})}
          </p>`:l}
      ${e===null?l:[this.select(Bt),this.note("customfw.meter_unsupported")]}
      ${s.startsWith("shelly_")?this.note("customfw.meter_rpc"):l}
      ${s==="ct_smr2"?this.note("customfw.meter_smr2"):l}
    `}addresses(){const e=this.served(we);return o`
      ${this.served(be)===null?l:[this.input(be,"text"),this.note("customfw.meter_ip_hint")]}
      ${e===null?l:this.row(this.reader.label(we),e==="0.0.0.0"?"—":e)}
      ${this.served(ke)===null?l:[this.input(ke,"text"),this.note("customfw.meter_ct_hint")]}
    `}search(){const e=this.served($e);if(e===null)return l;const t=e==="running",s=(this.served(Bt)??"").startsWith("shelly_");return o`
      <div class="buttons">
        <button ?disabled=${t||!this.reader.writable(yt)} @click=${()=>this.start()}>
          ${this.t("customfw.search_start")}
        </button>
        ${t?o`<button @click=${()=>this.run(this.controls.press(Ks))}>
              ${this.t("customfw.search_cancel")}
            </button>`:l}
      </div>
      ${t?this.row(this.t("customfw.search_running"),this.t("customfw.search_progress",{asked:this.reader.num(Hs)??0,hits:this.reader.num(ye)??0})):l}
      ${this.hits.map(a=>o`<div class="field">
          <span class="label">${s||!a.ct_id?a.ip:`${a.ct_id} · ${a.ip}`}</span>
          <button ?disabled=${t||!this.controls.isAdmin} @click=${()=>this.run(this.controls.takeMeterHit(a.number))}>
            ${this.t("customfw.search_take")}
          </button>
        </div>`)}
      ${e==="done"&&!this.hits.length?this.note("customfw.search_nothing"):l}
      ${this.note("customfw.search_hint")}
    `}peak(){const e=this.reader.num(ve),t=this.reader.num(_e),s=this.served(ge);return o`
      ${s===null?l:this.select(ge)}
      ${e===null?l:this.input(ve,"number")}
      ${t===null?l:this.input(_e,"number")}
      ${e===null||t===null?l:this.note("customfw.threshold_hint")}
      ${e!==null&&t!==null&&e>t?o`<p class="error">${this.t("customfw.threshold_order")}</p>`:l}
    `}run(e){this.onWrite(e).catch(()=>{})}start(){this.run(this.controls.press(yt).then(async e=>{e?.needs_confirm&&e.token&&(this.asking={token:e.token,message:await this.controls.warningText(e)})}))}confirm(){const e=this.asking;this.asking=null,e&&this.run(this.controls.press(yt,e.token).catch(t=>{if(zs(t))this.start();else throw t}))}render(){return o`
      ${this.meter()} ${this.addresses()} ${this.search()} ${this.peak()}
      <mk-confirm
        ?open=${this.asking!==null}
        heading=${this.reader.label(yt)}
        message=${this.asking?.message??""}
        confirmLabel=${this.t("customfw.search_start")}
        cancelLabel=${this.t("control.cancel")}
        .onConfirm=${()=>this.confirm()}
        .onCancel=${()=>this.asking=null}
      ></mk-confirm>
    `}};rt.styles=[_,Ys,v`
      :host {
        display: block;
      }
      p.error {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-crit);
        border: 1px solid var(--mk-crit);
        padding: 9px 12px;
        margin: 12px 0;
      }
      button {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 8px 13px;
        color: var(--mk-accent);
        background: var(--mk-inset);
        border: 1px solid var(--mk-accent);
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.4;
        cursor: default;
      }
      .buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 12px 0;
      }
    `];z([h({attribute:!1})],rt.prototype,"controls",2);z([h({attribute:!1})],rt.prototype,"onWrite",2);z([g()],rt.prototype,"hits",2);z([g()],rt.prototype,"asking",2);rt=z([b("mk-meter")],rt);var Li=Object.defineProperty,Wi=Object.getOwnPropertyDescriptor,gt=(e,t,s,a)=>{for(var i=a>1?void 0:a?Wi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Li(t,s,i),i};const Ii=["custom_fw_surplus_active","custom_fw_eps_reserve_enabled","custom_fw_eps_reserve_active","custom_fw_meter_data_valid","custom_fw_meter_data_fresh","custom_fw_balancing_active",...[1,2,3,4,5,6,7].map(e=>`custom_fw_balancing_pack_${e}`)],Fi=["custom_fw_external_charge_power","custom_fw_min_soc","custom_fw_discharge_release_offset","custom_fw_pv_power_limit","custom_fw_power_offset","custom_fw_control_ratio","custom_fw_calibration_power","custom_fw_calibration_hold_power","custom_fw_led_brightness","custom_fw_charge_limit","custom_fw_charge_limit_offset"],qs=["custom_fw_calibration_hold_power","custom_fw_charge_limit","custom_fw_charge_limit_offset","custom_fw_external_charge","custom_fw_external_charge_power","custom_fw_calibration_packs","custom_fw_low_balancing","custom_fw_intermediate_stage"],zi={custom_fw_calibration_hold_power:50},us={custom_fw_calibration_hold_power:"customfw.firmware_default"},Ui=new Set(["custom_fw_controller_error_1","custom_fw_controller_error_2","custom_fw_mppt_error","custom_fw_mppt_warning"]),xt=/^custom_fw_pack_(\d)_(days|cycles)_since_full$/,ji=["custom_fw_surplus_mode","custom_fw_device_class","custom_fw_ct_profile","custom_fw_parallel_mode"],Vi=["custom_fw_led","custom_fw_ble_advertising","custom_fw_low_balancing","custom_fw_intermediate_stage"],fs={custom_fw_low_balancing:"customfw.low_balancing_hint",custom_fw_intermediate_stage:"customfw.intermediate_stage_hint"},gs="custom_fw_external_charge",vs={custom_fw_calibration:"customfw.calibration_ask",custom_fw_external_charge:"customfw.external_ask"},_s={custom_fw_external_charge:"customfw.external_ask_off"},lt="custom_fw_calibration",kt="custom_fw_calibration_packs",bs=30,ws=100,Bi=["custom_fw_error_mask","custom_fw_warning_mask","custom_fw_controller_error_1","custom_fw_controller_error_2","custom_fw_pack_1_error_1","custom_fw_pack_1_error_2","custom_fw_mppt_error","custom_fw_mppt_warning"],Xs=(e,t)=>e.entityId(t)!==void 0&&!e.isOrphan(t),dt=(e,t)=>Xs(e,t)?!(qs.includes(t)||Gs.includes(t)||xt.test(t)||t.startsWith("custom_fw_balancing_"))||e.rawState(t)?.state!=="unavailable":!1,It=v`
  /* Columns rather than a grid: the cards differ a lot in height, and a grid
     row would leave a hole under the shorter one. */
  .fw-cards {
    display: block;
    columns: 2;
    column-gap: var(--mk-gap);
    margin-top: var(--mk-gap);
  }
  .fw-cards > * {
    break-inside: avoid;
    margin-bottom: var(--mk-gap);
  }
  .fw-cards > :only-child {
    column-span: all;
  }
  @media (max-width: 1100px) {
    .fw-cards {
      columns: 1;
    }
  }
`;function ut(e,t){const s=t.filter(a=>a.keys.some(i=>dt(e.reader,i)));return s.length?o`
    <div class="grid fw-cards">
      ${s.map(a=>o`<mk-fw-card
          .card=${a}
          .reader=${e.reader}
          .fmt=${e.fmt}
          .t=${e.t}
          .controls=${e.controls}
        ></mk-fw-card>`)}
    </div>
  `:l}let q=class extends ${constructor(){super(...arguments),this.error="",this.asking=null,this.skipped=new Set}option(e){const t=`customfw.opt.${e}`,s=this.t(t);return s===t?e:s}async write(e){try{const t=await e;return this.error="",t}catch(t){throw this.error=await this.controls.errorText(t),t}}reading(e){const t=this.reader;if(!t.entityId(e))return l;const s=t.str(e);if(s===null)return l;const a=this.flags(e);return a||(Number.isNaN(Number(s))&&this.option(s)!==s?this.row(t.label(e),this.option(s)):this.kv(e,0,{raw:t.unit(e)===""}))}flag(e){const t=this.reader,s=t.entityId(e)?t.str(e):null;return s===null||e.startsWith("custom_fw_balancing_")&&s!=="on"&&s!=="off"?l:this.row(t.label(e),this.t(s==="on"?"customfw.yes":"customfw.no"))}slider(e){const t=this.reader;return!t.entityId(e)||qs.includes(e)&&t.num(e)===null?l:o`
      <mk-slider
        label=${t.label(e)}
        .tag=${this.storageTag(e)}
        .value=${t.num(e)}
        .min=${t.attr(e,"min",0)}
        .max=${t.attr(e,"max",100)}
        .step=${t.attr(e,"step",1)}
        unit=${t.unit(e)}
        .zeroOrMin=${zi[e]??0}
        offText=${us[e]?this.t(us[e]):""}
        ?disabled=${!t.writable(e)}
        .formatNumber=${s=>this.fmt.num(s,0)}
        .onCommit=${s=>this.write(this.controls.setNumber(e,s))}
      ></mk-slider>
    `}input(e){return o`<mk-input
      .entity=${e}
      .reader=${this.reader}
      .fmt=${this.fmt}
      .t=${this.t}
      .controls=${this.controls}
      .onWrite=${t=>this.write(t)}
    ></mk-input>`}meter(){return this.card.title!=="customfw.meter"?l:o`<mk-meter
      .reader=${this.reader}
      .fmt=${this.fmt}
      .t=${this.t}
      .controls=${this.controls}
      .onWrite=${e=>this.write(e)}
    ></mk-meter>`}segment(e){const t=this.reader;return t.entityId(e)?o`
      <mk-segment
        label=${t.label(e)}
        .tag=${this.storageTag(e)}
        .value=${t.rawState(e)?.state??null}
        .options=${t.attr(e,"options",[]).map(s=>({value:s,label:this.option(s)}))}
        ?disabled=${!t.writable(e)}
        .onSelect=${s=>{this.write(this.controls.selectOption(e,s)).catch(()=>{})}}
      ></mk-segment>
    `:l}toggle(e){const t=this.reader;if(!t.entityId(e))return l;const s=t.rawState(e);return o`
      <mk-toggle
        label=${t.label(e)}
        .tag=${this.storageTag(e)}
        ?disabled=${t.locked(e)}
        .checked=${s&&s.state!=="unavailable"?s.state==="on":null}
        .onToggle=${a=>{this.write(this.controls.setSwitch(e,a)).catch(()=>{})}}
      ></mk-toggle>
      ${fs[e]&&s?.state!=="unavailable"?o`<div class="note">${this.t(fs[e])}</div>`:l}
    `}calibrationButton(e){const t=this.reader,s=t.rawState(e)?.state;if(s===void 0)return l;const a=s==="on",i=!a&&t.num("custom_fw_external_charge_power")!==null&&t.rawState(gs)?.state==="on";return o`
      <button
        class="action"
        ?disabled=${s!=="on"&&s!=="off"||i}
        @click=${()=>{this.switchTo(e,!a)}}
      >
        ${this.t(a?"customfw.calibration_stop":"customfw.calibration_start")}
      </button>
      ${i?o`<div class="note">${this.t("customfw.calibration_blocked")}</div>`:l}
    `}switchTo(e,t){if(this.skipped=new Set,(t?vs:_s)[e]){this.asking={key:e,on:t};return}this.write(this.controls.setSwitch(e,t)).catch(()=>{})}choosablePacks(){return this.reader.num(kt)===null?[]:this.packs}isFull(e){return(this.reader.packNum(e,"soc")??0)>=100}chosenPacks(){return this.choosablePacks().filter(e=>!this.isFull(e)&&!this.skipped.has(e))}isRecommended(e){if(this.isFull(e))return!1;const t=this.reader.num(`custom_fw_pack_${e}_days_since_full`),s=this.reader.packNum(e,"min_cell_voltage"),a=this.reader.packNum(e,"max_cell_voltage");return t!==null&&t>=bs||s!==null&&a!==null&&Math.round((a-s)*1e3)>=ws}openPacks(){return this.choosablePacks().filter(e=>!this.isFull(e))}packMask(e){const t=this.openPacks();return e.length===t.length?0:e.reduce((s,a)=>s|1<<a-1,0)}async startCalibration(e){this.reader.num(kt)!==null&&await this.write(this.controls.setNumber(kt,this.packMask(e))),await this.write(this.controls.setSwitch(lt,!0))}startChoices(){const e=(t,s,a)=>({label:this.t(t),tone:s,disabled:!a.length,run:()=>{this.asking=null,this.startCalibration(a).catch(()=>{})}});return[e("customfw.start_recommended","blue",this.openPacks().filter(t=>this.isRecommended(t))),e("customfw.start_chosen","green",this.chosenPacks()),e("customfw.start_all","violet",this.openPacks())]}packChoice(){const e=this.choosablePacks();return e.length?o`
      <div class="packs">
        <div class="label">${this.t("customfw.packs_for_run")}</div>
        <div class="cols" aria-hidden="true">
          <span></span><span></span><span>SoC</span><span>Min V</span><span>Max V</span><span>Δ mV</span>
        </div>
        ${e.map(t=>{const s=this.isFull(t),a=this.reader.packNum(t,"soc"),i=this.reader.packNum(t,"min_cell_voltage"),r=this.reader.packNum(t,"max_cell_voltage"),n=i!==null&&r!==null?r-i:null;return o`
            <label class=${s?"full":this.isRecommended(t)?"recommended":""}>
              <input
                type="checkbox"
                .checked=${!s&&!this.skipped.has(t)}
                ?disabled=${s}
                @change=${c=>{const p=new Set(this.skipped);c.target.checked?p.delete(t):p.add(t),this.skipped=p}}
              />
              <span>${this.t("common.pack")} ${t}</span>
              <span>${a===null?"":`${this.fmt.num(a,0)} %`}</span>
              <span>${this.fmt.num(i,3)}</span>
              <span>${this.fmt.num(r,3)}</span>
              <span class=${Fe(n)}>${this.fmt.millivolts(n)}</span>
              ${s?o`<span class="skipped">${this.t("customfw.pack_skipped")}</span>`:l}
            </label>
          `})}
        <div class="note">
          ${this.t("customfw.recommended_hint",{days:String(bs),delta:String(ws)})}
        </div>
        ${this.openPacks().length?l:o`<div class="note">${this.t("customfw.no_pack_chosen")}</div>`}
      </div>
    `:l}packsRow(e){const t=this.reader.num(e);if(t===null)return l;const s=this.reader.rawState(lt)?.state==="on";if(!s&&!t)return l;const a=this.packs.filter(i=>t&1<<i-1);return this.row(this.t(s?"customfw.packs_running":"customfw.packs_selected"),t?a.map(i=>`${this.t("common.pack")} ${i}`).join(", "):this.t("customfw.all_packs"),"",{wrap:!0})}question(){const e=this.asking,t=e?.key??null,s=e?.on??!0,a=t===lt&&this.choosablePacks().length>0;return o`
      <mk-confirm
        ?open=${t!==null}
        heading=${t?this.reader.label(t):""}
        message=${t?this.t((s?vs:_s)[t]):""}
        confirmLabel=${t?this.t(t===lt?"customfw.calibration_start":s?"customfw.external_on":"customfw.external_off"):""}
        cancelLabel=${this.t("control.cancel")}
        .choices=${a?this.startChoices():void 0}
        .onConfirm=${()=>{if(this.asking=null,!t)return;(t===lt&&s?this.startCalibration([]):this.write(this.controls.setSwitch(t,s))).catch(()=>{})}}
        .onCancel=${()=>this.asking=null}
        >${a?this.packChoice():l}</mk-confirm
      >
    `}externalCharge(e){const t=this.reader.rawState(e)?.state;if(t===void 0)return l;const s=t==="on",a=s||t==="off";return o`
      ${a?this.row(this.t("customfw.external_state"),this.t(s?"customfw.state_on":"customfw.state_off")):l}
      <button
        class="action"
        ?disabled=${!a||!this.reader.writable(e)}
        @click=${()=>{this.switchTo(e,!s)}}
      >
        ${this.t(s?"customfw.external_off":"customfw.external_on")}
      </button>
      <div class="note">${this.t("customfw.external_hint")}</div>
      ${this.gridWindow()?o`<div class="note">${this.t("customfw.external_grid_hint")}</div>`:l}
      ${this.reader.num("custom_fw_external_charge_power")===null?l:o`<div class="note">${this.t("customfw.external_power_hint")}</div>`}
    `}gridWindow(){return this.reader.num(kt)!==null&&this.reader.rawState("vns_version")?.state==="802.2"}clock(e){const t=this.reader,s=t.entityId(e)?t.str(e):null,a=s?new Date(s):null;return!a||Number.isNaN(a.getTime())?l:this.row(t.label(e),a.toLocaleString(void 0,{hourCycle:this.fmt.amPm?"h12":"h23"}))}sinceFull(e){const t=this.reader,[,s,a]=xt.exec(e),i=`custom_fw_pack_${s}_days_since_full`,r=`custom_fw_pack_${s}_cycles_since_full`;if(a==="cycles"&&dt(t,i))return l;const n=d=>dt(t,d)?t.num(d):null,c=n(i),p=n(r);return this.row(`${this.t("common.pack")} ${s}`,[c===null?"—":this.t("customfw.days",{count:this.fmt.num(c,0)}),p===null?"—":this.t("customfw.cycles",{count:this.fmt.num(p,0)})].join(" · "))}limitNotes(){return this.card.keys.includes("custom_fw_charge_limit")?dt(this.reader,"custom_fw_charge_limit")?o`<div class="note">${this.t("customfw.limit_per_pack")}</div>`:dt(this.reader,"custom_fw_pack_1_days_since_full")?o`<div class="note">${this.t("customfw.limit_needs_bms")}</div>`:l:l}flags(e){const t=this.reader,s=t.attr(e,"active_faults",null),a=Ui.has(e)&&t.str(e)!==null&&Number(t.str(e))===0;return!s&&!a?null:this.row(t.label(e),s?.join(", ")||this.t("customfw.no_flags"),s?.length?"":"ok",{wrap:!0})}field(e){return Gs.includes(e)?l:e==="custom_fw_power_offset"&&this.reader.attr(e,"max",0)>=32767?this.input(e):xt.test(e)?dt(this.reader,e)?this.sinceFull(e):l:Bi.includes(e)?this.flags(e)??this.codeRow(e):e==="custom_fw_device_clock"?this.clock(e):ji.includes(e)?this.segment(e):e===lt?this.calibrationButton(e):e===kt?this.packsRow(e):e===gs?this.externalCharge(e):Vi.includes(e)?this.toggle(e):Fi.includes(e)?this.slider(e):Ii.includes(e)?this.flag(e):e.startsWith("custom_fw_ct_power")?this.kv(e,0):e.includes("_energy_")||e.includes("_grid_")?this.kv(e,2):this.reading(e)}render(){return o`
      <div class="panel">
        <div class="head">
          <div class="label">${this.t(this.card.title)}</div>
          <span class="badge">Custom FW</span>
        </div>
        ${this.error?o`<p class="error" role="alert">${this.error}</p>`:l}
        ${this.card.keys.filter(e=>Xs(this.reader,e)&&!xt.test(e)).map(e=>this.field(e))}
        ${this.meter()} ${this.limitNotes()}
        ${this.card.keys.filter(e=>xt.test(e)).map(e=>this.field(e))}
      </div>
      ${this.question()}
    `}};q.styles=[_,v`
      :host {
        display: block;
      }
      /* A refused write, set apart from the hints around it. */
      p.error {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-crit);
        border: 1px solid var(--mk-crit);
        padding: 9px 12px;
        margin: 12px 0 0;
      }
      .badge {
        font-family: var(--mk-mono);
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        white-space: nowrap;
        padding: 2px 7px;
        border: 1px solid var(--mk-accent);
        color: var(--mk-accent);
      }
      button.action {
        display: block;
        margin: 14px 0 10px;
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-accent);
        background: var(--mk-inset);
        border: 1px solid var(--mk-accent);
        cursor: pointer;
      }
      button.action:disabled {
        opacity: 0.4;
        cursor: default;
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      .packs {
        font-family: var(--mk-mono);
        font-size: 13.5px;
        margin: 0 0 14px;
      }
      /* One template for the heading and every pack, so the figures line up. */
      .packs label,
      .packs .cols {
        display: grid;
        grid-template-columns: 13px minmax(6ch, 1fr) 5ch 5ch 5ch 4ch;
        column-gap: 9px;
        align-items: center;
        padding: 3px 6px;
        border: 1px solid transparent;
      }
      .packs label {
        cursor: pointer;
        margin-bottom: 2px;
      }
      .packs label.recommended {
        border-color: var(--mk-pick-blue);
      }
      .packs .cols {
        font-size: 11px;
        color: var(--mk-fg-2);
        grid-template-columns: 13px minmax(6ch, 1fr) 6.3ch 6.3ch 6.3ch 5.1ch;
        column-gap: 9px;
      }
      .packs span:nth-of-type(n + 2) {
        text-align: right;
        white-space: nowrap;
      }
      .packs .skipped {
        grid-column: 2 / -1;
        text-align: left;
      }
      .packs .warn {
        color: var(--mk-warn);
      }
      .packs .crit {
        color: var(--mk-crit);
      }
      .packs label.full {
        opacity: 0.55;
        cursor: default;
      }
      .packs input {
        accent-color: var(--mk-pick-green);
        margin: 0;
      }
    `];gt([h({attribute:!1})],q.prototype,"card",2);gt([h({attribute:!1})],q.prototype,"controls",2);gt([g()],q.prototype,"error",2);gt([g()],q.prototype,"asking",2);gt([g()],q.prototype,"skipped",2);q=gt([b("mk-fw-card")],q);var Hi=Object.defineProperty,Ki=Object.getOwnPropertyDescriptor,B=(e,t,s,a)=>{for(var i=a>1?void 0:a?Ki(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Hi(t,s,i),i};let D=class extends k{constructor(){super(...arguments),this.packs=[],this.floor=null,this.backupFloor=null,this.packLabel="PACK",this.energyUnit="kWh",this.formatNumber=e=>e===null?"—":String(e),this.spread=null,this.spreadWarn=Lt}fill(e){if(e===null)return"var(--mk-track)";const t=Math.min(Math.max(e,0),100)/100,s=t<.5?4+41*(t/.5):45+95*((t-.5)/.5);return`linear-gradient(180deg, hsl(${s.toFixed(0)} 74% 56%), hsl(${s.toFixed(0)} 68% 43%))`}render(){if(!this.packs.length)return l;const e=this.packs.map(s=>s.soc).filter(s=>s!==null).sort((s,a)=>s-a),t=e.length?e[Math.floor(e.length/2)]:null;return o`
      <div class="scroll">
      <div
        class="rack"
        style="grid-template-columns: repeat(${this.packs.length}, minmax(52px, 1fr))"
      >
        ${this.packs.map(s=>{const a=Bs(s.soc,t,this.spread,this.spreadWarn),i=s.soc===null?0:Math.min(Math.max(s.soc,0),100);return o`
            <div>
              <div class="soc ${a?"warn":""}">
                ${this.formatNumber(s.soc,1)}<span class="pct">%</span>
              </div>
              <div class="column ${a?"flagged":""}">
                <div class="fill" style="height:${i}%;background:${this.fill(s.soc)}"></div>
                ${this.floor===null?l:o`<div class="floor" style="bottom:${this.floor}%"></div>`}
                ${this.backupFloor===null?l:o`<div
                      class="backup-floor"
                      style="bottom:${this.backupFloor}%"
                    ></div>`}
                ${s.energy===null?l:o`
                      <div
                        class="readings ${i>=26?"inside":"outside"}"
                        style=${i>=26?`bottom:${i}%;transform:translateY(100%);padding-top:7px`:`bottom:${i}%;transform:translateY(-4px)`}
                      >
                        <span class="kwh">
                          ${this.formatNumber(s.energy,2)}<span class="unit">${this.energyUnit}</span>
                        </span>
                        ${s.socLabel?o`<span class="pct-line">${s.socLabel}</span>`:l}
                      </div>
                    `}
              </div>
              <div class="name ${a?"warn":""}">
                ${this.packLabel} ${s.index}
              </div>
              ${s.note?o`<div class="label note">${s.note}</div>`:l}
            </div>
          `})}
      </div>
      </div>
    `}};D.styles=[_,v`
      /* Seven columns do not fit a phone, and shrinking them further turns the
         numbers inside into a smear. The rack scrolls in its own box instead,
         so reaching pack 7 does not drag the whole page sideways. */
      .scroll {
        overflow-x: auto;
      }

      .rack {
        display: grid;
        gap: 14px;
        align-items: end;
        padding-top: 6px;
      }
      .soc {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        font-size: 19px;
        text-align: center;
        margin-bottom: 7px;
      }
      .soc .pct {
        font-size: 11.5px;
        color: var(--mk-dim);
        margin-left: 2px;
      }
      .column {
        position: relative;
        height: 186px;
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
      }
      .column.flagged {
        border-color: var(--mk-warn);
      }
      .fill {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        padding-top: 7px;
        gap: 1px;
      }
      /* Readings sit inside the fill when it is tall enough to hold them, and
         above it when it is not - a nearly empty pack must not push its own
         figures out of the column. */
      .readings {
        position: absolute;
        left: 0;
        right: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1px;
        pointer-events: none;
      }
      .readings .kwh {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        font-size: 13.5px;
      }
      .readings .kwh .unit {
        font-size: 10.5px;
        font-weight: 400;
        margin-left: 2px;
        opacity: 0.75;
      }
      .readings .pct-line {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-size: 11.5px;
        opacity: 0.82;
      }
      .readings.inside {
        color: #0a1410;
      }
      .readings.outside {
        color: var(--mk-fg-2);
      }
      .floor {
        position: absolute;
        left: -1px;
        right: -1px;
        /* Above the fill, or it disappears the moment a pack is charged past
           the floor - which is most of the time. */
        z-index: 1;
        border-top: 2px dashed var(--mk-magenta);
      }
      .floor::after {
        content: "";
        position: absolute;
        right: 0;
        top: -3px;
        border: 3px solid transparent;
        border-right-color: var(--mk-magenta);
      }
      /* Drawn quieter than the floor: it is the exception, reachable only
         while the off-grid output is running, not where discharging stops. */
      .backup-floor {
        position: absolute;
        left: -1px;
        right: -1px;
        z-index: 1;
        border-top: 1px dotted var(--mk-dim);
      }
      .name {
        font-family: var(--mk-mono);
        font-size: 13.5px;
        font-weight: 600;
        text-align: center;
        margin-top: 8px;
      }
      .note {
        text-align: center;
        margin-top: 3px;
      }
    `];B([h({attribute:!1})],D.prototype,"packs",2);B([h({type:Number})],D.prototype,"floor",2);B([h({type:Number})],D.prototype,"backupFloor",2);B([h({type:String})],D.prototype,"packLabel",2);B([h({type:String})],D.prototype,"energyUnit",2);B([h({attribute:!1})],D.prototype,"formatNumber",2);B([h({type:Number})],D.prototype,"spread",2);B([h({type:Number})],D.prototype,"spreadWarn",2);D=B([b("mk-pack-bars")],D);var Gi=Object.defineProperty,Yi=Object.getOwnPropertyDescriptor,Zs=(e,t,s,a)=>{for(var i=a>1?void 0:a?Yi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Gi(t,s,i),i};const qi=[{title:"customfw.since_full",keys:[...[1,2,3,4,5,6,7].flatMap(e=>[`custom_fw_pack_${e}_days_since_full`,`custom_fw_pack_${e}_cycles_since_full`])]},{title:"customfw.balancing",keys:["custom_fw_balancing_active",...[1,2,3,4,5,6,7].map(e=>`custom_fw_balancing_pack_${e}`)]}];let Mt=class extends ${get backupFloor(){if(!this.reader.entityId("backup_reserve_energy"))return null;const e=this.reader.attr("backup_reserve_energy","backup_floor_percent",null);return typeof e=="number"&&e>=0&&e<100?e:null}constructor(){super(),this.floor=null,this.spreadWarn=Lt,this.spreadCrit=ze}get packCapacity(){const e=this.reader.numFirst(G),t=this.packs.length;return e!==null&&t?e/t:null}get fills(){const e=this.reader,t=this.fmt,s=this.packCapacity;return this.packs.map(a=>{const i=e.packNum(a,"soc"),r=e.packNum(a,"min_cell_voltage"),n=e.packNum(a,"max_cell_voltage");return{index:a,soc:i,energy:i===null||s===null?null:i/100*s,socLabel:i===null?void 0:`${t.num(i,1)} %`,note:r===null||n===null?void 0:`${t.num(r,3)} – ${t.num(n,3)} V`}})}render(){const e=this.reader,t=this.fmt,s=this.t,a=this.fills,i=a.map(p=>p.soc).filter(p=>p!==null),r=i.length?i.reduce((p,d)=>p+d,0)/i.length:null,n=i.length?Math.max(...i)-Math.min(...i):null,c=this.packs.map(p=>e.packNum(p,"cycle_count")).filter(p=>p!==null);return o`
      ${this.disabledPackNote(["max_cell_voltage","min_cell_voltage","mos_temperature","env_temperature","cell_temperature_1","mos_status"])}
      <div class="grid tiles">
        <mk-stat
          label=${e.label("battery_soc")}
          value=${t.num(e.num("battery_soc"),0)}
          unit="%"
          foot=${s("packs.device_reading")}
        ></mk-stat>
        <mk-stat
          label=${s("packs.mean_soc")}
          value=${t.num(r,1)}
          unit="%"
          foot=${s("packs.from_n_packs",{count:a.length})}
        ></mk-stat>
        <mk-stat
          label=${s("packs.spread")}
          value=${t.num(n,1)}
          unit="%"
          tone=${ci(n,this.spreadWarn,this.spreadCrit)}
          .bar=${n}
          .max=${li(this.spreadCrit)}
        ></mk-stat>
        <mk-stat
          label=${s("packs.stored_total")}
          value=${t.num(e.num("stored_energy"),2)}
          unit="kWh"
          foot=${e.numFirst(G)===null?"":s("packs.of_max",{value:t.num(e.numFirst(G),2)})}
        ></mk-stat>
        <mk-stat
          label=${s("packs.per_pack")}
          value=${t.num(this.packCapacity,2)}
          unit="kWh"
          foot=${s("packs.nominal")}
        ></mk-stat>
        <mk-stat
          label=${s("packs.cycles_mean")}
          value=${t.num(c.length?c.reduce((p,d)=>p+d,0)/c.length:null,0)}
          foot=${c.length<this.packs.length?s("packs.cycles_partial",{have:c.length,total:this.packs.length}):s("packs.cycles_basis")}
        ></mk-stat>
      </div>

      <div class="panel">
        <div class="head">
          <div class="label">${s("packs.fill_title")}</div>
          <div class="label">${s("packs.fill_axis")}</div>
        </div>
        ${a.length?o`
              <mk-pack-bars
                .packs=${a}
                .floor=${this.floor}
                .backupFloor=${this.backupFloor}
                .spread=${n}
                .spreadWarn=${this.spreadWarn}
                packLabel=${s("common.pack")}
                energyUnit=${e.unit(e.firstKey(G)??"")||"kWh"}
                .formatNumber=${(p,d=0)=>t.num(p,d)}
              ></mk-pack-bars>
            `:o`<div class="note">${s("packs.none")}</div>`}
        <div class="note">
          ${this.floor===null?s("packs.fill_legend_nofloor"):s("packs.fill_legend",{floor:t.num(this.floor,0)})}
          ${this.backupFloor===null?"":` ${s("packs.fill_legend_backup",{backup:t.num(this.backupFloor,0)})}`}
        </div>
      </div>

      ${a.length?this.table(n):l}
      ${ut(this,qi)}
    `}table(e){const t=this.reader,s=this.fmt,a=this.t,i=this.packCapacity,r=this.packs.map(d=>t.packNum(d,"soc")).filter(d=>d!==null).sort((d,m)=>d-m),n=r.length?r[Math.floor(r.length/2)]:null,c=this.unitOf(...this.packs.flatMap(d=>[`battery_${d}_mos_temperature`,`battery_${d}_env_temperature`,`battery_${d}_cell_temperature_1`])),p=d=>c?`${d} ${c}`:d;return o`
      <div class="panel table-wrap">
        <div class="head"><div class="label">${a("packs.table_title")}</div></div>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>${a("common.pack")}</th>
                <th class="n">${a("packs.col_soc")}</th>
                <th class="n">${a("packs.col_energy")}</th>
                <th class="n">${a("packs.col_min")}</th>
                <th class="n">${a("packs.col_max")}</th>
                <th class="n">${a("packs.col_delta")}</th>
                <th class="n">${a("packs.col_voltage")}</th>
                <th class="n">${a("packs.col_current")}</th>
                <th class="n">${a("packs.col_cycles")}</th>
                <th class="n">${p(a("packs.col_mos"))}</th>
                <th class="n">${p(a("packs.col_env"))}</th>
                <th class="n">${p(a("packs.col_ntc"))}</th>
              </tr>
            </thead>
            <tbody>
              ${this.packs.map(d=>{const m=t.packNum(d,"soc"),f=t.packNum(d,"min_cell_voltage"),u=t.packNum(d,"max_cell_voltage"),w=f!==null&&u!==null?u-f:null,S=[1,2,3,4].map(_t=>t.num(`battery_${d}_cell_temperature_${_t}`)).filter(_t=>_t!==null).map(_t=>s.num(_t,1)).join(" · "),Ke=We(t.packNum(d,"mos_status")),te=Bs(m,n,e,this.spreadWarn);return o`
                  <tr class="${te?"flagged":""} ${Ke?"conducting":""}">
                    <td class=${te?"warn":""}>
                      ${a("common.pack")} ${d}
                      ${Ke?o`<span class="live" title=${a("packs.conducting")}></span>`:l}
                      ${t.balancing(d)?o`<div class="balancing">${a("common.balancing")}</div>`:l}
                    </td>
                    <td class="n ${te?"warn":""}">${s.num(m,1)} %</td>
                    <td class="n">
                      ${s.num(m===null||i===null?null:m/100*i,2)}
                    </td>
                    <td class="n">${s.num(f,3)}</td>
                    <td class="n">${s.num(u,3)}</td>
                    <td class="n ${Fe(w)}">
                      ${s.millivolts(w)} mV
                    </td>
                    <td class="n">${s.num(t.packNum(d,"voltage"),2)}</td>
                    <td class="n">${s.num(t.packNum(d,"current"),2)}</td>
                    <td class="n">${s.num(t.packNum(d,"cycle_count"),0)}</td>
                    <td class="n">${s.num(t.num(`battery_${d}_mos_temperature`),1)}</td>
                    <td class="n">${s.num(t.num(`battery_${d}_env_temperature`),1)}</td>
                    <td class="n">${S||"—"}</td>
                  </tr>
                `})}
            </tbody>
          </table>
        </div>
        <div class="note">
          ${a("packs.table_legend",{spread:s.num(this.spreadWarn,0),points:s.num(this.spreadWarn/2,1)})}
        </div>
      </div>
    `}};Mt.properties={floor:{type:Number},spreadWarn:{type:Number},spreadCrit:{type:Number}};Mt.styles=[_,It,v`
      /* The working pack, marked rather than coloured: it is information, and
         the two alarm tones in this table are already spoken for. */
      tr.conducting > td:first-child {
        box-shadow: inset 2px 0 0 var(--mk-accent);
      }
      .balancing {
        font-size: 11.5px;
        color: var(--mk-accent);
        white-space: nowrap;
      }
      .live {
        display: inline-block;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        margin-left: 6px;
        vertical-align: 1px;
        background: var(--mk-accent);
      }

      .tiles {
        grid-template-columns: repeat(6, 1fr);
        margin-bottom: var(--mk-gap);
      }
      @media (max-width: 1400px) {
        .tiles {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (max-width: 700px) {
        .tiles {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      .table-wrap {
        margin-top: var(--mk-gap);
      }
    `];Zs([h({attribute:!1})],Mt.prototype,"controls",2);Mt=Zs([b("mk-view-packs")],Mt);var Xi=Object.defineProperty,Zi=Object.getOwnPropertyDescriptor,Js=(e,t,s,a)=>{for(var i=a>1?void 0:a?Zi(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Xi(t,s,i),i};const $t=[1,2,3,4],ks=1,Ji=[{title:"customfw.pv",keys:["custom_fw_surplus_mode","custom_fw_surplus_active","custom_fw_pv_power_limit","custom_fw_pv_inputs","custom_fw_mppt_mode","custom_fw_mppt_channel"]}];let qt=class extends ${render(){const e=this.reader,t=this.fmt,s=this.t,a=$t.map(c=>e.num(`mppt${c}_power`)),i=e.sum($t.map(c=>`mppt${c}_power`)),r=Math.max(...a.map(c=>c??0),1),n=a.some(c=>c!==null&&c>ks);return $t.some(c=>e.entityId(`mppt${c}_power`))?o`
      <div class="grid channels">
        ${$t.map(c=>{const p=e.num(`mppt${c}_power`),d=p!==null&&p>ks;return o`
            <div class="panel">
              <div class="head">
                <div class="label">MPPT ${c}</div>
                <span class="pill ${d?"on":""}">
                  ${s(d?"solar.active":"solar.floating")}
                </span>
              </div>
              <div class="chan-value">
                ${t.num(p,0)}<span class="chan-unit">W</span>
              </div>
              <div class="track">
                <i style="width:${p===null?0:p/r*100}%"></i>
              </div>
              <div style="margin-top:13px">
                ${this.kv(`mppt${c}_voltage`,1)} ${this.kv(`mppt${c}_current`,2)}
              </div>
            </div>
          `})}
      </div>

      <div class="grid below">
        <div class="panel">
          <div class="head">
            <div class="label">${s("solar.summary")}</div>
            <div class="label">${s(n?"solar.some_active":"solar.all_idle")}</div>
          </div>
          <div class="chan-value">
            ${t.num(i,0)}<span class="chan-unit">W</span>
          </div>
          ${this.kv("pv_lifetime_energy",2)}
          <div class="note">
            ${s(n?"solar.note_active":"solar.note_floating")}
          </div>
        </div>

        <div class="panel">
          <div class="head"><div class="label">${s("solar.diagnostics")}</div></div>
          ${this.codeRow("mppt_error",e.code("mppt_error")?"crit":"ok")}
          ${this.codeRow("mppt_warning",e.code("mppt_warning")?"warn":"ok")}
          ${this.kv("mppt_version",0,{version:!0})}
          ${i===null?l:this.row(s("solar.channels_reporting"),`${a.filter(c=>c!==null).length} / ${$t.length}`)}
        </div>
      </div>

      ${ut(this,Ji)}
    `:o`<div class="panel"><div class="note">${s("solar.none")}</div></div>`}};qt.styles=[_,It,v`
      .channels {
        grid-template-columns: repeat(4, 1fr);
      }
      @media (max-width: 900px) {
        .channels {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      .below {
        grid-template-columns: 1.6fr 1fr;
        margin-top: var(--mk-gap);
      }
      @media (max-width: 1100px) {
        .below {
          grid-template-columns: 1fr;
        }
      }
      .chan-value {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        font-size: 32px;
      }
      .chan-unit {
        font-size: 14.5px;
        color: var(--mk-dim);
        margin-left: 5px;
        font-weight: 400;
      }
      .pill {
        font-family: var(--mk-mono);
        font-size: 11px;
        letter-spacing: 0.12em;
        padding: 2px 7px;
        border: 1px solid var(--mk-line);
        color: var(--mk-dim);
      }
      .pill.on {
        border-color: var(--mk-accent);
        color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      .track {
        height: 5px;
        background: var(--mk-track);
        margin-top: 11px;
        position: relative;
        overflow: hidden;
      }
      .track > i {
        position: absolute;
        inset: 0 auto 0 0;
        display: block;
        background: var(--mk-accent);
      }
    `];Js([h({attribute:!1})],qt.prototype,"controls",2);qt=Js([b("mk-view-solar")],qt);var Qi=Object.defineProperty,tr=Object.getOwnPropertyDescriptor,Qs=(e,t,s,a)=>{for(var i=a>1?void 0:a?tr(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Qi(t,s,i),i};const er=[{titleKey:"energy.today",charge:["total_daily_ac_input_energy","total_daily_charging_energy"],discharge:["total_daily_ac_output_energy","total_daily_discharging_energy"]},{titleKey:"energy.month",charge:["total_monthly_ac_input_energy","total_monthly_charging_energy"],discharge:["total_monthly_ac_output_energy","total_monthly_discharging_energy"],efficiency:"round_trip_efficiency_monthly"},{titleKey:"energy.lifetime",charge:["total_ac_input_energy","total_charging_energy"],discharge:["total_ac_output_energy","total_discharging_energy"],efficiency:"round_trip_efficiency_total",extra:["pv_lifetime_energy"]}],sr=[{title:"customfw.energy",keys:["custom_fw_pv_energy_day","custom_fw_pv_energy_month","custom_fw_grid_buy_day","custom_fw_grid_buy_month","custom_fw_grid_buy_total","custom_fw_grid_sell_day","custom_fw_grid_sell_month","custom_fw_grid_sell_total"]}];let Xt=class extends ${render(){const e=this.t;return o`
      <div class="grid periods">${er.map(t=>this.period(t))}</div>
      <div class="grid below">
        ${this.efficiencyPanel()}
        <div class="panel">
          <div class="head"><div class="label">${e("energy.throughput")}</div></div>
          ${this.kv("battery_cycle_count_calc",2)} ${this.kv("battery_cycle_count",0)}
          ${this.kv("stored_energy",2)} ${this.kvFirst(G,2)}
          ${this.kv("usable_energy",2)} ${this.kv("energy_to_full",2)}
          ${this.kv("remaining_cycles",0)} ${this.kv("battery_health",2)}
        </div>
      </div>

      ${ut(this,sr)}
    `}period(e){const t=this.reader,s=this.fmt,a=this.t,i=t.firstKey(e.charge),r=t.firstKey(e.discharge),n=i?t.num(i):null,c=r?t.num(r):null;if(n===null&&c===null)return l;const p=n?(c??0)/n*100:null,d=n!==null&&c!==null?n-c:null,m=e.efficiency?t.num(e.efficiency):null;return o`
      <div class="panel">
        <div class="head">
          <div class="label">${a(e.titleKey)}</div>
          ${m===null?l:o`<span class="pill ${m<70?"w":"on"}">
                ${a("energy.rte")} ${s.num(m,1)} %
              </span>`}
        </div>
        <div class="pair">
          <div>
            <div class="big">${s.num(n,2)}</div>
            <div class="label" style="margin-top:2px">${a("energy.charged")}</div>
          </div>
          <div>
            <div class="big magenta">${s.num(c,2)}</div>
            <div class="label" style="margin-top:2px">${a("energy.discharged")}</div>
          </div>
        </div>
        <div class="track"><i style="width:100%"></i></div>
        <div class="track out">
          <i style="width:${p===null?0:Math.min(p,100)}%"></i>
        </div>
        <div style="margin-top:14px">
          ${d===null?l:this.row(a("energy.loss"),`${s.num(d,2)} kWh`,d/(n||1)>.25?"warn":"")}
          ${p===null?l:this.row(a("energy.returned"),`${s.num(p,1)} %`)}
          ${(e.extra??[]).map(f=>this.kv(f,2))}
        </div>
      </div>
    `}efficiencyPanel(){const e=this.reader,t=this.fmt,s=this.t,a=[[e.label("round_trip_efficiency_total"),e.num("round_trip_efficiency_total"),""],[e.label("round_trip_efficiency_monthly"),e.num("round_trip_efficiency_monthly"),"warn"],[e.label("conversion_efficiency"),e.num("conversion_efficiency"),"ok"]],i=e.num("round_trip_efficiency_total"),r=e.num("round_trip_efficiency_monthly"),n=i!==null&&r!==null?i-r:null;return o`
      <div class="panel">
        <div class="head"><div class="label">${s("energy.efficiency")}</div></div>
        <div class="note" style="margin-top:0;margin-bottom:16px">
          ${s("energy.rte_hint")}
        </div>
        ${a.map(([c,p,d])=>p===null?l:o`
                <div class="meter">
                  <div class="meter-head">
                    <span class="label">${c}</span>
                    <span class="value ${d}" style="font-size:14.5px">
                      ${t.num(p,1)} %
                    </span>
                  </div>
                  <div class="track">
                    <i
                      style="width:${Math.min(Math.max(p,0),100)}%;background:var(--mk-${d||"accent"})"
                    ></i>
                  </div>
                </div>
              `)}
        ${n===null||Math.abs(n)<5?l:o`<div class="note">
              ${s("energy.gap_hint",{value:t.num(Math.abs(n),1)})}
            </div>`}
      </div>
    `}};Xt.styles=[_,It,v`
      .periods {
        grid-template-columns: repeat(3, 1fr);
      }
      @media (max-width: 1100px) {
        .periods {
          grid-template-columns: 1fr;
        }
      }
      .pair {
        display: flex;
        gap: 18px;
        align-items: baseline;
      }
      .big {
        font-family: var(--mk-mono);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        font-size: 30px;
      }
      .track {
        height: 7px;
        background: var(--mk-track);
        margin-top: 4px;
        position: relative;
        overflow: hidden;
      }
      .track > i {
        position: absolute;
        inset: 0 auto 0 0;
        display: block;
        background: var(--mk-accent);
      }
      .track.out > i {
        background: var(--mk-magenta);
      }
      .pill {
        font-family: var(--mk-mono);
        font-size: 11px;
        letter-spacing: 0.12em;
        padding: 2px 7px;
        border: 1px solid var(--mk-line);
        color: var(--mk-dim);
      }
      .pill.on {
        border-color: var(--mk-accent);
        color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      .pill.w {
        border-color: var(--mk-warn);
        color: var(--mk-warn);
      }
      .below {
        margin-top: var(--mk-gap);
        grid-template-columns: 1fr 1fr;
      }
      @media (max-width: 1100px) {
        .below {
          grid-template-columns: 1fr;
        }
      }
      .meter + .meter {
        margin-top: 15px;
      }
      .meter-head {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
      }
    `];Qs([h({attribute:!1})],Xt.prototype,"controls",2);Xt=Qs([b("mk-view-energy")],Xt);var ar=Object.defineProperty,ir=Object.getOwnPropertyDescriptor,ot=(e,t,s,a)=>{for(var i=a>1?void 0:a?ir(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&ar(t,s,i),i};const rr=new Set(["led_test","inverter_eeprom_test","read_inverter_input_pb1"]),nr=new Set(["reset_device"]),or=1,lr=15,cr=8e3;let U=class extends ${constructor(){super(...arguments),this.busy=null,this.armed=null,this.asking=null,this.now=performance.now(),this.toast=null}disconnectedCallback(){window.clearInterval(this.ticker),window.clearTimeout(this.toastTimer),this.ticker=void 0,super.disconnectedCallback()}updated(){const e=this.armed!==null;e&&this.ticker===void 0?this.ticker=window.setInterval(()=>this.now=performance.now(),250):!e&&this.ticker!==void 0&&(window.clearInterval(this.ticker),this.ticker=void 0)}get buttons(){const e=this.reader;return e.buttonKeys().filter(t=>!nr.has(t)).sort((t,s)=>e.label(t).localeCompare(e.label(s)))}errorText(e){return ja(e)?Promise.resolve(this.t("maint.admin_required")):this.controls.errorText(e)}remaining(e){return e.window-or-(this.now-e.since)/1e3}showToast(e,t){this.toast={text:e,tone:t},window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toast=null,cr)}askFirst(e){return e==="factory_reset"&&this.reader.isLegacyE()}onButton(e){if(!(this.busy||this.armed||this.asking)){if(this.askFirst(e)){this.asking=e;return}this.press(e)}}async arm(e,t,s){const a=await this.controls.warningText(t),i=Number(t.expires_in);this.now=performance.now(),this.armed={key:e,message:a,token:t.token??"",since:s,window:Number.isFinite(i)&&i>0?i:lr}}async press(e){if(this.busy)return;this.busy=e;const t=performance.now();try{const s=await this.controls.press(e);s?.needs_confirm?await this.arm(e,s,t):this.showToast(this.t("maint.sent",{name:this.reader.label(e)}),"ok")}catch(s){this.showToast(await this.errorText(s),"crit")}finally{this.busy=null}}async confirmArmed(){const e=this.armed;if(this.armed=null,!(!e||this.remaining(e)<=0)){this.busy=e.key;try{await this.controls.press(e.key,e.token),this.showToast(this.t("maint.sent",{name:this.reader.label(e.key)}),"ok")}catch(t){if(zs(t)){const s=performance.now();try{const a=await this.controls.press(e.key);a?.needs_confirm?await this.arm(e.key,a,s):this.showToast(this.t("maint.sent",{name:this.reader.label(e.key)}),"ok")}catch(a){this.showToast(await this.errorText(a),"crit")}}else this.showToast(await this.errorText(t),"crit")}finally{this.busy=null}}}dropArmed(){const e=this.armed;this.armed=null,e&&this.showToast(this.t("maint.cancelled",{name:this.reader.label(e.key)}),"")}render(){const e=this.t,t=this.buttons;return o`
      <details>
        <summary>${e("maint.title")}</summary>
        <div class="inner">
          <p class="warning">${e("maint.warning")}</p>
          ${this.controls.isAdmin?l:o`<p class="warning">${e("maint.admin_required")}</p>`}
          <div class="grid cards">
            <div class="panel">
              <div class="head"><div class="label">${e("maint.buttons")}</div></div>
              ${t.length?t.map(s=>this.buttonRow(s)):o`<div class="note">${e("maint.none")}</div>`}
              <div class="note">${e("maint.buttons_hint")}</div>
              ${this.toast?o`<div class="toast ${this.toast.tone}" role="status">${this.toast.text}</div>`:l}
            </div>
          </div>
        </div>
      </details>
      ${this.dialogs()}
    `}buttonRow(e){const t=this.busy!==null||this.armed!==null||this.asking!==null;return o`
      <div class="btn-row">
        <span>${this.reader.label(e)}${this.storageTag(e)}</span>
        <button
          class="action"
          ?disabled=${t||!this.controls.isAdmin||!this.reader.writable(e)}
          @click=${()=>this.onButton(e)}
        >
          ${this.busy===e?this.t("maint.pressing"):this.t(rr.has(e)?"maint.run":"maint.press")}
        </button>
      </div>
    `}dialogs(){const e=this.t,t=this.armed,s=t?this.remaining(t):0,a=t!==null&&s<=0;return o`
      <mk-confirm
        ?open=${t!==null}
        heading=${t?this.reader.label(t.key):""}
        message=${t?.message??""}
        note=${t?a?e("maint.expired"):e("maint.countdown",{seconds:Math.ceil(s)}):""}
        ?confirmDisabled=${a}
        confirmLabel=${e("maint.confirm")}
        cancelLabel=${e(a?"maint.close":"control.cancel")}
        .onConfirm=${()=>void this.confirmArmed()}
        .onCancel=${()=>this.dropArmed()}
      ></mk-confirm>
      <mk-confirm
        ?open=${this.asking!==null}
        heading=${this.asking?this.reader.label(this.asking):""}
        message=${e("maint.ask_message")}
        confirmLabel=${e("maint.press")}
        cancelLabel=${e("control.cancel")}
        .onConfirm=${()=>{const i=this.asking;this.asking=null,i&&this.press(i)}}
        .onCancel=${()=>this.asking=null}
      ></mk-confirm>
    `}};U.styles=[_,v`
      details {
        margin-top: var(--mk-gap);
        border: 1px solid var(--mk-crit);
        background: var(--mk-surface);
      }
      summary {
        cursor: pointer;
        padding: 12px 17px;
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--mk-crit);
        list-style-position: inside;
      }
      summary:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: -2px;
      }
      .inner {
        padding: 0 17px 17px;
      }
      .warning {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
        border-left: 2px solid var(--mk-crit);
        padding: 4px 0 4px 12px;
        margin: 0 0 14px;
      }
      .cards {
        grid-template-columns: 1fr 1fr;
      }
      @media (max-width: 1100px) {
        .cards {
          grid-template-columns: 1fr;
        }
      }
      .btn-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 6px 0;
        border-bottom: 1px dashed var(--mk-line-soft);
      }
      .btn-row:last-of-type {
        border-bottom: 0;
      }
      .btn-row > span {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg-2);
      }
      .sub {
        margin: 14px 0 4px;
      }
      button.action {
        flex: none;
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 7px 13px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
      }
      button.action:hover:not(:disabled) {
        border-color: var(--mk-crit);
        color: var(--mk-crit);
      }
      button.action:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      .toast {
        margin-top: 12px;
        padding: 8px 12px;
        border: 1px solid var(--mk-line);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        background: var(--mk-surface-2);
      }
      .toast.ok {
        border-color: var(--mk-ok);
      }
      .toast.crit {
        border-color: var(--mk-crit);
      }
      label {
        display: block;
        margin-top: 10px;
      }
      label .label {
        display: block;
        margin-bottom: 4px;
      }
      input {
        width: 100%;
        font-family: var(--mk-mono);
        font-size: 13.5px;
        color: var(--mk-fg);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        padding: 7px 9px;
      }
      input:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 1px;
      }
      form .buttons {
        margin-top: 14px;
      }
    `];ot([h({attribute:!1})],U.prototype,"controls",2);ot([g()],U.prototype,"busy",2);ot([g()],U.prototype,"armed",2);ot([g()],U.prototype,"asking",2);ot([g()],U.prototype,"now",2);ot([g()],U.prototype,"toast",2);U=ot([b("mk-maintenance")],U);var dr=Object.defineProperty,hr=Object.getOwnPropertyDescriptor,ta=(e,t,s,a)=>{for(var i=a>1?void 0:a?hr(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&dr(t,s,i),i};const pr=5,mr=[2,3],ur="Ethernet chip reports",fr=["EEPROM fault","Flash fault"],$s=["alarm_status","fault_status","fault_status_low","fault_status_2_low","mppt_error","mppt_warning"],ys=["mppt_warning"],gr=["bms_lock_active","bms_factory_mode"],ie=1,vr=[{title:"customfw.device",keys:["custom_fw_device_clock","custom_fw_device_class","custom_fw_led","custom_fw_led_brightness","custom_fw_ble_advertising"]}],_r=[{title:"customfw.codes",keys:["custom_fw_error_mask","custom_fw_warning_mask","custom_fw_controller_error_1","custom_fw_controller_error_2","custom_fw_pack_1_error_1","custom_fw_pack_1_error_2","custom_fw_mppt_error","custom_fw_mppt_warning"]}];let Zt=class extends ${get gridWaitWord(){return!this.reader.isLegacyE()}faultPart(e,t){return e==="alarm_status"&&this.gridWaitWord&&t%2===ie?t-ie:t}notices(){const e=this.reader,t=this.t,s=[];for(const i of $s){const r=e.code(i);if(!(r===null||r===0)){if(this.faultPart(i,r)){const n=[...i==="alarm_status"&&this.gridWaitWord?[]:e.faultTexts(i)],c=this.codeLabel(i);c!==null&&n.push(c),s.push({level:ys.includes(i)?"warn":"crit",text:n.length?`${e.label(i)}: ${n.join(", ")}`:e.label(i),title:String(r)})}i==="alarm_status"&&this.gridWaitWord&&r%2===ie&&s.push({level:"info",text:t("system.grid_wait"),title:String(r)})}}for(const i of gr)e.isOn(i)&&s.push({level:"warn",text:t(`system.${i}`)});const a={crit:0,warn:1,info:2};return s.sort((i,r)=>a[i.level]-a[r.level])}banner(){const e=this.t,t=this.notices(),s=t.filter(i=>i.level==="crit"),a=t[0]?.level??"ok";return o`
      <div class="banner ${a}" role=${a==="crit"||a==="warn"?"alert":"status"}>
        <span class="dot"></span>
        <div class="lines">
          ${s.length?o`<div>
                ${e("system.faults_raised",{list:""})}
                ${s.map((i,r)=>o`<span title=${i.title??l}>${r?"; ":""}${i.text}</span>`)}
              </div>`:o`<div>${e("system.no_faults")}</div>`}
          ${t.filter(i=>i.level!=="crit").map(i=>o`<div class="${i.level}-line" title=${i.title??l}>${i.text}</div>`)}
        </div>
      </div>
    `}faultRow(e){const t=this.reader,s=this.faultTone(e);return t.entityId(e)&&t.codeText(e)===null&&t.code(e)===0?this.row(t.label(e),this.t("customfw.no_flags"),s):this.codeRow(e,s)}faultTone(e){const t=this.reader.code(e);return t?ys.includes(e)?"warn":this.faultPart(e,t)?"crit":"accent":"ok"}render(){const e=this.t;return o`
      ${this.banner()}

      <div class="grid quad">
        <div class="panel">
          <div class="head"><div class="label">${e("system.device")}</div></div>
          ${this.kvFirst(Is,0,{raw:!0})}
          ${this.row(e("system.packs"),String(this.packs.length))}
          ${this.kvFirst(G,2)} ${this.kv("modbus_address",0,{raw:!0})}
          <!-- The raw register on purpose: the summary corrects 35100 where it
               calls solar passing through "Discharge", a diagnostics view should not. -->
          ${this.kv("inverter_state",0,{raw:!0})} ${this.kv("work_mode",0,{raw:!0})}
          ${this.selfTestRow()}
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("system.firmware")}</div></div>
          ${this.kv("ems_version",0,{version:!0})} ${this.kvFirst(["battery_1_bms_version","bms_version"],0,{version:!0,label:e("cells.bms_version")})}
          ${this.kvFirst(Wa,0,{version:!0})} ${this.kv("mppt_version",0,{version:!0})}
          ${this.kv("ems_boot_version",0,{version:!0})} ${this.kv("vns_boot_version",0,{version:!0})}
          ${this.kv("comm_module_firmware",0,{raw:!0})}
          ${this.kv("ethernet_chip_version",0,{raw:!0})}
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("system.connection")}</div></div>
          ${this.kv("bluetooth_status",0,{raw:!0})}
          ${this.kv("device_ip_address",0,{raw:!0})} ${this.kv("gateway_ip_address",0,{raw:!0})}
          ${this.kv("ble_mac_address",0,{raw:!0})}
        </div>

        <div class="faults">
          <div class="panel">
            <div class="head"><div class="label">${e("system.faults")}</div></div>
            ${$s.map(t=>this.faultRow(t))}
          </div>
          ${ut(this,_r)}
        </div>
      </div>

      <div class="grid below">
        <div class="panel">
          <div class="head"><div class="label">${e("system.control")}</div></div>
          ${this.kv("set_charge_power",0,{label:e("system.set_charge_power"),title:e("system.set_power_hint")})}
          ${this.kv("set_discharge_power",0,{label:e("system.set_discharge_power"),title:e("system.set_power_hint")})}
          ${this.kv("max_charge_power",0)} ${this.kv("max_discharge_power",0)}
          ${this.kv("charge_to_soc",0)}
          ${this.ceilingNote()}
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("system.thermal")}</div></div>
          ${this.kvFirst(Yt,1)} ${this.kvFirst(Fs,1)}
          ${this.cellTemperatureRows()}
          ${this.packElectrical()}
          ${this.kv("ac_voltage",1)} ${this.kv("ac_frequency",2)}
        </div>
      </div>

      ${ut(this,vr)}

      <mk-maintenance
        .reader=${this.reader}
        .fmt=${this.fmt}
        .t=${this.t}
        .controls=${this.controls}
      ></mk-maintenance>
    `}selfTestRow(){const e=this.reader,t=e.str("selftest_status");if(t===null)return l;const s=e.label("selftest_status"),a=e.rawValue("selftest_status");if(a!==null?a===pr:t.startsWith(ur))return this.row(s,this.t("system.selftest_5"),"",{title:this.t("system.selftest_5_hint"),wrap:!0});const r=a!==null?mr.includes(a):fr.some(n=>t.includes(n));return this.row(s,t,r?"crit":"",{wrap:!0})}cellTemperatureRows(){const e=this.t,t=this.cellTempExtremes();if(t){const s=this.packs.length>1,a=this.unitOf(...this.packs.map(n=>`battery_${n}_cell_temperature_1`),"max_cell_temperature"),i=n=>`${this.fmt.num(n,1)}${a?` ${a}`:""}`,r=n=>s?e("system.cell_temp_holder",{packs:n.join(", ")}):"";return o`
        ${this.row(e(s?"system.cell_temp_max_all":"system.cell_temp_max"),i(t.hi.value),"",{title:r(t.hi.packs)})}
        ${this.row(e(s?"system.cell_temp_min_all":"system.cell_temp_min"),i(t.lo.value),"",{title:r(t.lo.packs)})}
      `}return o`
      ${this.kv("max_cell_temperature",1,{label:e("system.cell_temp_max_bms")})}
      ${this.packs.length<=1?this.kvFirst(ce,1,{label:e("system.cell_temp_min_bms")}):l}
    `}ceilingNote(){const e=this.reader.num("charge_to_soc");if(e===null)return l;const t=Number(this.reader.attr("charge_to_soc","min",10))||10,s=e>=t&&e<=100;return o`
      <div class="note">
        ${s?this.t("system.ceiling_used",{value:this.fmt.num(e,0)}):this.t("system.ceiling_ignored",{value:this.fmt.num(e,0),min:this.fmt.num(t,0)})}
      </div>
    `}};Zt.styles=[_,It,v`
      .quad {
        grid-template-columns: repeat(4, 1fr);
      }
      @media (max-width: 1300px) {
        .quad {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 700px) {
        .quad {
          grid-template-columns: 1fr;
        }
      }
      .faults {
        display: flex;
        flex-direction: column;
        gap: var(--mk-gap);
      }
      .faults .fw-cards > * {
        margin-bottom: 0;
      }
      .below {
        margin-top: var(--mk-gap);
        grid-template-columns: 1fr 1fr;
      }
      @media (max-width: 1100px) {
        .below {
          grid-template-columns: 1fr;
        }
      }
      .banner {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 11px 14px;
        border: 1px solid var(--mk-line);
        background: var(--mk-surface-2);
        margin-bottom: var(--mk-gap);
        font-family: var(--mk-mono);
        font-size: 13.5px;
      }
      .banner.ok {
        border-color: var(--mk-ok);
      }
      .banner.crit {
        border-color: var(--mk-crit);
      }
      .banner.warn {
        border-color: var(--mk-warn);
      }
      .banner.info {
        border-color: var(--mk-accent);
      }
      .banner {
        align-items: flex-start;
      }
      .lines > div + div {
        margin-top: 4px;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--mk-ok);
        flex: none;
        margin-top: 5px;
      }
      .banner.crit .dot {
        background: var(--mk-crit);
      }
      .banner.warn .dot {
        background: var(--mk-warn);
      }
      .banner.info .dot {
        background: var(--mk-accent);
      }
      .lines .warn-line {
        color: var(--mk-warn);
      }
      .lines .info-line {
        color: var(--mk-accent);
      }
      .lines .crit-line {
        color: var(--mk-crit);
      }
    `];ta([h({attribute:!1})],Zt.prototype,"controls",2);Zt=ta([b("mk-view-system")],Zt);var br=Object.defineProperty,wr=Object.getOwnPropertyDescriptor,W=(e,t,s,a)=>{for(var i=a>1?void 0:a?wr(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&br(t,s,i),i};const xs=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];let C=class extends k{constructor(){super(...arguments),this.rows=[],this.dayLabel=e=>e,this.formatNumber=e=>e===null?"—":String(e),this.amPm=!1,this.disabled=!1}render(){if(!this.rows.length)return l;const e=this.labels;return o`
      <div class="scroll">
      <div class="inner">
      <div class="head-row">
        <span class="label"></span>
        <span class="label">${e.active}</span>
        <span class="label">${e.window}</span>
        <span class="label">${e.power}</span>
        <span class="label">${e.days}</span>
      </div>

      ${this.rows.map(t=>{const s=t.enabled!==!0;return o`
          <div class="row ${s?"off":""}">
            <span class="name">${t.index}</span>

            <mk-toggle
              bare
              .checked=${t.enabled}
              ?disabled=${this.disabled}
              label=${`${e.active} ${t.index}`}
              .onToggle=${a=>this.onEnable?.(t.index,a)}
            ></mk-toggle>

            <div class="times">
              <input
                type="text"
                ?disabled=${this.disabled}
                inputmode=${this.amPm?"text":"numeric"}
                autocomplete="off"
                .value=${Vt(t.start,this.amPm)}
                aria-label=${`${e.window} ${t.index}`}
                @focus=${a=>a.target.select()}
                @change=${a=>this.time(t,"start",a)}
              />
              <span class="dash">–</span>
              <input
                type="text"
                ?disabled=${this.disabled}
                inputmode=${this.amPm?"text":"numeric"}
                autocomplete="off"
                .value=${Vt(t.end,this.amPm)}
                aria-label=${`${e.window} ${t.index}`}
                @focus=${a=>a.target.select()}
                @change=${a=>this.time(t,"end",a)}
              />
            </div>

            <div class="power">
              <input
                type="number"
                ?disabled=${this.disabled}
                .value=${t.power===null?"":String(t.power)}
                min=${t.powerMin}
                max=${t.powerMax}
                step=${t.powerStep}
                aria-label=${`${e.power} ${t.index}`}
                @change=${a=>this.power(t.index,a)}
              />
              <span class="unit">W</span>
            </div>

            <div class="days" role="group" aria-label=${`${e.days} ${t.index}`}>
              ${xs.map(a=>{const i=t.days?.includes(a)??!1;return o`
                  <button
                    class="day ${i?"on":""}"
                    aria-pressed=${i?"true":"false"}
                    ?disabled=${this.disabled||t.days===null}
                    @click=${()=>this.toggleDay(t,a)}
                  >
                    ${this.dayLabel(a)}
                  </button>
                `})}
            </div>
          </div>
        `})}
      </div>
      </div>
    `}toggleDay(e,t){if(e.days===null)return;const s=e.days.includes(t)?e.days.filter(a=>a!==t):[...e.days,t];this.onDays?.(e.index,xs.filter(a=>s.includes(a)))}time(e,t,s){const a=s.target,i=qa(a.value,this.amPm,e[t]),r=t==="start"?e.end:e.start;a.value=Vt(e[t],this.amPm),!(i===null||i===e[t]||r===null)&&(t==="start"?this.onWindow?.(e.index,i,r):this.onWindow?.(e.index,r,i))}power(e,t){const s=Number(t.target.value);Number.isFinite(s)&&this.onPower?.(e,s)}};C.styles=[_,v`
      /* The editor needs its width - a time field cannot usefully shrink -
         so it scrolls inside the card rather than pushing the page. */
      .scroll {
        overflow-x: auto;
      }
      .inner {
        min-width: 660px;
      }
      .head-row,
      .row {
        display: grid;
        grid-template-columns: 60px 52px 200px 1fr 232px;
        align-items: center;
        gap: 12px;
      }
      .head-row {
        padding-bottom: 8px;
        border-bottom: 1px solid var(--mk-line);
        margin-bottom: 4px;
      }
      .row {
        padding: 10px 0;
        border-bottom: 1px solid var(--mk-line-soft);
      }
      .row:last-of-type {
        border-bottom: 0;
      }
      .row.off {
        opacity: 0.55;
      }
      .name {
        font-family: var(--mk-mono);
        font-size: 13px;
        font-weight: 600;
      }
      .times {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .dash {
        color: var(--mk-dim);
      }
      input[type="text"],
      input[type="number"] {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        padding: 5px 6px;
        min-width: 0;
      }
      input[type="text"] {
        /* Wide enough for "12:45 PM". */
        width: 92px;
        box-sizing: border-box;
        text-align: center;
      }
      input[type="number"] {
        width: 78px;
        text-align: right;
      }
      .days {
        display: flex;
        gap: 3px;
      }
      .day {
        flex: 1;
        font-family: var(--mk-mono);
        font-size: 12px;
        color: var(--mk-dim);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        padding: 5px 0;
        cursor: pointer;
      }
      .day.on {
        color: var(--mk-bg);
        background: var(--mk-accent);
        border-color: var(--mk-accent);
      }
      .day:disabled {
        opacity: 0.45;
        cursor: default;
      }
      input:focus-visible,
      .day:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 1px;
      }
      input:disabled {
        opacity: 0.45;
      }
      .power {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .unit {
        font-family: var(--mk-mono);
        font-size: 11.5px;
        color: var(--mk-dim);
      }
      mk-toggle {
        border-bottom: 0;
        padding: 0;
      }
    `];W([h({attribute:!1})],C.prototype,"rows",2);W([h({attribute:!1})],C.prototype,"labels",2);W([h({attribute:!1})],C.prototype,"dayLabel",2);W([h({attribute:!1})],C.prototype,"formatNumber",2);W([h({type:Boolean})],C.prototype,"amPm",2);W([h({type:Boolean})],C.prototype,"disabled",2);W([h({attribute:!1})],C.prototype,"onEnable",2);W([h({attribute:!1})],C.prototype,"onWindow",2);W([h({attribute:!1})],C.prototype,"onPower",2);W([h({attribute:!1})],C.prototype,"onDays",2);C=W([b("mk-schedule")],C);var kr=Object.defineProperty,$r=Object.getOwnPropertyDescriptor,vt=(e,t,s,a)=>{for(var i=a>1?void 0:a?$r(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&kr(t,s,i),i};const Ss=["set_charge_power","set_discharge_power"],re=["max_charge_power","max_discharge_power"],yr=[1,2,3,4,5,6],Ts=[{title:"customfw.external",keys:["custom_fw_external_charge_power","custom_fw_external_charge"]},{title:"customfw.calibration",keys:["custom_fw_calibration_power","custom_fw_calibration_hold_power","custom_fw_calibration_packs","custom_fw_calibration","custom_fw_calibration_status"]},{title:"customfw.control",keys:["custom_fw_work_mode","custom_fw_remote_mode","custom_fw_power_offset","custom_fw_control_ratio","custom_fw_parallel_mode"]},{title:"customfw.limit",keys:["custom_fw_charge_limit","custom_fw_charge_limit_offset","custom_fw_min_soc","custom_fw_discharge_release_offset","custom_fw_eps_reserve_enabled","custom_fw_eps_reserve_active"]},{title:"customfw.battery",keys:["custom_fw_bms_force_charge","custom_fw_low_balancing","custom_fw_intermediate_stage"]},{title:"customfw.meter",keys:["custom_fw_meter_type","custom_fw_meter_source_type","custom_fw_meter_target","custom_fw_charge_threshold","custom_fw_discharge_threshold","custom_fw_shelly_ip","custom_fw_meter_ip","custom_fw_ct_id","custom_fw_meter_search_state","custom_fw_ct_profile","custom_fw_meter_data_valid","custom_fw_meter_data_fresh","custom_fw_ct_power_phase_1","custom_fw_ct_power_phase_2","custom_fw_ct_power_phase_3"]}],xr=30;let X=class extends ${constructor(){super(...arguments),this.wrote={},this.confirmReset=!1,this.scheduleError="",this.actionError=""}note(e){this.wrote={...this.wrote,[e]:Date.now()}}overwritten(e){const t=this.wrote[e];if(!t)return!1;const s=this.reader.rawState(e)?.last_updated;if(!s)return!1;const a=(new Date(s).getTime()-t)/1e3;return a>.5&&a<xr}async schedule(e){try{return await e,this.scheduleError="",!0}catch(t){const s=t;return this.scheduleError=s.translation_key?.startsWith("schedule_")?this.t(`control.err.${s.translation_key}`,s.translation_placeholders):s.message??String(t),!1}}async action(e){try{const t=await e;return this.actionError="",t}catch(t){throw this.actionError=await this.controls.errorText(t),t}}get externalOn(){return this.reader.num("custom_fw_external_charge_power")!==null&&this.reader.rawState("custom_fw_external_charge")?.state==="on"}slider(e){const t=this.reader;return t.entityId(e)?o`
      <mk-slider
        label=${t.label(e)}
        .tag=${this.storageTag(e)}
        .value=${t.num(e)}
        .min=${t.attr(e,"min",0)}
        .max=${t.attr(e,"max",100)}
        .step=${t.attr(e,"step",1)}
        unit=${t.unit(e)}
        offText=${e==="charge_to_soc"?this.t("control.no_target"):""}
        ?disabled=${!t.writable(e)||e==="set_charge_power"&&this.externalOn}
        .formatNumber=${s=>this.fmt.num(s,0)}
        .onCommit=${s=>(this.note(e),this.action(this.controls.setNumber(e,s)))}
      ></mk-slider>
    `:l}segment(e,t=""){const s=this.reader;if(!s.entityId(e))return l;const a=s.attr(e,"options",[]);return o`
      <mk-segment
        label=${s.label(e)}
        .tag=${this.storageTag(e)}
        hint=${t?this.t(t):""}
        .value=${s.rawState(e)?.state??null}
        .options=${a.map(i=>({value:i,label:this.t(`control.opt.${i}`)}))}
        ?disabled=${!s.writable(e)}
        .onSelect=${i=>{this.note(e),this.action(this.controls.selectOption(e,i)).catch(()=>{})}}
      ></mk-segment>
    `}toggle(e,t){const s=this.reader;if(!s.entityId(e))return l;const a=s.rawState(e);return o`
      <mk-toggle
        label=${s.label(e)}
        .tag=${this.storageTag(e)}
        hint=${this.t(t)}
        ?disabled=${s.locked(e)}
        .checked=${a&&a.state!=="unavailable"?a.state==="on":null}
        .onToggle=${i=>{this.note(e),this.action(this.controls.setSwitch(e,i)).catch(()=>{})}}
      ></mk-toggle>
    `}get scheduleRows(){const e=this.reader;return yr.filter(t=>e.entityId(`schedule_${t}_start`)).map(t=>{const s=e.firstKey(ns(t))??`schedule_${t}_mode`,a=e.rawState(`schedule_${t}_enabled`);return{index:t,enabled:a&&a.state!=="unavailable"?a.state==="on":null,start:e.num(`schedule_${t}_start`),end:e.num(`schedule_${t}_end`),power:e.num(s),powerMin:e.attr(s,"min",-2500),powerMax:e.attr(s,"max",2500),powerStep:e.attr(s,"step",1),days:e.attr(`schedule_${t}_days`,"days",null)}})}limitsFloorHint(){const e=re.find(a=>this.reader.entityId(a));if(!e)return l;const t=Number(this.reader.attr(e,"min",0)),s=Number(this.reader.attr(e,"max",0));return!(t>0)||!(s>0)?l:this.t("control.limits_floor",{min:this.fmt.num(t,0),max:this.fmt.num(s,0)})}fwCards(){return this.reader.entityId("user_work_mode")?Ts.map(e=>({...e,keys:e.keys.filter(t=>t!=="custom_fw_work_mode")})):Ts}render(){const e=this.t,t=[...Ss,...re].filter(a=>this.overwritten(a)),s=this.scheduleRows;return o`
      ${t.length?o`<div class="warn-note">
            <b>!</b>
            <span>
              ${e("control.overwritten",{names:t.map(a=>this.reader.label(a)).join(", ")})}
            </span>
          </div>`:l}

      <div class="grid top">
        <div class="panel stack">
          <div class="head"><div class="label">${e("control.power")}</div></div>
          ${Ss.map(a=>this.slider(a))}
          <div class="note">${e("control.power_hint")}</div>
          ${this.externalOn?o`<div class="note">${e("control.external_locked")}</div>`:l}
        </div>

        <div class="panel stack">
          <div class="head"><div class="label">${e("control.limits")}</div></div>
          ${re.map(a=>this.slider(a))} ${this.slider("charge_to_soc")}
          <div class="note">${e("control.limits_hint")} ${this.limitsFloorHint()}</div>
        </div>

        <div class="panel stack">
          <div class="head"><div class="label">${e("control.mode")}</div></div>
          ${this.segment("user_work_mode","control.mode_hint")}
          ${this.segment("force_mode")}
          <div>
            ${this.toggle("backup_function","control.backup_hint")}
            ${this.toggle("rs485_control_mode","control.rs485_hint")}
          </div>
        </div>
      </div>

      ${this.actionError?o`<div class="warn-note sched-error" role="alert">
            <b>!</b><span>${this.actionError}</span>
          </div>`:l}

      ${ut(this,this.fwCards())}

      <div class="grid below">
        <div class="panel stack">
          <div class="head"><div class="label">${e("control.polling")}</div></div>
          ${this.segment("modbus_device_polling")}
          <div class="note">${e("control.polling_hint")}</div>
        </div>
      </div>

      <div class="grid below">
        <div class="panel">
          <div class="head">
            <div class="label">${e("control.schedules")}${this.storageTag("schedule_1_start")}</div>
            <div class="label">${e("control.schedules_axis")}</div>
          </div>
          ${s.length?o`
                <mk-schedule
                  .rows=${s}
                  ?disabled=${this.reader.locked("schedule")}
                  .amPm=${this.fmt.amPm}
                  .labels=${{window:e("control.window"),power:e("control.sched_power"),days:e("control.days"),active:e("control.active")}}
                  .dayLabel=${a=>e(`control.day.${a}`)}
                  .formatNumber=${a=>this.fmt.num(a,0)}
                  .onEnable=${(a,i)=>this.schedule(this.controls.setSwitch(`schedule_${a}_enabled`,i))}
                  .onWindow=${(a,i,r)=>this.schedule(this.controls.setSchedule(`schedule_${a}_start`,{start:i,end:r}))}
                  .onPower=${(a,i)=>this.schedule(this.controls.setNumber(this.reader.firstKey(ns(a))??`schedule_${a}_mode`,i))}
                  .onDays=${(a,i)=>this.schedule(this.controls.setSchedule(`schedule_${a}_start`,{days:i}))}
                ></mk-schedule>
              `:o`<div class="note">${e("control.no_schedules")}</div>`}
          ${this.scheduleError?o`<div class="warn-note sched-error" role="alert">
                <b>!</b><span>${this.scheduleError}</span>
              </div>`:l}
          <div class="note">${e("control.schedules_hint")}</div>
        </div>
      </div>

      ${this.reader.entityId("reset_device")?o`
            <div class="grid below">
              <div class="panel">
                <div class="head"><div class="label">${e("control.device")}</div></div>
                <div class="danger">
                  <button
                    class="action"
                    ?disabled=${!this.reader.writable("reset_device")}
                    @click=${()=>this.confirmReset=!0}
                  >
                    ${e("control.reset")}
                  </button>
                  ${this.storageTag("reset_device")}
                </div>
                <mk-confirm
                  ?open=${this.confirmReset}
                  heading=${e("control.reset_title")}
                  message=${e("control.reset_message")}
                  confirmLabel=${e("control.reset_confirm")}
                  cancelLabel=${e("control.cancel")}
                  .onConfirm=${()=>{this.confirmReset=!1,this.action(this.controls.press("reset_device")).catch(()=>{})}}
                  .onCancel=${()=>this.confirmReset=!1}
                ></mk-confirm>
              </div>
            </div>
          `:l}
    `}};X.styles=[_,It,v`
      .top {
        grid-template-columns: 1fr 1fr 1fr;
      }
      @media (max-width: 1200px) {
        .top {
          grid-template-columns: 1fr;
        }
      }
      .stack > * + * {
        margin-top: 18px;
      }
      .below {
        margin-top: var(--mk-gap);
        grid-template-columns: 1fr;
      }
      .warn-note {
        display: flex;
        gap: 10px;
        align-items: flex-start;
        padding: 10px 13px;
        border: 1px solid var(--mk-warn);
        background: var(--mk-surface-2);
        margin-bottom: var(--mk-gap);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
      }
      .warn-note b {
        color: var(--mk-warn);
        flex: none;
      }
      .sched-error {
        margin: 12px 0 0;
      }
      .danger {
        display: flex;
        gap: 10px;
        align-items: center;
        flex-wrap: wrap;
      }
      button.action {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
      }
      button.action:hover {
        border-color: var(--mk-warn);
        color: var(--mk-warn);
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
    `];vt([h({attribute:!1})],X.prototype,"controls",2);vt([g()],X.prototype,"wrote",2);vt([g()],X.prototype,"confirmReset",2);vt([g()],X.prototype,"scheduleError",2);vt([g()],X.prototype,"actionError",2);X=vt([b("mk-view-control")],X);var Sr=Object.defineProperty,Tr=Object.getOwnPropertyDescriptor,H=(e,t,s,a)=>{for(var i=a>1?void 0:a?Tr(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Sr(t,s,i),i};const Pr="https://github.com/sphings79/marstek-modbus-suite/blob/main/docs",Er={0:"system",1:"control",2:"control",3:"solar",4:"system",5:"system",6:"system",7:"control",8:"solar",9:"control",10:"control",11:"control",12:"control",13:"control",14:"control",15:"control",16:"packs",17:"control",18:"control",19:"system",20:"packs",21:"control"},ne=32,Ps=24,Cr={1:"Venus D",2:"Venus A",3:"Venus E v3",4:"Venus E v1/v2"};let L=class extends ${constructor(){super(...arguments),this.language="en",this.tabs=[],this.info=null,this.failed=!1,this.loadedFor=""}updated(){this.hass&&this.deviceId&&this.loadedFor!==this.deviceId&&this.load()}async load(){const e=this.deviceId;this.loadedFor=e,this.info=null,this.failed=!1;try{const t=await this.hass.callWS({type:"marstek_modbus_suite/custom_fw/info",device_id:e});this.loadedFor===e&&(this.info=t)}catch{this.loadedFor===e&&(this.failed=!0)}}card(e,t){return o`<div class="panel">
      <div class="head"><div class="label">${e}</div></div>
      ${t}
    </div>`}line(e,t,s=!1){return o`<div class="row">
      ${typeof e=="string"?o`<span>${e}</span>`:e}<span class="v ${s?"warn":""}">${t}</span>
    </div>`}render(){return o`${this.body()}
      ${this.isStock()?o`<button class="hide" type="button" @click=${()=>this.onHide()}>
            ${this.t("fwinfo.hide")}
          </button>`:l}`}isStock(){const e=this.info;return!e||e.paused||e.block?!1:!this.isOlderBuild(e.control??0)}isOlderBuild(e){return e>=900&&e<=999||e>=9e3&&e<=9998}body(){const e=this.t,t=e("fwinfo.title"),s=n=>o`<div class="cards">${n} ${this.links()}</div>`,a=n=>s(this.card(t,o`<div class="note">${e(n)}</div>`));if(this.failed)return a("fwinfo.failed");const i=this.info;if(!i)return a("fwinfo.loading");if(i.paused)return a("fwinfo.paused");const r=i.block;if(!r){const n=i.control??0,c=this.isOlderBuild(n);return s(this.card(t,c?o`${this.line(e("fwinfo.version"),this.fmt.version(String(n)))}
                <div class="note">${e("fwinfo.older")}</div>`:o`<div class="note">${e("fwinfo.none")}</div>
                <div class="note">${e("fwinfo.risk")}</div>`))}return o`
      <div class="cards">
      ${this.card(t,o`
          ${this.line(e("fwinfo.project"),i.project?o`<a href=${i.project.url} target="_blank" rel="noopener noreferrer"
                  >${i.project.name}</a
                >`:e("fwinfo.unknown_project",{id:r.project}))}
          ${this.line(e("fwinfo.build"),this.fmt.version(String(r.build)))}
          ${this.line(e("fwinfo.model"),Cr[r.model]??r.model,!i.model_matches)}
          ${this.line(e("fwinfo.stock_base"),r.stock_base)}
          ${i.model_matches?l:o`<div class="note warn">${e("fwinfo.wrong_model")}</div>`}
          ${i.released===!1&&i.model_matches?o`<div class="note warn">${e("fwinfo.locked")}</div>`:l}
        `)}
      ${this.card(e("fwinfo.versions"),this.versions(i))} ${this.links()}
      </div>
      ${this.card(e("fwinfo.features"),o`<div class="features">${this.features(r.features)}</div>`)}
    `}versions(e){const t=this.t,s=(e.versions??[]).map(a=>{const i=[...new Set(a.installed.map(n=>n===null?"?":this.fmt.version(String(n))))].join(", ")||"?",r=a.ok===!1?t("fwinfo.too_old",{min:this.fmt.version(String(a.minimum??""))}):a.ok===null?"":"✓";return this.line(a.part.toUpperCase(),`${i} ${r}`.trim(),a.ok===!1)});return e.listed||s.push(o`<div class="note">${t("fwinfo.unlisted")}</div>`),s}features(e){return[...[...Array(ne).keys()],...e.filter(a=>a>=ne)].sort((a,i)=>+(i===Ps)-+(a===Ps)).map(a=>{const i=e.includes(a),r=Er[a],n=a<ne?this.t(`fwinfo.feature.${a}`):this.t("fwinfo.feature.other",{bit:a}),c=this.t(i?"fwinfo.included":"fwinfo.missing");return this.line(o`<span class="feature"
          ><span class="mark ${i?"yes":"no"}" role="img" aria-label=${c} title=${c}
            >${i?"✓":"✗"}</span
          >${n}</span
        >`,i&&r&&this.tabs.includes(r)?o`<button type="button" @click=${()=>this.onOpen(r)}>
              ${this.t(`tab.${r}`)}
            </button>`:l)})}links(){const e=this.language.startsWith("de")?".de.md":".md",t=(s,a)=>o`<li>
        <a href="${Pr}/${s}${e}" target="_blank" rel="noopener noreferrer"
          >${this.t(a)}</a
        >
      </li>`;return this.card(this.t("fwinfo.links"),o`<ul class="links">
        ${t("custom-firmware","fwinfo.link_list")}
        ${t("custom-fw-interface","fwinfo.link_guide")}
      </ul>`)}};L.styles=[_,v`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--mk-gap);
      }
      /* Project, versions and links side by side where there is room. */
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
        gap: var(--mk-gap);
        align-items: stretch;
      }
      .features {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr));
        column-gap: 28px;
      }
      .features .row {
        flex-wrap: nowrap;
        align-items: center;
        min-height: 34px;
      }
      .features button {
        font-size: 12.5px;
        padding: 2px 8px;
      }
      /* A wrapped name stays clear of its mark. */
      .feature {
        padding-left: 1.6em;
        text-indent: -1.6em;
      }
      .mark {
        text-indent: 0;
        display: inline-block;
        width: 1.6em;
        font-weight: 700;
      }
      .mark.yes {
        color: var(--mk-ok);
      }
      .mark.no {
        color: var(--mk-crit);
      }
      .row {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px 12px;
        padding: 6px 0;
        border-bottom: 1px solid var(--mk-line);
      }
      .row .v {
        font-weight: 600;
      }
      .warn {
        color: var(--mk-warn);
      }
      a {
        color: var(--mk-accent);
      }
      ul.links {
        margin: 10px 0 0;
        padding-left: 18px;
        line-height: 1.9;
      }
      button {
        font: inherit;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
        padding: 4px 10px;
      }
      button:hover {
        color: var(--mk-fg);
        border-color: var(--mk-fg-2);
      }
      button.hide {
        padding: 9px 14px;
        align-self: flex-start;
      }
    `];H([h({attribute:!1})],L.prototype,"hass",2);H([h({attribute:!1})],L.prototype,"deviceId",2);H([h({attribute:!1})],L.prototype,"language",2);H([h({attribute:!1})],L.prototype,"tabs",2);H([h({attribute:!1})],L.prototype,"onOpen",2);H([h({attribute:!1})],L.prototype,"onHide",2);H([g()],L.prototype,"info",2);H([g()],L.prototype,"failed",2);L=H([b("mk-view-customfw")],L);var Ar=Object.defineProperty,Or=Object.getOwnPropertyDescriptor,Ft=(e,t,s,a)=>{for(var i=a>1?void 0:a?Or(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Ar(t,s,i),i};const Mr=30,Nr=["alarm_status","fault_status","fault_status_low","fault_status_2_low","mppt_error"],Es=["max_cell_temperature",...Yt,...Fs];let nt=class extends k{constructor(){super(...arguments),this.readers=[]}render(){const e=this.readers;return e.length?o`
      <div class="cards n${e.length}">
        ${e.map(t=>this.card({reader:t,status:this.statusOf(t)}))}
      </div>
    `:o`<div class="panel"><div class="note">${this.t("overview.empty")}</div></div>`}statusOf(e){const t=e.rawState("modbus_connection")?.attributes.health;if(t==="offline")return"offline";for(const s of Nr){const a=e.code(s);if(!a)continue;if(s==="alarm_status"&&!e.isLegacyE()?a-a%2:a)return"crit"}return e.code("mppt_warning")||e.isOn("bms_lock_active")||t==="degraded"?"warn":"ok"}card(e){const{reader:t,status:s}=e,a=this.fmt,i=this.t,r=t.num("battery_soc"),n=t.num("battery_power"),c=n!==null&&Math.abs(n)>Mr,p=c&&n<0,d=t.firstKey(Is),m=s==="offline"?i("overview.status.offline"):t.inverterState(i),f=t.sum(["mppt1_power","mppt2_power","mppt3_power","mppt4_power"]),u=Es.map(S=>t.num(S)).filter(S=>S!==null),w=t.unit(t.firstKey(Es)??"")||"°C";return o`
      <button
        class="panel card"
        title=${i("overview.open")}
        @click=${()=>this.onOpen(t.deviceId)}
      >
        <div class="top">
          <span class="name">${t.name}</span>
          ${d&&t.str(d)?o`<span class="model">${t.str(d)}</span>`:l}
          <i class="dot ${s}" title=${i(`overview.status.${s}`)}></i>
        </div>

        <div class="soc">
          ${a.num(r,0)}<span class="pct">%</span>
          <span
            class="flow ${c?"":"rest"}"
            style=${c?`color: var(${p?"--mk-magenta":"--mk-accent"})`:""}
          >
            ${c?p?"▼":"▲":"•"}
            ${a.num(n===null?null:Math.abs(n),0)} W
          </span>
        </div>
        <div class="track"><i style="width:${r===null?0:Math.min(100,Math.max(0,r))}%"></i></div>

        ${m?o`<div class="state">${m}</div>`:l}
        ${this.row(t.label("ac_power"),t.num("ac_power"),0,"W")}
        ${f===null?l:this.row(i("core.mppt_total"),f,0,"W")}
        ${u.length?this.row(i("overview.temp_max"),Math.max(...u),1,w):l}
      </button>
    `}row(e,t,s,a){return t===null?l:o`
      <div class="kv">
        <span>${e}</span>
        <b>${this.fmt.num(t,s)} ${a}</b>
      </div>
    `}};nt.styles=[_,v`
      .cards {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--mk-gap);
      }
      .cards.n1 {
        grid-template-columns: minmax(0, 1fr);
      }
      @media (max-width: 700px) {
        .cards {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      button.card {
        display: block;
        width: 100%;
        text-align: left;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      button.card:hover {
        border-color: var(--mk-fg-2);
      }
      button.card:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }

      .top {
        display: flex;
        align-items: baseline;
        gap: 10px;
        margin-bottom: 12px;
      }
      .name {
        flex: 1 1 auto;
        min-width: 0;
        font-family: var(--mk-mono);
        font-size: 14.5px;
        font-weight: 600;
        letter-spacing: 0.04em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .model {
        font-family: var(--mk-mono);
        font-size: 11.5px;
        color: var(--mk-dim);
        letter-spacing: 0.08em;
      }
      .dot {
        flex: none;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--mk-dim);
        align-self: center;
      }
      .dot.ok {
        background: var(--mk-ok);
      }
      .dot.warn {
        background: var(--mk-warn);
      }
      .dot.crit {
        background: var(--mk-crit);
      }

      .soc {
        display: flex;
        align-items: baseline;
        gap: 6px;
        font-family: var(--mk-mono);
        font-size: 34px;
        font-weight: 600;
        letter-spacing: -0.02em;
      }
      .soc .pct {
        font-size: 14px;
        color: var(--mk-dim);
        font-weight: 400;
      }
      .soc .flow {
        margin-left: auto;
        font-size: 20px;
      }
      .soc .flow.rest {
        color: var(--mk-dim);
      }
      .track {
        height: 5px;
        margin: 8px 0 12px;
        background: var(--mk-track);
      }
      .track i {
        display: block;
        height: 100%;
        background: var(--mk-accent);
      }
      .state {
        margin-bottom: 8px;
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg-2);
      }
    `];Ft([h({attribute:!1})],nt.prototype,"readers",2);Ft([h({attribute:!1})],nt.prototype,"fmt",2);Ft([h({attribute:!1})],nt.prototype,"t",2);Ft([h({attribute:!1})],nt.prototype,"onOpen",2);nt=Ft([b("mk-view-overview")],nt);const xe=[{id:"reactor",name:"Reactor",dark:{bg:"#05090f",surface:"#0b131d","surface-2":"#101b28",inset:"#0d1723",line:"#1b2b3d","line-soft":"#152435",fg:"#dff2f6","fg-2":"#bcd2dc",dim:"#98b2bf",accent:"#2ae6dc","accent-deep":"#1b8fd6","accent-wash":"#0e2b30",magenta:"#ff3ea5","magenta-wash":"#2a0d1e",ok:"#35d67a",warn:"#ffb020",crit:"#ff4d5e",track:"#132434","on-accent":"#04141a"},light:{bg:"#eef2f6",surface:"#ffffff","surface-2":"#f6f9fb",inset:"#e8eef3",line:"#cbd8e2","line-soft":"#dfe7ee",fg:"#0c1a24","fg-2":"#3a5162",dim:"#5b7484",accent:"#0c847e","accent-deep":"#0f5f8c","accent-wash":"#d9f0ee",magenta:"#b4176e","magenta-wash":"#fbe4f0",ok:"#0f7a44",warn:"#8a5804",crit:"#b52436",track:"#dae3ea","on-accent":"#ffffff"}},{id:"cockpit",name:"Cockpit",dark:{bg:"#0a0704",surface:"#14100a","surface-2":"#1c1710",inset:"#17120b",line:"#35291a","line-soft":"#281f14",fg:"#f5e8d2","fg-2":"#dac7aa",dim:"#baa88d",accent:"#ffb020","accent-deep":"#d2690c","accent-wash":"#33220a",magenta:"#ff5f3a","magenta-wash":"#331309",ok:"#9ecb3a",warn:"#ffd54a",crit:"#ff4a3d",track:"#241c11","on-accent":"#1a1000"},light:{bg:"#f5f0e6",surface:"#fffdf8","surface-2":"#faf5ea",inset:"#efe7d6",line:"#d9cdb4","line-soft":"#e8dfcc",fg:"#201705","fg-2":"#5b4a2d",dim:"#7d6a48",accent:"#a35c00","accent-deep":"#7c3d05","accent-wash":"#f6e6c8",magenta:"#b53a17","magenta-wash":"#fadfd6",ok:"#4d6b12",warn:"#8a5804",crit:"#b02a20",track:"#e3d8c2","on-accent":"#fffdf8"}},{id:"verdant",name:"Verdant",dark:{bg:"#040b07",surface:"#0a150f","surface-2":"#0f1d16",inset:"#0c1811",line:"#1c3226","line-soft":"#152920",fg:"#ddf5e5","fg-2":"#b9d8c5",dim:"#97b7a5",accent:"#7ee787","accent-deep":"#26a269","accent-wash":"#0f2b1c",magenta:"#3ddbd9","magenta-wash":"#0a2a2c",ok:"#7ee787",warn:"#ffc94a",crit:"#ff5f6d",track:"#12281c","on-accent":"#04140a"},light:{bg:"#eef4ef",surface:"#ffffff","surface-2":"#f5faf6",inset:"#e6efe8",line:"#c7d9cc","line-soft":"#dbe8de",fg:"#0a1a10","fg-2":"#385643",dim:"#5a7864",accent:"#1a7f4b","accent-deep":"#115e37","accent-wash":"#d7f0e0",magenta:"#0d7d7b","magenta-wash":"#d4f0ef",ok:"#1a7f4b",warn:"#8a5804",crit:"#b52436",track:"#d9e5db","on-accent":"#ffffff"}},{id:"plasma",name:"Plasma",dark:{bg:"#07050f",surface:"#110d1e","surface-2":"#191330",inset:"#140f26",line:"#2c2350","line-soft":"#211a3e",fg:"#eae4ff","fg-2":"#ccc3ea",dim:"#aaa0cf",accent:"#a06bff","accent-deep":"#5b3ed6","accent-wash":"#22164a",magenta:"#ff5bc8","magenta-wash":"#2e0f2a",ok:"#4ddba0",warn:"#ffc046",crit:"#ff5470",track:"#1c1638","on-accent":"#0b0618"},light:{bg:"#f1eef8",surface:"#ffffff","surface-2":"#f8f5fd",inset:"#ebe6f6",line:"#d2c8e8","line-soft":"#e2dbf1",fg:"#150c28","fg-2":"#47395f",dim:"#6b5c88",accent:"#6b2fd0","accent-deep":"#4a1aa8","accent-wash":"#e7dbfb",magenta:"#b81f86","magenta-wash":"#fbdcf0",ok:"#0f7a52",warn:"#8a5804",crit:"#b52440",track:"#e0d8f0","on-accent":"#ffffff"}},{id:"ember",name:"Ember",dark:{bg:"#0a0605",surface:"#150e0b","surface-2":"#1e1511",inset:"#191110",line:"#38231b","line-soft":"#2a1a15",fg:"#f7e6dd","fg-2":"#ddc3b6",dim:"#bda296",accent:"#ff6b3d","accent-deep":"#c22f1e","accent-wash":"#331408",magenta:"#ffc247","magenta-wash":"#2e2209",ok:"#58c98a",warn:"#ffc247",crit:"#ff3b30",track:"#251712","on-accent":"#190802"},light:{bg:"#f6f0ec",surface:"#ffffff","surface-2":"#fbf5f1",inset:"#efe4dd",line:"#ddc9bd","line-soft":"#ebdcd3",fg:"#22110a","fg-2":"#5e4235",dim:"#7f6153",accent:"#c1401b","accent-deep":"#922b12","accent-wash":"#fadfd3",magenta:"#8a6206","magenta-wash":"#f7e9c9",ok:"#0f7a44",warn:"#8a5804",crit:"#b52436",track:"#e6d6cb","on-accent":"#ffffff"}},{id:"glacier",name:"Glacier",dark:{bg:"#060a10",surface:"#0d141d","surface-2":"#131d29",inset:"#101825",line:"#223549","line-soft":"#1a2b3c",fg:"#e4eef8","fg-2":"#c2d2e1",dim:"#9fb3c5",accent:"#63b3ff","accent-deep":"#2f6fd0","accent-wash":"#112a45",magenta:"#9fd8e8","magenta-wash":"#10262e",ok:"#4fd1a5",warn:"#ffcb5c",crit:"#ff6b7d",track:"#16232f","on-accent":"#04101d"},light:{bg:"#eef2f7",surface:"#ffffff","surface-2":"#f6f9fc",inset:"#e7edf4",line:"#c8d5e3","line-soft":"#dde5ee",fg:"#0b1622","fg-2":"#3c5064",dim:"#5f7488",accent:"#1462b8","accent-deep":"#0c4383","accent-wash":"#d9e9fb",magenta:"#2a7f96","magenta-wash":"#d6eef4",ok:"#0f7a52",warn:"#8a5804",crit:"#b52440",track:"#dbe4ee","on-accent":"#ffffff"}},{id:"ha",name:"Home Assistant",dark:{bg:"var(--primary-background-color, #05090f)",surface:"var(--card-background-color, #0b131d)","surface-2":"var(--secondary-background-color, #101b28)",inset:"var(--secondary-background-color, #0d1723)",line:"var(--divider-color, #1b2b3d)","line-soft":"var(--divider-color, #152435)",fg:"var(--primary-text-color, #dff2f6)","fg-2":"var(--secondary-text-color, #9fb8c6)",dim:"var(--secondary-text-color, #5d7d92)",accent:"var(--primary-color, #2ae6dc)","accent-deep":"var(--dark-primary-color, #1b8fd6)","accent-wash":"var(--secondary-background-color, #0e2b30)",magenta:"var(--accent-color, #ff3ea5)","magenta-wash":"var(--secondary-background-color, #2a0d1e)",ok:"var(--success-color, #35d67a)",warn:"var(--warning-color, #ffb020)",crit:"var(--error-color, #ff4d5e)",track:"var(--divider-color, #132434)","on-accent":"var(--text-primary-color, #04141a)"}}],ea="reactor";function Ue(e){return xe.find(t=>t.id===e)??xe[0]}function Cs(e){return!Ue(e).light}function Rr(e,t,s){const a=Ue(t),i=s&&a.light||a.dark,r=a.id===ea;for(const[n,c]of Object.entries(i)){const p=`--mk-${n}`;r?e.style.removeProperty(p):e.style.setProperty(p,c)}}const je=4,sa=90,aa=150,ia=5,Ht=1200,ht=20,Nt={fontScale:100,maxWidth:"full"},M={scheme:ea,mode:"auto",font:Ea,startTab:"last",hiddenTabs:[],extraDigits:!1,spreadWarn:Lt,spreadCrit:ze,startDevice:"last",overviewSlots:[]},Dr="marstek-panel.settings",Ve="marstek-panel.local",Lr="marstek_modbus_suite/settings/get",Wr="marstek_modbus_suite/settings/set";function Be(e){if(!e||typeof e!="object")return{...M};const t=e;return{scheme:typeof t.scheme=="string"&&Ue(t.scheme).id===t.scheme?t.scheme:M.scheme,mode:t.mode==="dark"||t.mode==="light"||t.mode==="auto"?t.mode:M.mode,font:Ls.find(s=>s===t.font)??M.font,startTab:typeof t.startTab=="string"?t.startTab:M.startTab,hiddenTabs:Array.isArray(t.hiddenTabs)?t.hiddenTabs.filter(s=>typeof s=="string"):[],extraDigits:t.extraDigits===!0,...Ir(t.spreadWarn,t.spreadCrit),startDevice:typeof t.startDevice=="string"&&t.startDevice?t.startDevice:M.startDevice,overviewSlots:Array.isArray(t.overviewSlots)?t.overviewSlots.filter(s=>typeof s=="string").slice(0,je):[]}}function Ir(e,t){const s=(r,n)=>typeof r=="number"&&Number.isFinite(r)?Math.min(me,Math.max(pe,Math.round(r))):n,a=s(e,M.spreadWarn),i=s(t,M.spreadCrit);return i<a?{spreadWarn:a,spreadCrit:a}:{spreadWarn:a,spreadCrit:i}}function Fr(e){return JSON.stringify(e,null,2)}function zr(e){let t;try{t=JSON.parse(e)}catch{return null}return!t||typeof t!="object"||Array.isArray(t)?null:Be(t)}function Ur(e,t,s,a){const i=Math.round(e/a)*a;return Math.min(s,Math.max(t,i))}function jr(e){if(!e||typeof e!="object")return{...Nt};const t=e,s=t.maxWidth;return{fontScale:typeof t.fontScale=="number"&&Number.isFinite(t.fontScale)?Ur(t.fontScale,sa,aa,ia):Nt.fontScale,maxWidth:typeof s=="number"&&Number.isFinite(s)&&s>=Ht?Math.round(s/ht)*ht:"full"}}function Vr(){try{const e=localStorage.getItem(Ve);return e?jr(JSON.parse(e)):{...Nt}}catch{return{...Nt}}}function Br(e){try{localStorage.setItem(Ve,JSON.stringify(e))}catch{}}function Hr(){try{localStorage.removeItem(Ve)}catch{}}async function Kr(e){try{const t=await e.callWS({type:Lr});if(!t||Object.keys(t).length===0){const s=Gr();return s?(await Se(e,s),s):{...M}}return Be(t)}catch{return null}}async function Se(e,t){try{await e.callWS({type:Wr,settings:t})}catch{}}function Gr(){try{const e=localStorage.getItem(Dr);return e?Be(JSON.parse(e)):null}catch{return null}}var Yr=Object.defineProperty,qr=Object.getOwnPropertyDescriptor,E=(e,t,s,a)=>{for(var i=a>1?void 0:a?qr(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Yr(t,s,i),i};let x=class extends k{constructor(){super(...arguments),this.tabs=[],this.devices=[],this.offline=!1,this.light=!1,this.transferOpen=!1,this.transferText="",this.transferBad=!1}render(){const e=this.t,t=this.settings,s=Cs(t.scheme);return o`
      <div class="grid top">
        <div class="panel">
          <div class="head"><div class="label">${e("settings.scheme")}</div></div>
          <div class="schemes">
            ${xe.map(a=>this.schemeCard(a.id,a.name,this.light&&a.light||a.dark))}
          </div>
          <div class="note">${e("settings.scheme_hint")}</div>
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("settings.appearance")}</div></div>

          <div class="field">
            <span class="label">${e("settings.mode")}</span>
            ${this.choices([["auto",e("settings.mode.auto")],["dark",e("settings.mode.dark")],["light",e("settings.mode.light")]],t.mode,a=>this.onChange({mode:a}),s)}
            ${s?o`<div class="note">${e("settings.mode_ha")}</div>`:l}
          </div>

          <div class="field">
            <span class="label">${e("settings.font")}</span>
            <div class="choices">
              ${Ls.map(a=>o`<button
                  type="button"
                  style="font-family: ${Me[a]}"
                  aria-pressed=${t.font===a}
                  @click=${()=>this.onChange({font:a})}
                >
                  ${e(`settings.font.${a}`)}
                </button>`)}
            </div>
          </div>

          <div class="field">
            <span class="label">${e("settings.digits")}</span>
            ${this.choices([[!1,e("settings.digits.normal")],[!0,e("settings.digits.more")]],t.extraDigits,a=>this.onChange({extraDigits:a}))}
          </div>

          <div class="field">
            <span class="label">${e("settings.scale")}</span>
            <div class="slider">
              <input
                type="range"
                min=${sa}
                max=${aa}
                step=${ia}
                .value=${String(this.local.fontScale)}
                aria-label=${e("settings.scale")}
                @input=${a=>this.onChangeLocal({fontScale:Number(a.target.value)})}
              />
              <span class="readout">${this.local.fontScale} %</span>
            </div>
          </div>

          <div class="field">
            <span class="label">${e("settings.width")}</span>
            <div class="slider">
              <input
                type="range"
                min=${Ht}
                max=${this.widthMax()}
                step=${ht}
                .value=${String(this.widthValue())}
                aria-label=${e("settings.width")}
                @input=${a=>this.pickWidth(a)}
              />
              <span class="readout">
                ${this.local.maxWidth==="full"?e("settings.width.full"):`${this.local.maxWidth} px`}
              </span>
            </div>
            <div class="note">${e("settings.screen_hint")}</div>
          </div>
        </div>
      </div>

      <div class="grid below">
        <div class="panel">
          <div class="head"><div class="label">${e("settings.spread")}</div></div>

          <div class="note">${e("settings.spread_hint")}</div>

          <div class="field">
            <span class="label">${e("settings.spread_warn")}</span>
            <div class="slider">
              <input
                type="range"
                min=${pe}
                max=${me}
                step=${ps}
                .value=${String(t.spreadWarn)}
                aria-label=${e("settings.spread_warn")}
                @input=${a=>this.pickSpread("spreadWarn",Number(a.target.value))}
              />
              <span class="readout">${t.spreadWarn} %</span>
            </div>
          </div>

          <div class="field">
            <span class="label">${e("settings.spread_crit")}</span>
            <div class="slider">
              <input
                type="range"
                min=${pe}
                max=${me}
                step=${ps}
                .value=${String(t.spreadCrit)}
                aria-label=${e("settings.spread_crit")}
                @input=${a=>this.pickSpread("spreadCrit",Number(a.target.value))}
              />
              <span class="readout">${t.spreadCrit} %</span>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("settings.start_tab")}</div></div>
          ${this.choices([["last",e("settings.start_tab.last")],...this.tabs.filter(a=>a.available&&!t.hiddenTabs.includes(a.id)).map(a=>[a.id,a.label])],t.startTab,a=>this.onChange({startTab:a}),!1,!0)}
          <div class="note">${e("settings.start_tab_hint")}</div>
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("settings.tabs")}</div></div>
          ${this.tabs.map(a=>this.tabRow(a))}
          <div class="note">${e("settings.tabs_hint")}</div>
        </div>
      </div>

      ${this.devices.length>1?this.batteryPanels():l}

      <div class="grid below" style="grid-template-columns: 1fr">
        <div class="panel">
          <div class="head"><div class="label">${e("settings.storage")}</div></div>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
            <button class="action" @click=${()=>this.onReset()}>
              ${e("settings.reset")}
            </button>
            <button
              class="action"
              aria-expanded=${this.transferOpen}
              @click=${()=>this.toggleTransfer()}
            >
              ${e("settings.transfer")}
            </button>
            <span class="note" style="margin:0">${e("settings.storage_hint")}</span>
          </div>
          ${this.offline?o`<div class="note crit">${e("settings.offline")}</div>`:l}
          ${this.transferOpen?this.transfer():l}
        </div>
      </div>
    `}batteryPanels(){const e=this.t,t=this.settings,s=Array.from({length:je},(a,i)=>t.overviewSlots[i]??"");return o`
      <div class="grid below">
        <div class="panel">
          <div class="head"><div class="label">${e("settings.start_device")}</div></div>
          ${this.choices([["last",e("settings.start_device.last")],...this.devices.map(a=>[a.id,a.name])],this.devices.some(a=>a.id===t.startDevice)?t.startDevice:"last",a=>this.onChange({startDevice:a}),!1,!0)}
          <div class="note">${e("settings.start_device_hint")}</div>
        </div>

        <div class="panel">
          <div class="head"><div class="label">${e("settings.slots")}</div></div>
          ${s.map((a,i)=>o`
              <div class="field">
                <span class="label">${e("settings.slot",{n:i+1})}</span>
                <select
                  aria-label=${e("settings.slot",{n:i+1})}
                  @change=${r=>this.pickSlot(s,i,r.target.value)}
                >
                  <option value="" ?selected=${a===""}>${e("settings.slot.none")}</option>
                  ${this.devices.map(r=>o`
                      <option value=${r.id} ?selected=${r.id===a}>${r.name}</option>
                    `)}
                </select>
              </div>
            `)}
          <div class="note">${e("settings.slots_hint")}</div>
        </div>
      </div>
    `}pickSlot(e,t,s){const a=e.map((i,r)=>s&&r!==t&&i===s?"":i);a[t]=s,this.onChange({overviewSlots:a})}transfer(){const e=this.t;return o`
      <div class="transfer">
        <textarea
          class=${this.transferBad?"bad":""}
          aria-label=${e("settings.transfer")}
          .value=${this.transferText}
          @input=${t=>{this.transferText=t.target.value,this.transferBad=!1}}
        ></textarea>
        <div class="row">
          <button class="action" @click=${()=>this.applyTransfer()}>
            ${e("settings.import")}
          </button>
          <button class="action" @click=${()=>this.resetTransfer()}>
            ${e("settings.export_again")}
          </button>
          ${this.transferBad?o`<span class="bad-note">${e("settings.transfer_bad")}</span>`:o`<span class="note" style="margin:0">${e("settings.transfer_hint")}</span>`}
        </div>
      </div>
    `}toggleTransfer(){this.transferOpen=!this.transferOpen,this.transferOpen&&this.resetTransfer()}resetTransfer(){this.transferText=Fr(this.settings),this.transferBad=!1}applyTransfer(){const e=zr(this.transferText);if(!e){this.transferBad=!0;return}this.transferBad=!1,this.onChange(e)}schemeCard(e,t,s){const a=this.settings.scheme===e;return o`
      <button
        class="scheme"
        aria-pressed=${a}
        @click=${()=>this.onChange({scheme:e})}
      >
        <div class="preview" style="background:${s.bg}">
          <div class="bar">
            <span class="pill" style="background:${s.accent}"></span>
            <span class="pill" style="background:${s.magenta}"></span>
            <span class="dot" style="background:${s.ok}"></span>
            <span class="dot" style="background:${s.warn}"></span>
            <span class="dot" style="background:${s.crit}"></span>
          </div>
          <div
            class="card"
            style="background:${s.surface};border-color:${s.line}"
          >
            <div class="rule" style="background:${s.fg}"></div>
            <div class="rule short" style="background:${s.dim}"></div>
          </div>
        </div>
        <span class="scheme-name">
          ${t}
          ${Cs(e)?o`<small>${this.t("settings.scheme_theme")}</small>`:l}
        </span>
      </button>
    `}widthMax(){const e=Math.max(Ht+ht,window.innerWidth);return Math.ceil(e/ht)*ht}widthValue(){const e=this.widthMax();return this.local.maxWidth==="full"?e:Math.min(e,Math.max(Ht,this.local.maxWidth))}pickSpread(e,t){const{spreadWarn:s,spreadCrit:a}=this.settings;e==="spreadWarn"?this.onChange({spreadWarn:t,spreadCrit:Math.max(a,t)}):this.onChange({spreadCrit:t,spreadWarn:Math.min(s,t)})}pickWidth(e){const t=Number(e.target.value);this.onChangeLocal({maxWidth:t>=this.widthMax()?"full":t})}choices(e,t,s,a=!1,i=!1){return o`
      <div class="choices ${i?"packed":""}">
        ${e.map(([r,n])=>o`
            <button
              aria-pressed=${r===t}
              ?disabled=${a}
              @click=${()=>s(r)}
            >
              ${n}
            </button>
          `)}
      </div>
    `}tabRow(e){const t=this.settings.hiddenTabs.includes(e.id),s=e.id==="core",a=`tab-${e.id}`;return o`
      <div class="tab-row ${e.available?"":"gone"}">
        <input
          type="checkbox"
          id=${a}
          .checked=${e.available&&!t}
          ?disabled=${!e.available||s}
          @change=${i=>this.setHidden(e.id,!i.target.checked)}
        />
        <label for=${a}>${e.label}</label>
        ${e.available?s?o`<span class="why">${this.t("settings.always")}</span>`:l:o`<span class="why">${this.t(`settings.unavail.${e.id}`)}</span>`}
      </div>
    `}setHidden(e,t){const s=this.settings.hiddenTabs.filter(a=>a!==e);this.onChange({hiddenTabs:t?[...s,e]:s})}};x.styles=[_,v`
      .grid.top {
        grid-template-columns: 2fr 1fr;
      }
      @media (max-width: 1100px) {
        .grid.top {
          grid-template-columns: 1fr;
        }
      }
      .below {
        margin-top: var(--mk-gap);
        grid-template-columns: 1fr 1fr;
      }
      @media (max-width: 900px) {
        .below {
          grid-template-columns: 1fr;
        }
      }

      /* ---- scheme picker ---- */
      .schemes {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
        gap: 10px;
      }
      button.scheme {
        display: block;
        width: 100%;
        padding: 0;
        text-align: left;
        border: 1px solid var(--mk-line);
        background: none;
        cursor: pointer;
        font: inherit;
      }
      button.scheme:hover {
        border-color: var(--mk-fg-2);
      }
      button.scheme[aria-pressed="true"] {
        border-color: var(--mk-accent);
        box-shadow: 0 0 0 1px var(--mk-accent);
      }
      button.scheme:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      /* The preview paints itself in the scheme it offers, so the swatch is
         the scheme rather than a description of it. */
      .preview {
        padding: 11px 12px 12px;
      }
      .preview .bar {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-bottom: 9px;
      }
      .preview .pill {
        height: 5px;
        flex: 1;
      }
      .preview .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        flex: none;
      }
      .preview .card {
        border: 1px solid;
        padding: 7px 8px;
      }
      .preview .rule {
        height: 4px;
        margin-bottom: 5px;
      }
      .preview .rule.short {
        width: 55%;
        margin-bottom: 0;
      }
      .scheme-name {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 8px;
        font-family: var(--mk-mono);
        font-size: 12.5px;
        padding: 7px 10px;
        border-top: 1px solid var(--mk-line);
        color: var(--mk-fg-2);
        background: var(--mk-surface);
      }
      button.scheme[aria-pressed="true"] .scheme-name {
        color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      .scheme-name small {
        font-size: 11px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--mk-dim);
      }

      /* ---- option rows ---- */
      .field + .field {
        margin-top: 16px;
      }
      .field > .label {
        display: block;
        margin-bottom: 7px;
      }
      .choices {
        display: flex;
        flex-wrap: wrap;
        gap: 1px;
        background: var(--mk-line);
        border: 1px solid var(--mk-line);
      }
      /* Two or three options share the row; a long list packs instead of
         stretching one stray button across the full width. */
      .choices button {
        flex: 1 1 auto;
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.08em;
        padding: 8px 11px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 0;
        cursor: pointer;
        white-space: nowrap;
      }
      .choices button:hover {
        color: var(--mk-fg);
      }
      .choices button[aria-pressed="true"] {
        color: var(--mk-on-accent);
        background: var(--mk-accent);
      }
      .choices button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: -2px;
      }
      /* A long list becomes separate chips. Kept as one strip, the row's own
         background would show through the space the last button does not fill
         and read as an extra, empty option. */
      .choices.packed {
        background: none;
        border: 0;
        gap: 6px;
      }
      .choices.packed button {
        flex: 0 0 auto;
        border: 1px solid var(--mk-line);
      }

      /* ---- sliders ---- */
      .slider {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .slider input {
        flex: 1 1 auto;
        min-width: 0;
        height: 4px;
        margin: 0;
        appearance: none;
        background: var(--mk-track);
        border: 0;
        cursor: pointer;
      }
      .slider input::-webkit-slider-thumb {
        appearance: none;
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background: var(--mk-accent);
        border: 0;
        cursor: pointer;
      }
      .slider input::-moz-range-thumb {
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background: var(--mk-accent);
        border: 0;
        cursor: pointer;
      }
      .slider input:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 4px;
      }
      /* The readout sits in a fixed box so the slider does not shift under
         the pointer as the number gains or loses a digit. */
      .slider .readout {
        flex: 0 0 auto;
        min-width: 9ch;
        text-align: right;
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg);
      }
      .choices button:disabled {
        opacity: 0.4;
        cursor: default;
      }

      /* ---- tab list ---- */
      .tab-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 0;
        border-bottom: 1px dashed var(--mk-line-soft);
      }
      .tab-row:last-of-type {
        border-bottom: 0;
      }
      .tab-row.gone {
        opacity: 0.45;
      }
      .tab-row label {
        font-family: var(--mk-mono);
        font-size: 13px;
        cursor: pointer;
      }
      .tab-row.gone label {
        cursor: default;
      }
      .tab-row .why {
        margin-left: auto;
        font-family: var(--mk-mono);
        font-size: 11.5px;
        color: var(--mk-dim);
        text-align: right;
      }
      input[type="checkbox"] {
        accent-color: var(--mk-accent);
        width: 15px;
        height: 15px;
        flex: none;
      }
      input[type="checkbox"]:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }

      select {
        width: 100%;
        font-family: var(--mk-mono);
        font-size: 13px;
        padding: 8px 10px;
        color: var(--mk-fg);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
      }
      select:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 1px;
      }

      .transfer {
        margin-top: 14px;
      }
      textarea {
        width: 100%;
        min-height: 150px;
        resize: vertical;
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        padding: 9px 10px;
      }
      textarea:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 1px;
      }
      textarea.bad {
        border-color: var(--mk-crit);
      }
      .transfer .row {
        display: flex;
        gap: 10px;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 9px;
      }
      .bad-note {
        font-family: var(--mk-mono);
        font-size: 12px;
        color: var(--mk-crit);
      }
      button.action {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 9px 15px;
        color: var(--mk-fg-2);
        background: var(--mk-inset);
        border: 1px solid var(--mk-line);
        cursor: pointer;
      }
      button.action:hover {
        border-color: var(--mk-warn);
        color: var(--mk-warn);
      }
      button.action:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
    `];E([h({attribute:!1})],x.prototype,"settings",2);E([h({attribute:!1})],x.prototype,"local",2);E([h({attribute:!1})],x.prototype,"tabs",2);E([h({attribute:!1})],x.prototype,"devices",2);E([h({attribute:!1})],x.prototype,"t",2);E([h({attribute:!1})],x.prototype,"onChange",2);E([h({attribute:!1})],x.prototype,"onChangeLocal",2);E([h({attribute:!1})],x.prototype,"onReset",2);E([h({type:Boolean})],x.prototype,"offline",2);E([h({type:Boolean})],x.prototype,"light",2);E([g()],x.prototype,"transferOpen",2);E([g()],x.prototype,"transferText",2);E([g()],x.prototype,"transferBad",2);x=E([b("mk-view-settings")],x);var Xr=Object.defineProperty,Zr=Object.getOwnPropertyDescriptor,I=(e,t,s,a)=>{for(var i=a>1?void 0:a?Zr(t,s):t,r=e.length-1,n;r>=0;r--)(n=e[r])&&(i=(a?n(t,s,i):n(i))||i);return a&&i&&Xr(t,s,i),i};const oe=["core","overview","cells","packs","solar","energy","control","system","customfw"],Jr={cells:"battery_1_max_cell_voltage",packs:"battery_soc_1",solar:"mppt1_power",control:"set_charge_power"},Qr=["cells","packs"],ra="marstek-panel.device",na="marstek-panel.tab",tn=["control","solar","packs","system"];let A=class extends k{constructor(){super(...arguments),this.narrow=!1,this.settings={...M},this.local=Vr(),this.settingsOffline=!1,this.tab="core",this.showSettings=!1,this.strings=Ot,this.deviceId=sn(),this.updateReady=!1,this.catalogueFor="",this.appearanceFor="",this.layoutFor="",this.sharedRequested=!1,this.formatter=new ds("en"),this.onBundleLoaded=()=>{this.updateReady=Ma()!==At},this.markTabEdges=()=>{const e=this.renderRoot.querySelector("nav");if(!e)return;e.dataset.bound||(e.dataset.bound="1",e.addEventListener("scroll",this.markTabEdges,{passive:!0}),new ResizeObserver(this.markTabEdges).observe(e));const t=e.scrollLeft>1,s=e.scrollLeft+e.clientWidth<e.scrollWidth-1;e.dataset.edge=t&&s?"both":t?"left":s?"right":"none"},this.t=(e,t)=>Ga(this.strings,e,t)}connectedCallback(){super.connectedCallback(),this.tab=this.startingTab(),window.addEventListener(le,this.onBundleLoaded),this.onBundleLoaded()}disconnectedCallback(){window.removeEventListener(le,this.onBundleLoaded),super.disconnectedCallback()}updateNote(){return this.updateReady?o`
      <div class="update" role="status">
        <span>${this.t("update.available")}</span>
        <button @click=${()=>location.reload()}>${this.t("update.reload")}</button>
      </div>
    `:l}willUpdate(e){if(this.applyLayout(),!this.hass||(this.loadShared(),!e.has("hass")&&!e.has("settings")))return;this.applyAppearance();const t=this.hass.language||"en",s=this.settings.extraDigits?1:0,a=Ya(this.hass);(t!==this.catalogueFor||this.formatter.extraDigits!==s||this.formatter.amPm!==a)&&(this.formatter=new ds(t,s,a)),t!==this.catalogueFor&&(this.catalogueFor=t,Ka(t).then(i=>{this.catalogueFor===t&&(this.strings=i)}))}applyAppearance(){const e=this.settings.mode,t=e==="auto"?!this.hass.themes?.darkMode:e==="light",s=`${this.settings.scheme}/${t}/${this.settings.font}`;s!==this.appearanceFor&&(this.appearanceFor=s,this.toggleAttribute("light",t),Rr(this,this.settings.scheme,t),this.style.setProperty("--mk-font",Me[this.settings.font]))}applyLayout(){const{fontScale:e,maxWidth:t}=this.local,s=`${e}/${t}`;if(s===this.layoutFor)return;this.layoutFor=s;const a=e/100;this.style.setProperty("--mk-zoom",String(a)),this.style.setProperty("--mk-max-width",t==="full"?"none":`${t/a}px`)}loadShared(){this.sharedRequested||(this.sharedRequested=!0,Kr(this.hass).then(e=>{if(e===null){this.settingsOffline=!0;return}this.settings=e,this.tab=this.startingTab(),this.applyStartDevice()}))}applyStartDevice(){const e=this.settings.startDevice;e!=="last"&&this.devices.some(t=>t.deviceId===e)&&(this.deviceId=e)}startingTab(){const e=this.settings.startTab==="last"?en():this.settings.startTab;return oe.includes(e)?e:"core"}update_(e){this.settings={...this.settings,...e},Se(this.hass,this.settings)}updateLocal(e){this.local={...this.local,...e},Br(this.local)}resetSettings(){this.settings={...M},Se(this.hass,this.settings),Hr(),this.local={...Nt}}openTab(e){this.tab=e,this.showSettings=!1;try{localStorage.setItem(na,e)}catch{}}updated(){this.markTabEdges()}selectDevice(e){this.deviceId=e;try{localStorage.setItem(ra,e)}catch{}}tabsFor(e){return oe.filter(t=>this.supports(e,t)&&(t==="core"||!this.settings.hiddenTabs.includes(t)))}supports(e,t){if(t==="overview")return this.devices.length>1;const s=Jr[t];return!s||e.entityId(s)!==void 0?!0:Qr.includes(t)&&e.isSinglePack()&&!e.isLegacyE()}tabChoices(e){return oe.map(t=>({id:t,label:this.t(`tab.${t}`),available:this.supports(e,t)}))}get devices(){return this.hass?Ra(this.hass):[]}get device(){const e=this.devices;return e.length?e.find(t=>t.deviceId===this.deviceId)??e[0]:null}render(){if(!this.hass)return l;const e=this.device;if(!e)return o`
        <div class="shell">
          <div class="empty">
            <h2>${this.t("empty.no_device")}</h2>
            <p>${this.t("empty.no_device_hint")}</p>
          </div>
        </div>
      `;const t=new os(this.hass,e),s=this.tabsFor(t),a=s.includes(this.tab)?this.tab:s[0];return o`
      <div class="shell">
        ${this.updateNote()}
        <header>
          <div class="brand">
            ${/^marstek/i.test(e.name)?o`<em>${e.name}</em>`:o`MARSTEK <em>${e.name}</em>`}
          </div>
          <nav role="tablist" aria-label="Marstek Venus">
            ${s.map(i=>o`
                <button
                  class="tab"
                  role="tab"
                  aria-selected=${!this.showSettings&&a===i}
                  @click=${()=>this.openTab(i)}
                  @keydown=${r=>this.onTabKey(r,i,s)}
                >
                  ${this.t(`tab.${i}`)}
                </button>
              `)}
          </nav>
          ${this.statusBar(t)}
        </header>

        <main>
          ${t.calibrating()?o`<div class="calibrating" role="status">${this.t("panel.calibrating")}</div>`:l}
          ${this.showSettings?o`<mk-view-settings
                .settings=${this.settings}
                .local=${this.local}
                .offline=${this.settingsOffline}
                .onChangeLocal=${i=>this.updateLocal(i)}
                .tabs=${this.tabChoices(t)}
                .devices=${this.devices.map(i=>({id:i.deviceId,name:i.name}))}
                .t=${this.t}
                .onChange=${i=>this.update_(i)}
                .onReset=${()=>this.resetSettings()}
                ?light=${this.hasAttribute("light")}
              ></mk-view-settings>`:this.renderTab(t,a)}
          ${!this.showSettings&&tn.includes(a)&&t.has("max_charge_power")&&t.attr("max_charge_power","write_storage","")?o`<div class="note storage-legend">${this.t("storage.legend")}</div>`:l}
        </main>
      </div>
    `}onTabKey(e,t,s){const a=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!a)return;e.preventDefault();const i=s[(s.indexOf(t)+a+s.length)%s.length];this.tab=i,this.renderRoot.querySelectorAll("button.tab")[s.indexOf(i)]?.focus()}statusBar(e){const t=this.devices,s=this.device?.deviceId,a=this.link(e),i=a.led==="on"||a.led==="warn";return o`
      <div class="status">
        ${t.length>1?o`
              <select
                aria-label=${this.t("common.device")}
                @change=${r=>this.selectDevice(r.target.value)}
              >
                ${t.map(r=>o`
                    <option value=${r.deviceId} ?selected=${r.deviceId===s}>
                      ${r.name}
                    </option>
                  `)}
              </select>
            `:l}
        <span title=${a.detail||l}>
          <i class="led ${a.led}"></i>
          ${a.label}
        </span>
        ${i&&e.inverterState(this.t)?o`<span>${e.inverterState(this.t)}</span>`:l}
        <button
          class="gear"
          aria-pressed=${this.showSettings}
          title=${this.t("settings.title")}
          aria-label=${this.t("settings.title")}
          @click=${()=>this.showSettings=!this.showSettings}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm7.43-2.53c.04-.32.07-.64.07-.97s-.03-.66-.07-.98l2.11-1.63a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.69-.98l-.38-2.65a.49.49 0 0 0-.49-.42h-4a.49.49 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.58-1.69.98l-2.49-1a.5.5 0 0 0-.61.22l-2 3.46a.5.5 0 0 0 .12.64l2.11 1.63c-.04.32-.07.65-.07.98s.03.65.07.97L2.46 14.6a.5.5 0 0 0-.12.64l2 3.46c.13.23.4.31.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.58 1.69-.98l2.49 1c.22.09.49 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.11-1.63Z"
            />
          </svg>
        </button>
      </div>
    `}link(e){const t=e.rawState("modbus_connection");if(!t||t.state==="unavailable"||t.state==="unknown")return{led:e.has("battery_soc")?"on":"off",label:this.t("status.modbus"),detail:""};const s=String(t.attributes.health??(t.state==="on"?"ok":"offline"));if(s==="paused")return{led:"",label:this.t("status.modbus_paused"),detail:this.t("status.modbus_paused_hint")};if(s==="offline"){const a=this.lastRead(t);return{led:"off",label:a?this.t("status.modbus_offline_since",{time:a}):this.t("status.modbus_offline"),detail:this.t("status.modbus_offline_hint")}}return{led:s==="degraded"?"warn":"on",label:this.t("status.modbus"),detail:s==="degraded"?this.t("status.modbus_degraded"):""}}lastRead(e){const t=e.attributes.last_successful_read;if(typeof t!="string")return"";const s=new Date(t);return Number.isNaN(s.getTime())?"":Vt(s.getHours()*100+s.getMinutes(),this.formatter.amPm)}floorPercent(e){const t=e.num("stored_energy"),s=e.num("usable_energy"),a=e.numFirst(G);if(t===null||s===null||!a)return null;const i=(t-s)/a*100;return i>=0&&i<=100?i:null}overviewReaders(){const e=this.devices,t=this.settings.overviewSlots.map(a=>e.find(i=>i.deviceId===a)).filter(a=>a!==void 0).filter((a,i,r)=>r.indexOf(a)===i);return(t.length?t:e.slice(0,je)).map(a=>new os(this.hass,a))}renderTab(e,t){const s={reader:e,fmt:this.formatter,t:this.t};switch(t){case"overview":return o`<mk-view-overview
          .readers=${this.overviewReaders()}
          .fmt=${s.fmt}
          .t=${s.t}
          .onOpen=${a=>{this.selectDevice(a),this.openTab("core")}}
        ></mk-view-overview>`;case"cells":return o`<mk-view-cells
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
        ></mk-view-cells>`;case"packs":return o`<mk-view-packs
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
          .controls=${new Q(this.hass,e)}
          .floor=${this.floorPercent(e)}
          .spreadWarn=${this.settings.spreadWarn}
          .spreadCrit=${this.settings.spreadCrit}
        ></mk-view-packs>`;case"solar":return o`<mk-view-solar
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
          .controls=${new Q(this.hass,e)}
        ></mk-view-solar>`;case"energy":return o`<mk-view-energy
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
          .controls=${new Q(this.hass,e)}
        ></mk-view-energy>`;case"control":return o`<mk-view-control
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
          .controls=${new Q(this.hass,e)}
        ></mk-view-control>`;case"customfw":return o`<mk-view-customfw
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
          .hass=${this.hass}
          .deviceId=${this.device?.deviceId??""}
          .language=${this.hass.language||"en"}
          .tabs=${this.tabsFor(e)}
          .onOpen=${a=>this.openTab(a)}
          .onHide=${()=>{this.update_({hiddenTabs:[...this.settings.hiddenTabs.filter(a=>a!=="customfw"),"customfw"]}),this.openTab("core")}}
        ></mk-view-customfw>`;case"system":return o`<mk-view-system
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
          .controls=${new Q(this.hass,e)}
        ></mk-view-system>`;default:return o`<mk-view-core
          .reader=${s.reader}
          .fmt=${s.fmt}
          .t=${s.t}
        ></mk-view-core>`}}};A.styles=[Na,_,v`
      :host {
        min-height: 100vh;
        background: var(--mk-bg);
      }

      /*
       * Scale and width.
       *
       * The scale is a zoom rather than a font size, so the gaps, tiles and
       * bars grow with the type instead of the text outgrowing its box - the
       * panel has 64 sizes in px across its views and components, and none of
       * them has to know about this.
       *
       * Zoom scales lengths too, which would make a 1440px limit measure 1584
       * real pixels at 110%. The limit arrives already divided by the zoom to
       * cancel that, so the width the user set stays the width they get.
       */
      .shell {
        zoom: var(--mk-zoom, 1);
        max-width: var(--mk-max-width, 1440px);
        margin: 0 auto;
        padding: 0 24px 40px;
      }

      header {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 15px 0 0;
        border-bottom: 1px solid var(--mk-line);
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--mk-bg);
        flex-wrap: wrap;
      }

      .brand {
        font-size: 16px;
        font-weight: 700;
        letter-spacing: -0.01em;
        padding-bottom: 14px;
      }
      .brand em {
        font-style: normal;
        color: var(--mk-accent);
      }

      /* The strip scrolls inside itself. Left to overflow, it drags the whole
         document sideways on a phone - every card moves when you meant to
         reach the next tab. */
      nav {
        display: flex;
        gap: 1px;
        max-width: 100%;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      nav::-webkit-scrollbar {
        display: none;
      }
      /* A soft edge where the strip continues, so it is visible that there are
         more tabs than fit. Driven by the scroll position rather than left on
         permanently: a faded last tab you have already scrolled to reads as a
         rendering fault, not as an invitation. */
      nav[data-edge="right"] {
        mask-image: linear-gradient(to right, #000 calc(100% - 34px), transparent);
      }
      nav[data-edge="left"] {
        mask-image: linear-gradient(to left, #000 calc(100% - 34px), transparent);
      }
      nav[data-edge="both"] {
        mask-image: linear-gradient(
          to right,
          transparent,
          #000 34px calc(100% - 34px),
          transparent
        );
      }
      button.tab {
        flex: none;
        white-space: nowrap;
        font-family: var(--mk-mono);
        font-size: 13px;
        letter-spacing: 0.15em;
        padding: 9px 15px 13px;
        color: var(--mk-dim);
        background: none;
        border: 0;
        border-bottom: 2px solid transparent;
        cursor: pointer;
        transition: color 0.15s, background 0.15s;
      }
      button.tab:hover {
        color: var(--mk-fg-2);
        background: var(--mk-surface);
      }
      button.tab[aria-selected="true"] {
        color: var(--mk-accent);
        border-bottom-color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      button.tab:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: -2px;
      }

      .status {
        margin-left: auto;
        display: flex;
        gap: 18px;
        align-items: center;
        padding-bottom: 14px;
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-dim);
        white-space: nowrap;
      }
      .led {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        margin-right: 6px;
        vertical-align: 1px;
        background: var(--mk-dim);
      }
      .led.on {
        background: var(--mk-ok);
      }
      .led.off {
        background: var(--mk-crit);
      }
      .led.warn {
        background: var(--mk-warn);
      }

      select {
        font-family: var(--mk-mono);
        font-size: 12.5px;
        color: var(--mk-fg);
        background: var(--mk-surface);
        border: 1px solid var(--mk-line);
        padding: 4px 6px;
      }

      button.gear {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        color: var(--mk-dim);
        background: none;
        border: 1px solid transparent;
        cursor: pointer;
      }
      button.gear:hover {
        color: var(--mk-fg-2);
        border-color: var(--mk-line);
      }
      button.gear[aria-pressed="true"] {
        color: var(--mk-accent);
        border-color: var(--mk-accent);
        background: var(--mk-accent-wash);
      }
      button.gear:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }
      button.gear svg {
        width: 17px;
        height: 17px;
        fill: currentColor;
      }

      main {
        padding-top: 20px;
      }

      /* A phone has neither the room to give away nor the pixels to zoom. */
      @media (max-width: 700px) {
        .shell {
          zoom: 1;
          max-width: none;
          padding: 0 12px 32px;
        }
        header {
          gap: 10px;
        }
        .status {
          margin-left: 0;
          flex-wrap: wrap;
          gap: 12px;
          white-space: normal;
        }
        button.tab {
          padding: 9px 11px 12px;
          letter-spacing: 0.1em;
        }
      }

      .storage-legend {
        margin-top: var(--mk-gap);
      }

      .calibrating {
        padding: 10px 13px;
        border: 1px solid var(--mk-warn);
        background: var(--mk-surface-2);
        margin-bottom: var(--mk-gap);
        font-family: var(--mk-mono);
        font-size: 12.5px;
        line-height: 1.6;
        color: var(--mk-fg-2);
      }

      .update {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 12px;
        padding: 9px 13px;
        border: 1px solid var(--mk-accent);
        background: var(--mk-accent-wash);
        font-family: var(--mk-mono);
        font-size: 13px;
        color: var(--mk-fg);
      }
      .update button {
        font-family: var(--mk-mono);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        padding: 6px 12px;
        color: var(--mk-accent);
        background: var(--mk-inset);
        border: 1px solid var(--mk-accent);
        cursor: pointer;
      }
      .update button:focus-visible {
        outline: 2px solid var(--mk-accent);
        outline-offset: 2px;
      }

      .empty {
        margin-top: 80px;
        text-align: center;
        color: var(--mk-fg-2);
      }
      .empty h2 {
        font-size: 20px;
        font-weight: 600;
        margin: 0 0 8px;
        color: var(--mk-fg);
      }
      .empty p {
        margin: 0 auto;
        max-width: 46ch;
        font-size: 14px;
      }

      .todo {
        margin-top: 40px;
        text-align: center;
        font-family: var(--mk-mono);
        font-size: 13.5px;
        color: var(--mk-dim);
        letter-spacing: 0.1em;
      }
    `];I([h({attribute:!1})],A.prototype,"hass",2);I([h({type:Boolean})],A.prototype,"narrow",2);I([g()],A.prototype,"settings",2);I([g()],A.prototype,"local",2);I([g()],A.prototype,"settingsOffline",2);I([g()],A.prototype,"tab",2);I([g()],A.prototype,"showSettings",2);I([g()],A.prototype,"strings",2);I([g()],A.prototype,"deviceId",2);I([g()],A.prototype,"updateReady",2);A=I([b("marstek-modbus-panel")],A);function en(){try{return localStorage.getItem(na)}catch{return null}}function sn(){try{return localStorage.getItem(ra)}catch{return null}}
