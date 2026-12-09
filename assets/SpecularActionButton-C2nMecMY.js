import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{a as t,n}from"./react-BLBhGMDd.js";import{t as r}from"./LandingHome.module-tlkFGKzL.js";var i=e(t(),1),a=n(),o=20,s=18,c=1,l=20,u=40,d=1.4,f=.2,p=250,m=`#73adf5`,h=`#d4d5d7`,g=.02,_=`#version 300 es
layout(location = 0) in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`,v=`#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform vec2 uHalfSize;
uniform float uRadius;
uniform float uAngle;
uniform float uPx;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform float uShineSize;
uniform float uShineFade;
uniform float uThickness;
uniform float uBaseWidth;

out vec4 fragColor;

float sdRoundedRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float shapeSDF(vec2 p) { return sdRoundedRect(p, uHalfSize, uRadius); }

float gaussianLine(float d, float sigma) {
  float x = d / (sigma + 1e-6);
  float k = mix(1.0, 1.6, smoothstep(0.0, 1.5, x));
  return exp(-k * x * x);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = shapeSDF(p);
  vec2 L = vec2(cos(uAngle), sin(uAngle));

  float base = 1.0 - smoothstep(0.0, uBaseWidth, abs(d));

  vec2 nEll = normalize(p / (uHalfSize * uHalfSize) + 1e-6);
  float phi = acos(clamp(abs(dot(nEll, L)), 0.0, 1.0));
  float rim = 1.0 - smoothstep(uShineSize - uShineFade, uShineSize + uShineFade + 1e-4, phi);
  float line = gaussianLine(d, uThickness);
  float edgeClamp = 1.0 - smoothstep(0.5 * uPx, 3.0 * uPx, abs(d));
  float hi = line * rim * edgeClamp * uIntensity;

  vec3 col = uBaseColor * base + uLineColor * hi;
  float a = clamp(base + hi, 0.0, 1.0);
  fragColor = vec4(col * a, a);
}
`;function y(e){let t=e.trim();if(t.startsWith(`#`)){let e=t.length===4?t.slice(1).split(``).map(e=>e+e).join(``):t.slice(1,7),n=Number.parseInt(e,16);return Number.isNaN(n)?[1,1,1]:[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}let n=t.match(/rgba?\(([^)]+)\)/i);if(!n)return[1,1,1];let[r=255,i=255,a=255]=n[1].split(`,`).map(e=>Number.parseFloat(e));return[r/255,i/255,a/255]}function b(e,t,n){let r=getComputedStyle(e).getPropertyValue(t).trim();if(r.startsWith(`#`)||r.startsWith(`rgb`))return y(r);let i=document.createElement(`span`);i.style.color=`var(${t})`,e.appendChild(i);let a=getComputedStyle(i).color;return e.removeChild(i),y(a||n)}function x(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function S({className:e,enabled:t=!0,motionKey:n=``,settleMs:S=560,onClick:C,children:w}){let T=(0,i.useRef)(null),E=(0,i.useRef)(null),D=(0,i.useRef)(()=>{}),O=(0,i.useRef)(()=>{}),k=(0,i.useRef)(()=>!1),A=(0,i.useRef)(null),j=(0,i.useRef)(n),M=(0,i.useRef)(t),N=(0,i.useRef)(S);return j.current=n,M.current=t,N.current=S,(0,i.useEffect)(()=>{let e=T.current,t=E.current;if(!e||!t||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let n=null,r=null,i=null,a=0,S=0,C=null,w=0,P=2.4,F=2.4,I=0,L=performance.now(),R=0,z={w:1,h:1},B=y(h),V=y(m),H=()=>Math.min(window.devicePixelRatio||1,2),U=n=>{n?(e.dataset.specular=`on`,t.style.visibility=`visible`):(delete e.dataset.specular,t.style.visibility=`hidden`)},W=()=>{R&&=(cancelAnimationFrame(R),0)},G=()=>{let t=e.getBoundingClientRect();return z.w=t.width,z.h=t.height,t},K=()=>{C=null,w=0,I=0,P=2.4,F=2.4,W(),U(!1),r&&n&&n.width&&n.height&&r.clear(r.COLOR_BUFFER_BIT)},q=(e,t)=>{let n=G(),r=n.left+n.width/2,i=n.top+n.height/2,a=Math.max(n.left-e,0,e-n.right),o=Math.max(n.top-t,0,t-n.bottom),s=Math.hypot(a,o);if(s===0){let a=(e-r)/(n.width/2||1),o=(i-t)/(n.height/2||1);C=Math.atan2(2/n.height,-2/n.width)+a*.3+o*.15}else C=Math.atan2(i-t,e-r);let c=Math.max(0,1-s/p);w=c*c*(3-2*c)},J=e=>{if(!r||!i||!n)return;let t=Math.min((e-L)/1e3,.05);L=e,F+=f*t;let a=((C??F)-P+Math.PI*3)%(Math.PI*2)-Math.PI;P+=a*(1-Math.exp(-t*7)),I+=(w-I)*(1-Math.exp(-t*8));let p=I>g||w>g;if(U(p),!p){W();return}G();let m=H();r.clear(r.COLOR_BUFFER_BIT),r.uniform2f(i.uCenter,(o+z.w/2)*m,(o+z.h/2)*m),r.uniform2f(i.uHalfSize,z.w/2*m,z.h/2*m),r.uniform1f(i.uAngle,P),r.uniform1f(i.uRadius,Math.min(s,Math.min(z.w,z.h)/2)*m),r.uniform1f(i.uPx,m),r.uniform3f(i.uLineColor,V[0],V[1],V[2]),r.uniform3f(i.uBaseColor,B[0],B[1],B[2]),r.uniform1f(i.uIntensity,c*I),r.uniform1f(i.uShineSize,l*Math.PI/180),r.uniform1f(i.uShineFade,u*Math.PI/180),r.uniform1f(i.uThickness,d*m),r.uniform1f(i.uBaseWidth,m),r.drawArrays(r.TRIANGLES,0,3)},Y=e=>{R=requestAnimationFrame(Y),J(e)},X=()=>{!R&&r&&(L=performance.now(),R=requestAnimationFrame(Y))},Z=()=>{if(r)return!0;n=document.createElement(`canvas`);let a=n.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,preserveDrawingBuffer:!1,powerPreference:`low-power`});if(!a)return n=null,!1;r=a;let o=x(r,r.VERTEX_SHADER,_),s=x(r,r.FRAGMENT_SHADER,v),c=r.createProgram();if(!o||!s||!c||(r.attachShader(c,o),r.attachShader(c,s),r.bindAttribLocation(c,0,`position`),r.linkProgram(c),!r.getProgramParameter(c,r.LINK_STATUS)))return r.getExtension(`WEBGL_lose_context`)?.loseContext(),r=null,n=null,!1;r.useProgram(c);let l=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,l),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.clearColor(0,0,0,0),i={uCenter:r.getUniformLocation(c,`uCenter`),uHalfSize:r.getUniformLocation(c,`uHalfSize`),uRadius:r.getUniformLocation(c,`uRadius`),uAngle:r.getUniformLocation(c,`uAngle`),uPx:r.getUniformLocation(c,`uPx`),uLineColor:r.getUniformLocation(c,`uLineColor`),uBaseColor:r.getUniformLocation(c,`uBaseColor`),uIntensity:r.getUniformLocation(c,`uIntensity`),uShineSize:r.getUniformLocation(c,`uShineSize`),uShineFade:r.getUniformLocation(c,`uShineFade`),uThickness:r.getUniformLocation(c,`uThickness`),uBaseWidth:r.getUniformLocation(c,`uBaseWidth`)};let u=H();return n.width=Math.round(220*u),n.height=Math.round(76*u),n.style.width=`220px`,n.style.height=`76px`,r.viewport(0,0,n.width,n.height),t.appendChild(n),t.style.visibility=`hidden`,A.current=j.current,B=b(e,`--lc-text-secondary`,h),V=b(e,`--color-primary-500`,m),G(),!0};k.current=Z,O.current=K,D.current=()=>{a=performance.now()+N.current,K(),window.clearTimeout(S),S=window.setTimeout(()=>{a=0},N.current)};let Q=e=>{M.current&&(performance.now()<a||Z()&&(q(e.clientX,e.clientY),w>g&&X()))};return window.addEventListener(`pointermove`,Q,{passive:!0}),M.current&&Z(),()=>{D.current=()=>{},O.current=()=>{},k.current=()=>!1,W(),window.clearTimeout(S),window.removeEventListener(`pointermove`,Q),delete e.dataset.specular,t.style.visibility=``,n&&n.parentNode===t&&t.removeChild(n),r?.getExtension(`WEBGL_lose_context`)?.loseContext()}},[]),(0,i.useEffect)(()=>{t?k.current():O.current()},[t]),(0,i.useLayoutEffect)(()=>{A.current!==n&&(A.current=n,D.current())},[n]),(0,a.jsxs)(`button`,{ref:T,type:`button`,className:e,"aria-label":`Tell me more`,onClick:C,children:[(0,a.jsx)(`span`,{ref:E,className:r.actionSpecular,"aria-hidden":!0}),(0,a.jsx)(`span`,{className:r.actionInner,children:w})]})}export{S as t};