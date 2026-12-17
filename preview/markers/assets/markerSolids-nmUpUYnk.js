import{$ as e,Go as t,Gs as n,Jn as r,Mo as i,No as a,Q as o,Sa as s,Tn as c,To as l,Yi as u,d,ii as f,li as p,n as m,rt as h}from"./three-CvWHglrD.js";import{r as g}from"./markerDesign-BIhQdMjJ.js";var _=5,v=(e,t,n)=>e.clone().lerp(t,n).normalize();function y(t,r){let i=t.getAttribute(`position`),a=t.getIndex(),s=a?.count??i.count,c=[],l=e=>{let t=new n().fromBufferAttribute(i,a?a.getX(e):e),r=c.findIndex(e=>e.distanceTo(t)<1e-4);return r<0?c.push(t)-1:r},u=Array.from({length:s/3},(e,t)=>{let n=[0,1,2].map(e=>l(t*3+e)),[r,i,a]=n.map(e=>c[e]),o=i.clone().sub(r).cross(a.clone().sub(r)).normalize();return{ids:n,normal:o.dot(r)<0?o.negate():o}}),d=u[0].normal.dot(c[u[0].ids[0]]),f=c.map(e=>e.clone().multiplyScalar(1-r/d)),p=[],m=[],h=([e,t])=>f[e].clone().addScaledVector(t,r),g=(...e)=>{let[t,n,r]=e.map(h),i=n.clone().sub(t).cross(r.clone().sub(t));if(i.length()<1e-9)return;let a=e[0][1].clone().add(e[1][1]).add(e[2][1]);for(let t of i.dot(a)<0?[e[0],e[2],e[1]]:e)p.push(...h(t).toArray()),m.push(...t[1].toArray())};u.forEach(({ids:e,normal:t},n)=>{g([e[0],t],[e[1],t],[e[2],t]);for(let r of u.slice(n+1)){let n=e.filter(e=>r.ids.includes(e));if(n.length===2)for(let e=0;e<_;e+=1){let[i,a]=[e,e+1].map(e=>v(t,r.normal,e/_));g([n[0],i],[n[1],i],[n[0],a]),g([n[1],i],[n[1],a],[n[0],a]);for(let e of n){let t=c[e].clone().normalize();for(let n=0;n<_;n+=1){let[r,o]=[n,n+1].map(e=>e/_);g([e,v(i,t,r)],[e,v(a,t,r)],[e,v(i,t,o)]),g([e,v(a,t,r)],[e,v(a,t,o)],[e,v(i,t,o)])}}}}});let y=new e;return y.setAttribute(`position`,new o(new Float32Array(p),3)),y.setAttribute(`normal`,new o(new Float32Array(m),3)),y}var b={cube:1.02,octahedron:.86,icosahedron:.2},x=1.1,S=e=>new r(1,e).applyQuaternion(new s().setFromUnitVectors(new n(0,1,(1+Math.sqrt(5))/2).normalize(),new n(0,0,1))),C=4,w=[26,44];function T(){let t=S(0),r=t.getAttribute(`position`),i=[],a=[],o=[];for(let e=0;e<r.count;e+=3){let[t,s,c]=[0,1,2].map(t=>new n().fromBufferAttribute(r,e+t)),l=(...e)=>{let r=e.map(([e,t])=>[e,t,C-e-t]),l=r.map(([e,r,i])=>new n().addScaledVector(t,e).addScaledVector(s,r).addScaledVector(c,i).normalize());if(l.some(({z:e})=>e<-1e-4))return;let u=[0,1,2].map(e=>{let[t,n]=[r[(e+1)%3],r[(e+2)%3]];return t[t.findIndex((e,t)=>e===n[t])]%2});l.forEach(({x:e,y:t,z:n})=>{i.push(e,t,n),o.push(...u)}),a.push(1,0,0,0,1,0,0,0,1)};for(let e=0;e<C;e+=1)for(let t=0;e+t<C;t+=1)l([e,t],[e+1,t],[e,t+1]),e+t<3&&l([e+1,t],[e+1,t+1],[e,t+1])}t.dispose();let s=new e;return s.setAttribute(`position`,new c(i,3)),s.setAttribute(`corner`,new c(a,3)),s.setAttribute(`fine`,new c(o,3)),s.computeVertexNormals(),s}function E(e,t){let n=y(e,t);return e.dispose(),n}function D(e){if(e===`dome`)return T();let n=e===`sphere`?new t(1,64,48):e===`cube`?new m(2,2,2,6,.2):e===`octahedron`?E(new u(1,0),.07):E(S(0),.08);return n.rotateZ(b[e]??0),n.computeBoundingBox(),n.translate(0,0,-n.boundingBox.min.z)}var O=`
  attribute vec3 corner;
  attribute vec3 fine;
  varying vec3 vNormal;
  varying vec3 vPlace;
  varying vec3 vCorner;
  varying vec3 vFine;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    vNormal = mat3(modelMatrix) * normal;
    vPlace = place.xyz;
    vCorner = corner;
    vFine = fine;
    gl_Position = projectionMatrix * place;
  }
`,k=`
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform vec3 uLight;
  uniform vec3 uCamera;
  varying vec3 vNormal;
  varying vec3 vPlace;
  vec3 tone(float lit) {
    vec3 deep = mix(uColor * 0.4, vec3(0.05, 0.07, 0.16), 0.22);
    vec3 pale = mix(uColor, vec3(1.0), 0.34);
    return lit < 0.6 ? mix(deep, uColor, smoothstep(0.0, 0.6, lit)) : mix(uColor, pale, smoothstep(0.6, 1.0, lit));
  }
`,A=`
  ${k}
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 view = normalize(uCamera - vPlace);
    float lit = (dot(normal, uLight) + 0.4) / 1.4;
    /* Turning away from the viewer it darkens a little, which keeps two that overlap apart. */
    lit -= 0.22 * pow(1.0 - max(dot(normal, view), 0.0), 3.0);
    float sheen = pow(max(dot(normal, normalize(uLight + view)), 0.0), 36.0) * 0.16;
    gl_FragColor = vec4(mix(tone(clamp(lit, 0.0, 1.0)), vec3(1.0), sheen), uAlpha);
  }
`,j=`
  ${k}
  uniform float uWire;
  uniform float uFine;
  varying vec3 vCorner;
  varying vec3 vFine;
  void main() {
    vec3 normal = normalize(vNormal);
    float lit = clamp((dot(normal, uLight) + 0.4) / 1.4, 0.0, 1.0);
    vec3 away = vCorner / max(fwidth(vCorner), vec3(1e-5));
    vec3 lines = (1.0 - smoothstep(uWire * 0.5 - 0.5, uWire * 0.5 + 0.5, away)) * mix(vec3(1.0), vec3(uFine), vFine);
    float line = max(lines.x, max(lines.y, lines.z));
    vec3 wire = mix(uColor, vec3(1.0), 0.5);
    gl_FragColor = vec4(mix(tone(lit), wire, line), mix(0.4, 0.95, line) * uAlpha);
  }
`,M=`
  uniform vec3 uColor;
  uniform float uAlpha;
  void main() {
    gl_FragColor = vec4(uColor, 0.8 * uAlpha);
  }
`,N=class{canvas=document.createElement(`canvas`);renderer;scene=new i;camera=new h;uniforms={uColor:{value:new n},uAlpha:{value:1},uLight:{value:new n(0,0,1)},uCamera:{value:new n},uWire:{value:x},uFine:{value:1}};solid=this.material(A);dome=this.material(j);ring=this.material(M);ringGeometry=new l(.95,1.03,72);geometries=new Map;meshes=[];constructor(){this.canvas.className=`risk-markers`,this.canvas.setAttribute(`aria-hidden`,`true`),this.renderer=new d({canvas:this.canvas,alpha:!0,antialias:!0}),this.renderer.setClearColor(0,0)}draw({shape:e,matrix:t,camera:n,bearing:r,width:i,height:a,dpr:o,places:s}){let{renderer:c,uniforms:l}=this;(this.canvas.width!==Math.floor(i*o)||this.canvas.height!==Math.floor(a*o))&&(c.setPixelRatio(o),c.setSize(i,a,!1)),l.uCamera.value.set(...n),l.uWire.value=x*o;let u=r*Math.PI/180,[d,p]=[[Math.sin(u),Math.cos(u)],[Math.cos(u),-Math.sin(u)]];l.uLight.value.set(-.48*p[0]-.34*d[0],-.48*p[1]-.34*d[1],.85).normalize(),this.camera.projectionMatrix.fromArray(t),this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();let m=this.geometry(e),h=e===`dome`;for(;this.meshes.length<s.length;)this.addMesh();this.meshes.forEach(({body:t,ring:n},r)=>{let i=s[r];if(t.visible=!!i,n.visible=!!i&&h,!i)return;t.geometry=m,t.material=h?this.dome:this.solid;let a=i.radius*g[e].scale,[o,c,l,u]=[1,3,5,7].map(e=>parseInt(i.color.slice(e,e+2)||`ff`,16)/255);t.userData.color.set(o,c,l),t.userData.alpha=u,t.userData.fine=f.smoothstep(a*i.scale,w[0],w[1]),t.scale.setScalar(Math.max(1e-6,a)),t.position.set(i.east,i.north,0),n.scale.copy(t.scale),n.position.copy(t.position)}),c.render(this.scene,this.camera)}dispose(){this.geometries.forEach(e=>e.dispose()),this.ringGeometry.dispose(),[this.solid,this.dome,this.ring].forEach(e=>e.dispose()),this.renderer.dispose(),this.renderer.forceContextLoss(),this.canvas.remove()}material(e){return new a({uniforms:this.uniforms,vertexShader:O,fragmentShader:e,transparent:!0})}geometry(e){let t=this.geometries.get(e);if(t)return t;let n=D(e);return this.geometries.set(e,n),n}addMesh(){let e=-this.meshes.length*2,t=new p(this.ringGeometry,this.ring),r=new p(this.ringGeometry,this.solid);r.userData.color=new n;for(let e of[t,r])e.onBeforeRender=()=>{this.uniforms.uColor.value.copy(r.userData.color),this.uniforms.uAlpha.value=r.userData.alpha,this.uniforms.uFine.value=r.userData.fine,e.material.uniformsNeedUpdate=!0};t.renderOrder=e-1,r.renderOrder=e;for(let e of[t,r])e.frustumCulled=!1,this.scene.add(e);this.meshes.push({body:r,ring:t})}};export{N as SolidMarkers};