import{$ as e,$s as t,Fs as n,Gs as r,Ht as i,Jn as a,Ki as o,Mo as s,No as c,Tn as l,Ws as u,a as d,er as f,ft as p,ii as m,ja as h,la as g,li as _,lt as v,ra as y,rr as b,un as x,zr as ee}from"./three-CvWHglrD.js";var te={version:12,savedAt:`2026-07-29T12:09:22.174Z`,config:{styleUrl:`mapbox://styles/pixonal/cmu15yibh003r01r16sdc7t05`,datasetId:`ports`,valueProperty:`scalerank`,colorMode:`value`,colorProperty:`featurecla`,colorRamp:[`#440154`,`#31688e`,`#35b779`,`#fde725`],maxPoints:8e3,primitive:`octahedron`,geometryQuality:`medium`,icosphereSubdivisions:1,bevelEnabled:!1,bevelSize:.07,bevelSegments:3,icosphereBevelEnabled:!0,icosphereBevelSize:.06,icosphereBevelSegments:4,octahedronBevelEnabled:!0,octahedronBevelSize:.06,octahedronBevelSegments:4,baseScale:24310,heightScale:291700,pointScaleProfile:`global`,localBaseScale:12,localHeightScale:30,areaBaseHeight:1e4,areaExtrusionScale:3e5,adaptiveZoomScaling:!0,zoomScaleMinPixels:8,zoomScaleMaxPixels:64,collisionAwareScaling:!0,opacityRandomMin:1,opacityRandomMax:1,pointVisual:`marker`,markerLod:{enabled:!0,viewportCoverage:.85,maxFull3d:5e3},flagAura:{enabled:!0,assignMode:`random`,coverage:.35,positiveColor:`#04ef00`,neutralColor:`#1381ef`,negativeColor:`#ff5a5f`,intensity:1.6,animation:`pillar`,pulseSpeed:.8,pulseAmplitude:.44,faceOffset:.06,noiseScale:3.5,falloff:1.8,pillarBase:!0,pillarHeight:.38,pillarBeaconSize:21,pillarBeaconMark:`ordinal`,pillarStemSize:74,pillarLight:1.45,syncPulse:!0,bloomEnabled:!1,bloomStrength:1.1,bloomRadius:1.6,bloomResolution:.35,outlinePulse:!0,outlineDashes:!1,outlineWidth:2,outlineWidthFollowsZoom:!1,outlineWidthZoom:14,outlineBloom:!0,outlineBloomStrength:1.15},waterGradient:{color:`#ff5e62`,radiusMeters:280,radiusFromValue:!1,distortion:40,noiseScale:.015,octaves:3,animationSpeed:0,stemMinHeightMeters:8e3,stemMaxHeightMeters:42e3,stemWidthPixels:2.4,stemFadeStartZoom:9,stemFadeEndZoom:12.5},oilSpill:{radiusMeters:900,hoursPerSecond:4,residualSheen:.3,brightness:2.5,saturation:2,rimSheen:!0,rimThickness:.5,animateSheen:!0,sheenSpeed:1,sheenMaskStrength:1,sheenMaskScale:1,sheenPalette:`thin-film`,fillColor:`#000000`,trailNoise:.8,trailMaskScale:3.6,playing:!0,trailStrength:.85,trailOpacity:1,showParticles:!1,showPathway:!0,pathwayOpacity:.45,showStem:!0,stemHeightMeters:24e3,stemWidthPixels:2.4,stemFadeStartZoom:7,stemFadeEndZoom:9.5},material:{color:`#ffffff`,metalness:0,roughness:.55,opacity:.9,transparent:!1,emissive:`#000000`,emissiveIntensity:0,clearcoat:.6,clearcoatRoughness:1,transmission:0,thickness:.93,ior:1.43,attenuationColor:`#ffffff`,attenuationDistance:0,sheen:0,sheenRoughness:1,sheenColor:`#ffffff`,specularIntensity:1,specularColor:`#ffffff`,iridescence:.42,iridescenceIOR:1.3,iridescenceThicknessMin:100,iridescenceThicknessMax:400,envMapIntensity:1,flatShading:!1,wireframe:!1,side:`double`,depthTest:!0,depthWrite:!0,alphaTest:0,fog:!1,dithering:!0,fresnelEnabled:!0,fresnelColor:`#ffffff`,fresnelIntensity:.15,fresnelPower:7.25},lighting:{ambientEnabled:!0,ambientColor:`#ffffff`,ambientIntensity:.35,directionalEnabled:!1,directionalColor:`#ffffff`,directionalIntensity:1.1,directionalAzimuth:45,directionalElevation:55,directionalCastShadow:!1,directional2Enabled:!1,directional2Color:`#a0c4ff`,directional2Intensity:.25,directional2Azimuth:225,directional2Elevation:25,cameraFillEnabled:!0,cameraFillColor:`#ffffff`,cameraFillIntensity:.35,hemisphereEnabled:!0,hemisphereSky:`#e0b0ff`,hemisphereGround:`#7198c9`,hemisphereIntensity:.9,pointEnabled:!1,pointColor:`#ffffff`,pointIntensity:1,pointDistance:0,pointDecay:2,pointAzimuth:0,pointElevation:60,pointRadius:50,spotEnabled:!1,spotColor:`#ffffff`,spotIntensity:2,spotDistance:200,spotAngle:.4,spotPenumbra:.3,spotDecay:2,spotAzimuth:30,spotElevation:70,spotRadius:80,environmentEnabled:!1,environmentIntensity:.1,sunEnabled:!0,sunAzimuth:34,sunElevation:67,sunIntensity:2.45,sunColor:`#fff1d6`,sunSyncHemisphere:!0,contactShadowsEnabled:!0,contactShadowsOpacity:1,contactShadowsBlur:0,contactShadowsSize:28500,contactShadowsResolution:256,contactShadowsDarkness:2,contactShadowsQuality:`high`,contactShadowsViewportPadding:0,contactShadowsMaxExtent:825e3,contactShadowsGroundOffset:.01},renderer:{pixelRatio:1.5,transmissionResolutionScale:.1,toneMapping:`aces`,exposure:1.5,shadows:!1,shadowMapType:`pcfsoft`,frustumCulled:!0,outputColorSpace:`srgb`}}},S=[`#1b9e77`,`#d95f02`,`#7570b3`],ne=[`#4e79a7`,`#f28e2b`,`#e15759`,`#76b7b2`,`#59a14f`,`#edc948`,`#b07aa1`,`#ff9da7`,`#9c755f`,`#bab0ab`],re=[{id:`default`,label:`Teal – Orange – Purple`,stops:[...S]},{id:`viridis`,label:`Viridis`,stops:[`#440154`,`#31688e`,`#35b779`,`#fde725`]},{id:`inferno`,label:`Inferno`,stops:[`#000004`,`#781c6d`,`#ed6925`,`#fcffa4`]},{id:`coolwarm`,label:`Cool – Warm`,stops:[`#3b4cc0`,`#f7f7f7`,`#b40426`]},{id:`grayscale`,label:`Grayscale`,stops:[`#000000`,`#ffffff`]}],ie=[{id:`tableau`,label:`Tableau 10`,stops:[...ne]},{id:`set1`,label:`Set 1`,stops:[`#e41a1c`,`#377eb8`,`#4daf4a`,`#984ea3`,`#ff7f00`,`#ffff33`,`#a65628`,`#f781bf`]},{id:`dark2`,label:`Dark 2`,stops:[`#1b9e77`,`#d95f02`,`#7570b3`,`#e7298a`,`#66a61e`,`#e6ab02`,`#a6761d`,`#666666`]},{id:`paired`,label:`Paired`,stops:[`#a6cee3`,`#1f78b4`,`#b2df8a`,`#33a02c`,`#fb9a99`,`#e31a1c`,`#fdbf6f`,`#ff7f00`]}];[...re,...ie];function ae(e){return e.map(e=>e.toLowerCase()).join(`|`)}function oe(e){return e===`categorical`?ie:re}function se(e,t){if(e===`none`)return t;let n=oe(e),r=ae(t);return n.some(e=>ae(e.stops)===r)?t:[...n[0].stops]}function ce(e){return e.length>=2?e:[...ne]}function le(e){if(!Array.isArray(e))return[...S];let t=e.filter(e=>typeof e==`string`&&e.trim().length>0);return t.length<2?[...S]:t}var ue=[{id:`pillar`,label:`Pillars (cubes)`,category:`geometric`},{id:`icosphere`,label:`Icospheres`,category:`geometric`},{id:`octahedron`,label:`Octahedrons`,category:`geometric`}],de=[{id:`delivery`,label:`Delivery`,category:`ground-vehicles`},{id:`garbage-truck`,label:`Garbage truck`,category:`ground-vehicles`},{id:`hatchback-sports`,label:`Hatchback sports`,category:`ground-vehicles`},{id:`police`,label:`Police`,category:`ground-vehicles`},{id:`sedan`,label:`Sedan`,category:`ground-vehicles`},{id:`suv-luxury`,label:`SUV luxury`,category:`ground-vehicles`},{id:`truck`,label:`Truck`,category:`ground-vehicles`},{id:`van`,label:`Van`,category:`ground-vehicles`}],fe=[{id:`boat-fishing-small`,label:`Fishing boat (small)`,category:`watercraft`},{id:`boat-sail-a`,label:`Sailboat`,category:`watercraft`},{id:`boat-speed-a`,label:`Speedboat`,category:`watercraft`},{id:`boat-tow-a`,label:`Tow boat`,category:`watercraft`},{id:`boat-tug-a`,label:`Tugboat`,category:`watercraft`},{id:`buoy-flag`,label:`Buoy (flag)`,category:`watercraft`},{id:`buoy`,label:`Buoy`,category:`watercraft`},{id:`ship-ocean-liner-small`,label:`Ocean liner (small)`,category:`watercraft`},{id:`ship-ocean-liner`,label:`Ocean liner`,category:`watercraft`},{id:`ship-small`,label:`Ship (small)`,category:`watercraft`}],pe=[{id:`narrow-body`,label:`Narrow-body`,category:`aircraft`},{id:`wide-body`,label:`Wide-body`,category:`aircraft`},{id:`superjumbo`,label:`Superjumbo`,category:`aircraft`},{id:`humpback-jumbo`,label:`Humpback jumbo`,category:`aircraft`},{id:`regional-jet`,label:`Regional jet`,category:`aircraft`},{id:`turboprop`,label:`Turboprop`,category:`aircraft`},{id:`business-jet`,label:`Business jet`,category:`aircraft`},{id:`light-aircraft`,label:`Light aircraft`,category:`aircraft`},{id:`helicopter`,label:`Helicopter`,category:`aircraft`}],me=[{id:`multirole-fighter`,label:`Multirole fighter`,category:`military`},{id:`stealth-fighter`,label:`Stealth fighter`,category:`military`},{id:`strike-aircraft`,label:`Strike aircraft`,category:`military`},{id:`flying-wing-bomber`,label:`Flying-wing bomber`,category:`military`},{id:`tactical-transport`,label:`Tactical transport`,category:`military`},{id:`aerial-tanker`,label:`Aerial tanker`,category:`military`},{id:`airborne-surveillance`,label:`Airborne surveillance`,category:`military`},{id:`long-endurance-drone`,label:`Long-endurance drone`,category:`military`},{id:`attack-helicopter`,label:`Attack helicopter`,category:`military`},{id:`utility-helicopter`,label:`Utility helicopter`,category:`military`}],he=[{id:`scooter`,label:`Scooter`,category:`delivery`},{id:`scooter-rider`,label:`Scooter with rider`,category:`delivery`}],ge=[...ue,...de,...fe,...pe,...me,...he],C=new Map(ge.map(e=>[e.id,e])),_e=new Set(de.map(e=>e.id)),ve=new Set(he.map(e=>e.id)),ye=new Set(fe.map(e=>e.id)),be=new Set([...pe.map(e=>e.id),...me.map(e=>e.id)]),xe=new Set(ue.map(e=>e.id)),Se={"ground-vehicles":`/assets/vehicles`,watercraft:`/assets/watercraft`,aircraft:`/assets/aircraft`,military:`/assets/military`,delivery:`/assets/delivery`},Ce={aircraft:Math.PI,military:Math.PI,delivery:Math.PI};function we(e){return C.has(e)}function Te(e){return xe.has(e)}function Ee(e){return _e.has(e)}function De(e){return ve.has(e)}function Oe(e){return Ee(e)||De(e)}function ke(e){return ye.has(e)}function Ae(e){return be.has(e)}function je(e){return Oe(e)||ke(e)||Ae(e)}function Me(e){return Ae(e)||De(e)?3:1}function Ne(e,t=0){let n=C.get(e),r=n?Se[n.category]:void 0;if(!r)throw Error(`Model "${e}" is not a GLB marker asset`);let i=Math.max(0,Math.round(t));return i===0?`${r}/${e}.glb`:`${r}/${e}-lod${i}.glb`}function Pe(e){let t=C.get(e);return(t?Ce[t.category]:void 0)??0}function Fe(e,t=`octahedron`){return typeof e==`string`&&we(e)?e:e===`disk`?`icosphere`:t}var w=1e6,Ie=.2,Le=4e3;function Re(e,t){let n=t.x-e.x,r=t.z-e.z;if(n*n+r*r<1e-20)return 0;let i=Math.cos(e.yaw),a=Math.sin(e.yaw),o=Math.cos(t.yaw),s=Math.sin(t.yaw),c=i,l=-a,u=a,d=i,f=o,p=-s,m=s,h=o,g=(i,a)=>{let o=Math.abs(n*i+r*a),s=Math.abs(i*c+a*l)*e.hx+Math.abs(i*u+a*d)*e.hz+Math.abs(i*f+a*p)*t.hx+Math.abs(i*m+a*h)*t.hz;return s<1e-12?0:o/s};return Math.max(g(c,l),g(u,d),g(f,p),g(m,h))}function ze(e){let t=e.length,n=new Float32Array(t);if(n.fill(w),t<2)return n;let r=new Float64Array(t),i=1e-4;for(let n=0;n<t;n++){let t=e[n],a=Math.max(Math.hypot(t.hx,t.hz),1e-4);r[n]=a,a>i&&(i=a)}let a=Math.max(16,i*4),o=new Map,s=e=>Math.floor(e/a),c=(e,t)=>`${e}:${t}`;for(let n=0;n<t;n++){let t=e[n],r=c(s(t.x),s(t.z)),i=o.get(r);i||(i=[],o.set(r,i)),i.push(n)}let l=Math.max(1,Math.ceil(Le/a));for(let u=0;u<t;u++){let t=e[u],d=r[u],f=s(t.x),p=s(t.z),m=w;for(let n=0;n<=l&&!(n>=1&&n*a>=m*(d+i));n++)if(n===0){let n=o.get(c(f,p));if(n)for(let r of n){if(r===u)continue;let n=Re(t,e[r]);n<m&&(m=n)}}else for(let r=-n;r<=n;r++)for(let i=-n;i<=n;i++){if(Math.max(Math.abs(i),Math.abs(r))!==n)continue;let a=o.get(c(f+i,p+r));if(a)for(let n of a){let r=Re(t,e[n]);r<m&&(m=r)}}n[u]=m}return n}var T=`
attribute float adaptiveScaleSize;
uniform float uAdaptiveScaleEnabled;
uniform float uAdaptiveMetersPerPixel;
uniform float uAdaptiveMinPixels;
uniform float uAdaptiveMaxPixels;

float adaptiveScaleFactorFor( float sizeMeters ) {
  if ( uAdaptiveScaleEnabled < 0.5 ) return 1.0;
  float projectedPixels = max(
    sizeMeters / max( uAdaptiveMetersPerPixel, 0.000001 ),
    0.000001
  );
  float clampedPixels = clamp(
    projectedPixels,
    uAdaptiveMinPixels,
    uAdaptiveMaxPixels
  );
  return clampedPixels / projectedPixels;
}
`,E=`
attribute float adaptiveScaleCap;
uniform float uCollisionAwareEnabled;

float collisionAwareAdaptiveScaleFactorFor( float sizeMeters ) {
  float factor = adaptiveScaleFactorFor( sizeMeters );
  if ( uCollisionAwareEnabled < 0.5 ) return factor;
  return min( factor, max( adaptiveScaleCap, 1.0 ) );
}
`,Be=`
#include <begin_vertex>
transformed *= collisionAwareAdaptiveScaleFactorFor( adaptiveScaleSize );
`,Ve=`
#include <begin_vertex>
transformed.y *= adaptiveScaleFactorFor( adaptiveScaleSize );
`,He=`
#include <beginnormal_vertex>
objectNormal.y /= max(
  adaptiveScaleFactorFor( adaptiveScaleSize ),
  0.000001
);
objectNormal = normalize( objectNormal );
`,Ue=`
${T}
${E}

attribute vec3 auraColor;
attribute float auraPhase;

uniform float uObjectTop;
uniform float uBeaconPixels;
uniform float uStemPixels;
uniform vec2 uResolution;

varying vec3 vColor;
varying float vPhase;
varying vec2 vBeaconUv;
varying float vStem;
varying float vPy;

void main() {
  float factor = collisionAwareAdaptiveScaleFactorFor(adaptiveScaleSize);
  float objectTop = max(uObjectTop, 0.05);
  vec3 localTop = vec3(0.0, objectTop * factor, 0.0);
  vec3 anchor = localTop;
  #ifdef USE_INSTANCING
    anchor = (instanceMatrix * vec4(localTop, 1.0)).xyz;
  #endif

  vec4 clip = projectionMatrix * modelViewMatrix * vec4(anchor, 1.0);
  vec2 resolution = max(uResolution, vec2(1.0));
  float head = max(uBeaconPixels, 1.0);
  float stem = max(uStemPixels, 0.0);
  // py = 0 is the top of the form. Negative py overlaps the mesh so the
  // stem cannot sit above it. The head sits above the stem.
  float overlap = 22.0;
  float py = -overlap + (position.y + 0.5) * (stem + head + overlap);
  float px = position.x * head;
  clip.xy += (vec2(px, py) / (resolution * 0.5)) * clip.w;

  float headCenter = stem + head * 0.5;
  vBeaconUv = vec2(px, py - headCenter) / (head * 0.5);
  vStem = stem;
  vPy = py;
  vColor = auraColor;
  vPhase = auraPhase;
  gl_Position = clip;
}
`,We=`
uniform float uTime;
uniform float uIntensity;
uniform float uPulseSpeed;
uniform float uPulseAmplitude;
uniform float uBeaconMark;

varying vec3 vColor;
varying float vPhase;
varying vec2 vBeaconUv;
varying float vStem;
varying float vPy;

void main() {
  vec2 p = vBeaconUv;
  float r = length(p);
  float head = 0.0;
  if (r <= 1.0) {
    float disc = pow(1.0 - r, 1.7);
    float core = pow(1.0 - smoothstep(0.0, 0.26, r), 1.15);
    float armX = exp(-abs(p.x) * 11.0) * smoothstep(1.0, 0.12, abs(p.y));
    float armY = exp(-abs(p.y) * 11.0) * smoothstep(1.0, 0.12, abs(p.x));
    // Ordinal spikes: diagonal ticks that stay off the center, not a cross.
    vec2 o = vec2(p.x - p.y, p.x + p.y) * 0.70710678;
    float spikeA = exp(-abs(o.x) * 16.0) * smoothstep(0.16, 0.38, abs(o.y)) * smoothstep(1.02, 0.48, abs(o.y));
    float spikeB = exp(-abs(o.y) * 16.0) * smoothstep(0.16, 0.38, abs(o.x)) * smoothstep(1.02, 0.48, abs(o.x));
    float mark = uBeaconMark < 0.5 ? max(armX, armY) : max(spikeA, spikeB);
    head = disc * 0.8 + core + mark * 0.7;
  }

  // py is 0 on the top face and positive toward the head.
  float y = vPy;
  float stemCore = exp(-abs(p.x) * 28.0);
  float stemGlow = exp(-abs(p.x) * 7.0);
  float stemBody = smoothstep(-12.0, -1.0, y) * (1.0 - smoothstep(vStem - 1.0, vStem + 5.0, y));
  float stem = stemBody * (stemCore * 0.95 + stemGlow * 0.28);

  if (r > 1.0 && stem < 0.02) discard;

  float glow = uIntensity * (head + stem);
  glow *= 1.0 + uPulseAmplitude * sin(uTime * uPulseSpeed + vPhase);
  glow = max(glow, 0.0);
  if (glow < 0.004) discard;
  gl_FragColor = vec4(vColor * glow, 1.0);
}
`,Ge=`
${T}
${E}

attribute vec3 auraColor;
attribute float auraPhase;

uniform float uObjectTop;
uniform float uPillarRadius;
uniform float uPoolRadiusScale;
uniform float uPoolLift;

varying vec3 vColor;
varying float vPhase;
varying float vRadial;

void main() {
  float factor = collisionAwareAdaptiveScaleFactorFor(adaptiveScaleSize);
  float objectTop = max(uObjectTop, 0.05);
  float poolR = max(uPillarRadius, 0.05) * max(uPoolRadiusScale, 0.05);
  // CircleGeometry lies in XY; createFlagBeaconPoolMesh rotates it into XZ.
  vec3 local = vec3(
    position.x * poolR,
    objectTop + max(uPoolLift, 0.0),
    position.z * poolR
  ) * factor;

  vec4 world = vec4(local, 1.0);
  #ifdef USE_INSTANCING
    world = instanceMatrix * world;
  #endif

  vRadial = length(position.xz);
  vColor = auraColor;
  vPhase = auraPhase;
  gl_Position = projectionMatrix * modelViewMatrix * world;
}
`,Ke=`
uniform float uTime;
uniform float uIntensity;
uniform float uPulseSpeed;
uniform float uPulseAmplitude;
uniform float uStemPresence;

varying vec3 vColor;
varying float vPhase;
varying float vRadial;

void main() {
  float r = clamp(vRadial, 0.0, 1.0);
  float falloff = pow(1.0 - r, 3.4);
  float core = pow(1.0 - smoothstep(0.0, 0.28, r), 1.8);
  float glow = uIntensity * (core * 0.55 + falloff * 0.22);
  glow *= 1.0 + uPulseAmplitude * sin(uTime * uPulseSpeed + vPhase);
  glow *= clamp(uStemPresence, 0.0, 1.0);
  glow *= 0.18;
  glow = max(glow, 0.0);
  if (glow < 0.004) discard;
  gl_FragColor = vec4(vColor * glow, 1.0);
}
`,qe=`
${T}
${E}

attribute vec3 auraColor;
attribute float auraPhase;

uniform float uFaceOffset;
uniform float uTime;
uniform float uPulseSpeed;
uniform float uPulseAmplitude;
uniform float uNoiseScale;
uniform float uAnimMode;
uniform float uPillarHeight;
uniform float uObjectTop;
uniform float uPillarRadius;

varying vec3 vColor;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vPhase;
varying float vMetersPerPixel;
varying float vPillarT;
varying float vRadial;

float hash11(float n) {
  return fract(sin(n) * 43758.5453123);
}

void main() {
  float factor = collisionAwareAdaptiveScaleFactorFor(adaptiveScaleSize);
  vec3 nrm = normalize(normal);
  vec3 shaped = position;
  float pillarT = 0.0;
  float radial = 0.0;
  // Light pillar: unit cylinder (y in [-0.5, 0.5]) rooted at the bottom of the form.
  if (uAnimMode > 2.5) {
    pillarT = clamp(position.y + 0.5, 0.0, 1.0);
    radial = length(position.xz) / max(uPillarRadius, 0.0001);
    float objectTop = max(uObjectTop, 0.05);
    float rise = objectTop * max(uPillarHeight, 0.0);
    shaped = vec3(position.x, pillarT * rise, position.z);
  }

  float offset = uFaceOffset;
  if (uAnimMode > 0.5 && uAnimMode < 1.5) {
    float n = hash11(dot(position, vec3(17.1, 31.7, 13.9)) + uTime * uPulseSpeed);
    offset += uFaceOffset * uPulseAmplitude * (n * 2.0 - 1.0) * 0.35;
  }

  // Inflate after instance scale. Thickness is a fraction of the shortest axis
  // so height does not explode the caps. Offset along the object normal with
  // rotation only — inverse-transpose would flatten +Y on tall pillars and
  // glue the top face to the mesh. The light pillar is already placed.
  vec4 instPos = vec4(shaped * factor, 1.0);
  vec3 worldN = nrm;
  float thickness = offset * factor;
  #ifdef USE_INSTANCING
    mat3 im = mat3(instanceMatrix);
    float sx = max(length(im[0]), 0.000001);
    float sy = max(length(im[1]), 0.000001);
    float sz = max(length(im[2]), 0.000001);
    thickness *= min(sx, min(sy, sz));
    instPos = instanceMatrix * instPos;
    worldN = normalize(
      im[0] * (nrm.x / sx) +
      im[1] * (nrm.y / sy) +
      im[2] * (nrm.z / sz)
    );
    if (uAnimMode < 2.5) {
      instPos.xyz += worldN * thickness;
    }
  #else
    if (uAnimMode < 2.5) {
      instPos.xyz += nrm * thickness;
    }
  #endif

  vec4 world = modelMatrix * instPos;
  worldN = normalize(mat3(modelMatrix) * worldN);

  vWorldPos = world.xyz;
  vWorldNormal = worldN;
  vColor = auraColor;
  vPhase = auraPhase;
  vMetersPerPixel = max(uAdaptiveMetersPerPixel, 0.000001);
  vPillarT = pillarT;
  vRadial = radial;

  gl_Position = projectionMatrix * modelViewMatrix * instPos;
}
`,Je=`
uniform float uTime;
uniform float uIntensity;
uniform float uPulseSpeed;
uniform float uPulseAmplitude;
uniform float uFalloff;
uniform float uNoiseScale;
uniform float uAnimMode;
uniform vec3 uFresnelCameraPos;

varying vec3 vColor;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vPhase;
varying float vMetersPerPixel;
varying float vPillarT;
varying float vRadial;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * valueNoise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

float causticField(vec2 p, float t) {
  float a = 0.0;
  vec2 q = p;
  for (int i = 0; i < 3; i++) {
    q = vec2(
      q.x * 0.82 - q.y * 0.57,
      q.x * 0.57 + q.y * 0.82
    );
    q += 0.18 * vec2(sin(q.y * 2.7 + t), cos(q.x * 2.3 - t * 0.85));
    a += 1.0 / (0.35 + abs(sin(q.x) + sin(q.y)));
  }
  return pow(clamp(a * 0.22, 0.0, 1.0), 3.2);
}

void main() {
  vec3 n = normalize(vWorldNormal);
  vec3 viewDir = normalize(uFresnelCameraPos - vWorldPos);
  float ndotv = abs(dot(n, viewDir));
  float fresnel = pow(clamp(1.0 - ndotv, 0.0, 1.0), max(uFalloff, 0.001));
  float glow = uIntensity * fresnel;
  float t = uTime * uPulseSpeed;
  // World meters → CSS pixels so pattern grain does not densify or vanish with zoom.
  vec2 zoomUv = vWorldPos.xz / max(vMetersPerPixel, 0.000001) * 0.04 * uNoiseScale;

  if (uAnimMode > 2.5) {
    // Short cylindrical border: bright rim at the object, fading upward.
    float vertical = pow(1.0 - clamp(vPillarT, 0.0, 1.0), 1.55);
    float ring = smoothstep(0.55, 0.92, vRadial);
    ring *= 1.0 - smoothstep(1.0, 1.16, vRadial);
    float rim = pow(clamp(1.0 - ndotv, 0.0, 1.0), 1.35);
    glow = uIntensity * vertical * max(ring, rim * smoothstep(0.72, 1.0, vRadial));
    glow *= 1.0 + uPulseAmplitude * sin(t + vPhase);
  } else if (uAnimMode < 0.5) {
    glow *= 1.0 + uPulseAmplitude * sin(t + vPhase);
  } else if (uAnimMode < 1.5) {
    float nse = fbm(zoomUv + vec2(t * 0.35, t * 0.22 + vPhase));
    glow *= mix(1.0 - uPulseAmplitude, 1.0 + uPulseAmplitude, nse);
  } else {
    float caust = causticField(zoomUv, t);
    float bounce = pow(max(-n.y, 0.0), 1.4);
    float sparkle = caust * mix(0.35, 1.35, bounce);
    glow = uIntensity * (fresnel * 0.45 + sparkle * (0.55 + uPulseAmplitude));
  }

  glow = max(glow, 0.0);
  if (glow < 0.004) discard;
  gl_FragColor = vec4(vColor * glow, 1.0);
}
`,Ye=`
varying vec3 vColor;

void main() {
  gl_FragColor = vec4(vColor, 1.0);
}
`,Xe=`
${T}
attribute vec3 flagColor;
attribute float flagCovered;

varying vec3 vFlagColor;
varying float vFlagCovered;

void main() {
  vec3 pos = position;
  pos.y *= adaptiveScaleFactorFor(adaptiveScaleSize);
  vFlagColor = flagColor;
  vFlagCovered = flagCovered;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`,Ze=`
varying vec3 vFlagColor;
varying float vFlagCovered;

void main() {
  if (vFlagCovered < 0.5) discard;
  gl_FragColor = vec4(vFlagColor, 1.0);
}
`,Qe=`
attribute float instanceRadiusMul;
attribute vec3 flagColor;
attribute float flagCovered;

uniform float uRadiusMeters;
uniform float uAltitude;

varying vec3 vFlagColor;
varying float vFlagCovered;
varying vec2 vLocal;

void main() {
  float radius = max(uRadiusMeters * instanceRadiusMul, 1.0);
  vec2 local = position.xz * radius;

  vec4 center = vec4(0.0);
  #ifdef USE_INSTANCING
    center = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  #endif

  vec3 worldPos = center.xyz + vec3(local.x, 0.0, local.y);
  worldPos.y = uAltitude;

  vLocal = position.xz;
  vFlagColor = flagColor;
  vFlagCovered = flagCovered;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
}
`,$e=`
varying vec3 vFlagColor;
varying float vFlagCovered;
varying vec2 vLocal;

void main() {
  if (vFlagCovered < 0.5) discard;
  if (dot(vLocal, vLocal) > 1.0) discard;
  gl_FragColor = vec4(vFlagColor, 1.0);
}
`,et=`
uniform sampler2D tMask;
uniform sampler2D tBlur;
uniform vec2 uTexel;
uniform float uIntensity;
uniform float uTime;
uniform float uPulseSpeed;
uniform float uPulseAmplitude;
uniform float uPulseEnabled;
uniform float uDashesEnabled;
uniform float uWhiteMix;

varying vec2 vUv;

void main() {
  vec4 mask = texture2D(tMask, vUv);
  vec4 blur = texture2D(tBlur, vUv);
  float stroke = clamp(blur.a - mask.a, 0.0, 1.0);
  if (stroke < 0.004) discard;

  vec3 tint = blur.rgb / max(blur.a, 0.0001);
  vec3 color = mix(tint, vec3(1.0), clamp(uWhiteMix, 0.0, 1.0));

  float pulse = 1.0;
  if (uPulseEnabled > 0.5) {
    float wave = 0.5 + 0.5 * sin(uTime * uPulseSpeed);
    pulse = mix(1.0 - uPulseAmplitude, 1.0, wave);
  }

  float dash = 1.0;
  if (uDashesEnabled > 0.5) {
    float left = texture2D(tBlur, vUv - vec2(uTexel.x, 0.0)).a;
    float right = texture2D(tBlur, vUv + vec2(uTexel.x, 0.0)).a;
    float down = texture2D(tBlur, vUv - vec2(0.0, uTexel.y)).a;
    float up = texture2D(tBlur, vUv + vec2(0.0, uTexel.y)).a;
    vec2 grad = vec2(right - left, up - down);
    float glen = length(grad);
    vec2 tangent = glen > 0.0001 ? vec2(-grad.y, grad.x) / glen : vec2(1.0, 0.0);
    float along = dot(gl_FragCoord.xy, tangent);
    float phase = fract(along / 12.0 - uTime * max(uPulseSpeed, 0.15) * 0.85);
    dash = step(0.5, phase);
  }

  float alpha = clamp(stroke * pulse * dash * uIntensity, 0.0, 1.0);
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(color, alpha);
}
`,tt=`
uniform sampler2D tMask;
uniform sampler2D tBlur;
uniform vec2 uTexel;
uniform float uTime;
uniform float uPulseSpeed;
uniform float uDashesEnabled;
uniform float uBloomWhiteMix;

varying vec2 vUv;

void main() {
  vec4 mask = texture2D(tMask, vUv);
  vec4 blur = texture2D(tBlur, vUv);
  float stroke = clamp(blur.a - mask.a, 0.0, 1.0);
  if (stroke < 0.004) discard;

  vec3 tint = blur.rgb / max(blur.a, 0.0001);
  vec3 color = mix(tint, vec3(1.0), clamp(uBloomWhiteMix, 0.0, 1.0));

  float dash = 1.0;
  if (uDashesEnabled > 0.5) {
    float left = texture2D(tBlur, vUv - vec2(uTexel.x, 0.0)).a;
    float right = texture2D(tBlur, vUv + vec2(uTexel.x, 0.0)).a;
    float down = texture2D(tBlur, vUv - vec2(0.0, uTexel.y)).a;
    float up = texture2D(tBlur, vUv + vec2(0.0, uTexel.y)).a;
    vec2 grad = vec2(right - left, up - down);
    float glen = length(grad);
    vec2 tangent = glen > 0.0001 ? vec2(-grad.y, grad.x) / glen : vec2(1.0, 0.0);
    float along = dot(gl_FragCoord.xy, tangent);
    float phase = fract(along / 12.0 - uTime * max(uPulseSpeed, 0.15) * 0.85);
    dash = step(0.5, phase);
  }

  float alpha = stroke * dash;
  if (alpha < 0.004) discard;
  vec3 halo = color * alpha * 2.4;
  gl_FragColor = vec4(halo, alpha);
}
`,nt=`
uniform sampler2D tBloom;
uniform vec2 uTexel;
uniform float uStrength;
uniform float uTime;
uniform float uPulseSpeed;

varying vec2 vUv;

void main() {
  vec2 t = uTexel;
  vec3 color = texture2D(tBloom, vUv).rgb * 0.25;
  color += texture2D(tBloom, vUv + vec2(t.x, 0.0)).rgb * 0.125;
  color += texture2D(tBloom, vUv - vec2(t.x, 0.0)).rgb * 0.125;
  color += texture2D(tBloom, vUv + vec2(0.0, t.y)).rgb * 0.125;
  color += texture2D(tBloom, vUv - vec2(0.0, t.y)).rgb * 0.125;
  color += texture2D(tBloom, vUv + vec2(t.x, t.y)).rgb * 0.0625;
  color += texture2D(tBloom, vUv + vec2(t.x, -t.y)).rgb * 0.0625;
  color += texture2D(tBloom, vUv + vec2(-t.x, t.y)).rgb * 0.0625;
  color += texture2D(tBloom, vUv + vec2(-t.x, -t.y)).rgb * 0.0625;
  float speed = max(uPulseSpeed, 0.45);
  float breathe = 0.58 + 0.42 * sin(uTime * speed);
  color *= uStrength * breathe;
  gl_FragColor = vec4(color, 1.0);
}
`,D={minFilter:ee,magFilter:ee,format:h,type:n,depthBuffer:!0,stencilBuffer:!1};function rt(e,t,n){let r=m.clamp(n,.15,.75);return{width:Math.max(1,Math.floor(e*r)),height:Math.max(1,Math.floor(t*r))}}function it(){let t=new e;return t.setAttribute(`position`,new l([-1,-1,0,3,-1,0,-1,3,0],3)),t.setAttribute(`uv`,new l([0,0,2,0,0,2],2)),t}function at(e){return{framebuffer:e.getParameter(e.FRAMEBUFFER_BINDING),viewport:Int32Array.from(e.getParameter(e.VIEWPORT)),scissor:Int32Array.from(e.getParameter(e.SCISSOR_BOX)),scissorTest:!!e.getParameter(e.SCISSOR_TEST)}}function ot(e,t){e.bindFramebuffer(e.FRAMEBUFFER,t.framebuffer),e.viewport(t.viewport[0],t.viewport[1],t.viewport[2],t.viewport[3]),e.scissor(t.scissor[0],t.scissor[1],t.scissor[2],t.scissor[3]),t.scissorTest?e.enable(e.SCISSOR_TEST):e.disable(e.SCISSOR_TEST)}function st(e){let t=e.domElement,n=Math.max(e.getPixelRatio(),1e-6),r=t.width/n,i=t.height/n;e.setViewport(0,0,r,i),e.setScissor(0,0,r,i)}var ct=class{captureTarget;blurTargetA;blurTargetB;blurScene=new s;blurCamera=new y(-1,1,1,-1,0,1);blurMaterial;compositeScene=new s;compositeCamera=new y(-1,1,1,-1,0,1);compositeMaterial;samples=[];lastMs=0;width=1;height=1;enabled=!1;constructor(){this.captureTarget=new t(1,1,D),this.blurTargetA=new t(1,1,{...D,depthBuffer:!1}),this.blurTargetB=new t(1,1,{...D,depthBuffer:!1}),this.blurCamera.matrixWorldAutoUpdate=!1,this.compositeCamera.matrixWorldAutoUpdate=!1,this.blurMaterial=new c({uniforms:{tDiffuse:{value:null},direction:{value:new u(1,0)},radius:{value:1},resolution:{value:new u(1,1)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform vec2 direction;
        uniform float radius;
        uniform vec2 resolution;
        varying vec2 vUv;
        void main() {
          vec2 stepUv = direction * radius / resolution;
          vec3 color = texture2D(tDiffuse, vUv).rgb * 0.227027;
          color += texture2D(tDiffuse, vUv + stepUv * 1.384615).rgb * 0.316216;
          color += texture2D(tDiffuse, vUv - stepUv * 1.384615).rgb * 0.316216;
          color += texture2D(tDiffuse, vUv + stepUv * 3.230769).rgb * 0.070270;
          color += texture2D(tDiffuse, vUv - stepUv * 3.230769).rgb * 0.070270;
          gl_FragColor = vec4(color, 1.0);
        }
      `,depthTest:!1,depthWrite:!1,toneMapped:!1});let e=new _(it(),this.blurMaterial);e.frustumCulled=!1,this.blurScene.add(e),this.compositeMaterial=new c({uniforms:{tBloom:{value:this.blurTargetB.texture},uStrength:{value:1}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tBloom;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          vec3 color = texture2D(tBloom, vUv).rgb * uStrength;
          if (dot(color, vec3(0.333)) < 0.004) discard;
          gl_FragColor = vec4(color, 1.0);
        }
      `,blending:2,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1});let n=new _(it(),this.compositeMaterial);n.frustumCulled=!1,this.compositeScene.add(n)}disable(){this.enabled=!1,this.lastMs=0,this.samples.length=0,this.width=0,this.height=0}getStats(){let e=this.samples.length===0?0:this.samples.reduce((e,t)=>e+t,0)/this.samples.length;return{enabled:this.enabled,lastMs:this.lastMs,averageMs:e,amortizedMs:e,width:this.width,height:this.height}}captureAndBlur(e,t,n,r,i,a,o){if(this.enabled=r,!r)return;let s=e.getContext(),c=at(s),{width:l,height:u}=rt(s.drawingBufferWidth,s.drawingBufferHeight,o);this.setSize(l,u);let d=performance.now(),f=e.getRenderTarget(),m=e.autoClear,h=new p,g=e.getClearAlpha();e.getClearColor(h);let _=n.layers.mask;try{n.layers.set(2),e.autoClear=!0,e.setClearColor(0,0),e.setRenderTarget(this.captureTarget),e.clear(),e.render(t,n),this.blurMaterial.uniforms.resolution.value.set(l,u),this.blurMaterial.uniforms.radius.value=Math.max(.4,a),this.blurMaterial.uniforms.tDiffuse.value=this.captureTarget.texture,this.blurMaterial.uniforms.direction.value.set(1,0),e.setRenderTarget(this.blurTargetA),e.clear(),e.render(this.blurScene,this.blurCamera),this.blurMaterial.uniforms.tDiffuse.value=this.blurTargetA.texture,this.blurMaterial.uniforms.direction.value.set(0,1),e.setRenderTarget(this.blurTargetB),e.clear(),e.render(this.blurScene,this.blurCamera),this.compositeMaterial.uniforms.uStrength.value=i,this.compositeMaterial.uniforms.tBloom.value=this.blurTargetB.texture}finally{n.layers.mask=_,e.setRenderTarget(f),e.autoClear=m,e.setClearColor(h,g),ot(s,c)}this.lastMs=performance.now()-d,this.samples.push(this.lastMs),this.samples.length>30&&this.samples.shift()}composite(e){if(!this.enabled)return;let t=e.autoClear;e.autoClear=!1,st(e),e.render(this.compositeScene,this.compositeCamera),e.autoClear=t}dispose(){this.captureTarget.dispose(),this.blurTargetA.dispose(),this.blurTargetB.dispose(),this.blurMaterial.dispose(),this.compositeMaterial.dispose(),this.blurScene.children[0]?.geometry.dispose(),this.compositeScene.children[0]?.geometry.dispose()}setSize(e,t){(this.width!==e||this.height!==t)&&(this.width=e,this.height=t,this.captureTarget.setSize(e,t),this.blurTargetA.setSize(e,t),this.blurTargetB.setSize(e,t))}},O=new o,k=new p,A={enabled:!0,assignMode:`random`,coverage:.35,positiveColor:`#04ef00`,neutralColor:`#1381ef`,negativeColor:`#ff5a5f`,intensity:1.6,animation:`pillar`,pulseSpeed:.8,pulseAmplitude:.44,faceOffset:.06,noiseScale:3.5,falloff:1.8,pillarBase:!0,pillarHeight:.38,pillarBeaconSize:21,pillarBeaconMark:`ordinal`,pillarStemSize:74,pillarLight:1.45,syncPulse:!0,bloomEnabled:!1,bloomStrength:1.1,bloomRadius:1.6,bloomResolution:.35,outlinePulse:!0,outlineDashes:!1,outlineWidth:2,outlineWidthFollowsZoom:!1,outlineWidthZoom:14,outlineBloom:!0,outlineBloomStrength:1.15},lt={pulse:0,noise:1,caustic:2,outline:0,pillar:3},ut=1.06,dt=[`negative`,`neutral`,`positive`];function j(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return(t>>>0)/4294967296}function M(e){let t=1/0,n=-1/0;for(let r of e)typeof r.value==`number`&&Number.isFinite(r.value)&&(t=Math.min(t,r.value),n=Math.max(n,r.value));return!Number.isFinite(t)||!Number.isFinite(n)||t===n?null:{min:t,max:n}}function N(e,t){return t<=0?!1:t>=1||j(`coverage:${e}`)<t}function P(e,t,n){if(t===`value`&&n&&typeof e.value==`number`&&Number.isFinite(e.value)){let t=(e.value-n.min)/(n.max-n.min);return t<1/3?`negative`:t<2/3?`neutral`:`positive`}let r=j(e.id);return dt[Math.min(2,Math.floor(r*3))]}function ft(e,t){return t?0:j(`phase:${e}`)*Math.PI*2}function pt(e){return e.map(e=>({id:e.id,value:e.value}))}function F(e,t){return e===`positive`?t.positiveColor:e===`negative`?t.negativeColor:t.neutralColor}function mt(e){return!e.enabled||e.pulseSpeed<=0?!1:e.animation===`pulse`||e.animation===`pillar`?e.pulseAmplitude>0:!0}function ht(e,t){return`${e??`fallback`}:${t===`pillar`?`pillar`:`shell`}`}function gt(e){if(!e)return{top:1,radius:.5};e.boundingBox||e.computeBoundingBox();let t=e.boundingBox;if(!t)return{top:1,radius:.5};let n=Math.max(t.max.x,-t.min.x,t.max.z,-t.min.z,.05);return{top:Math.max(t.max.y,.05),radius:n}}function _t(e){return e.enabled?e.outlineBloom&&e.outlineBloomStrength>0?!0:e.pulseSpeed<=0?!1:e.outlinePulse||e.outlineDashes:!1}function vt(){return new a(.5,2)}var yt=[`adaptiveScaleSize`,`adaptiveScaleCap`,`featureOpacity`,`instanceSize`,`instanceBevelRadius`,`auraPhase`,`auraColor`];function bt(e){e.boundingBox||e.computeBoundingBox();let t=e.boundingBox;!t||t.min.y>=-1e-4||(e.translate(0,-t.min.y,0),e.boundingBox=null,e.boundingSphere=null)}function xt(e){for(let t of Object.keys(e.attributes))t!==`position`&&e.deleteAttribute(t);let t=d(e);return t!==e&&e.dispose(),bt(t),t.computeVertexNormals(),t}function I(e,t){let n=new Float32Array(t),r=new Float32Array(t);r.fill(w),e.setAttribute(`adaptiveScaleSize`,new f(n,1)),e.setAttribute(`adaptiveScaleCap`,new f(r,1)),e.setAttribute(`auraPhase`,new f(new Float32Array(t),1)),e.setAttribute(`auraColor`,new f(new Float32Array(t*3),3))}function St(e,t){let n=e?e.clone():vt();for(let e of yt)n.deleteAttribute(e);let r=xt(n);return I(r,t),r}function Ct(e,t){let n=gt(e),r=n.radius*ut,a=new i(r,r,1,48,1,!1);return I(a,t),a.userData.objectTop=n.top,a.userData.pillarRadius=r,a}function wt(e=A){let t={uTime:{value:0},uIntensity:{value:e.intensity},uPulseSpeed:{value:e.pulseSpeed},uPulseAmplitude:{value:e.pulseAmplitude},uObjectTop:{value:1},uPillarRadius:{value:.5},uBeaconPixels:{value:e.pillarBeaconSize},uStemPixels:{value:e.pillarStemSize},uBeaconMark:{value:+(e.pillarBeaconMark===`ordinal`)},uResolution:{value:new u(1,1)},uFresnelCameraPos:{value:new r},uAdaptiveScaleEnabled:{value:0},uAdaptiveMetersPerPixel:{value:1},uAdaptiveMinPixels:{value:8},uAdaptiveMaxPixels:{value:64},uCollisionAwareEnabled:{value:1}},n=new c({uniforms:t,vertexShader:Ue,fragmentShader:We,transparent:!0,depthWrite:!1,depthTest:!1,blending:2,toneMapped:!1,fog:!1});return n.defines={...n.defines??{},USE_INSTANCING:``},n}function Tt(e,t){let n=e.uniforms;n.uIntensity.value=t.intensity,n.uPulseSpeed.value=t.pulseSpeed,n.uPulseAmplitude.value=t.pulseAmplitude,n.uBeaconMark.value=+(t.pillarBeaconMark===`ordinal`)}function Et(e,t){return e===`cross`||e===`ordinal`?e:t}function Dt(e,t,n,r,i,a){let o=e.uniforms,s=Math.max(1,r),c=Math.max(1,i),l=a>1?s/a:1;o.uBeaconPixels.value=Math.max(1,t)*l,o.uStemPixels.value=Math.max(0,n)*l,o.uResolution.value.set(s,c)}function Ot(e,t,n){let r=e.uniforms;r.uObjectTop.value=t,r.uPillarRadius.value=n}function kt(e,t,n){if(t<=0)return null;let r=new g(1,1);I(r,t);let i=new b(r,e,t);return i.instanceMatrix.setUsage(x),i.frustumCulled=n,i.renderOrder=4,i.count=0,i}var At=.2,jt=.003;function Mt(e=A){let t={uTime:{value:0},uIntensity:{value:e.intensity},uPulseSpeed:{value:e.pulseSpeed},uPulseAmplitude:{value:e.pulseAmplitude},uObjectTop:{value:1},uPillarRadius:{value:.5},uPoolRadiusScale:{value:At},uPoolLift:{value:jt},uStemPresence:{value:+(e.pillarStemSize>0)},uAdaptiveScaleEnabled:{value:0},uAdaptiveMetersPerPixel:{value:1},uAdaptiveMinPixels:{value:8},uAdaptiveMaxPixels:{value:64},uCollisionAwareEnabled:{value:1}},n=new c({uniforms:t,vertexShader:Ge,fragmentShader:Ke,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:2,toneMapped:!1,fog:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});return n.defines={...n.defines??{},USE_INSTANCING:``},n}function Nt(e,t){let n=e.uniforms;n.uIntensity.value=t.intensity,n.uPulseSpeed.value=t.pulseSpeed,n.uPulseAmplitude.value=t.pulseAmplitude,n.uStemPresence.value=+(t.pillarStemSize>0)}function Pt(e,t,n){let r=e.uniforms;r.uObjectTop.value=t,r.uPillarRadius.value=n}function Ft(e,t){let n=e.uniforms;n.uStemPresence.value=+(t>0)}function It(e,t,n){if(t<=0)return null;let r=new v(1,48);r.rotateX(-Math.PI/2),I(r,t);let i=new b(r,e,t);return i.instanceMatrix.setUsage(x),i.frustumCulled=n,i.renderOrder=3,i.count=0,i}function Lt(e=A){let t={uFaceOffset:{value:e.faceOffset},uTime:{value:0},uIntensity:{value:e.intensity},uPulseSpeed:{value:e.pulseSpeed},uPulseAmplitude:{value:e.pulseAmplitude},uFalloff:{value:e.falloff},uNoiseScale:{value:e.noiseScale},uAnimMode:{value:lt[e.animation]},uPillarHeight:{value:e.pillarHeight},uObjectTop:{value:1},uPillarRadius:{value:.5},uFresnelCameraPos:{value:new r},uAdaptiveScaleEnabled:{value:0},uAdaptiveMetersPerPixel:{value:1},uAdaptiveMinPixels:{value:8},uAdaptiveMaxPixels:{value:64},uCollisionAwareEnabled:{value:1}},n=new c({uniforms:t,vertexShader:qe,fragmentShader:Je,transparent:!0,depthWrite:!1,depthTest:!0,side:0,blending:2,toneMapped:!1,fog:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});return n.defines={...n.defines??{},USE_INSTANCING:``},n}function Rt(e=A){let t=Lt(e);t.fragmentShader=Ye,t.transparent=!1,t.depthWrite=!0,t.depthTest=!0,t.blending=0,t.side=2,t.toneMapped=!1,t.polygonOffset=!1;let n=t.uniforms;return n.uFaceOffset.value=0,n.uAnimMode.value=0,t.needsUpdate=!0,t}function zt(e,t){let n=e.uniforms;n.uFaceOffset.value=t.faceOffset,n.uIntensity.value=t.intensity,n.uPulseSpeed.value=t.pulseSpeed,n.uPulseAmplitude.value=t.pulseAmplitude,n.uFalloff.value=t.falloff,n.uNoiseScale.value=t.noiseScale,n.uAnimMode.value=lt[t.animation],n.uPillarHeight.value=t.pillarHeight;let r=t.animation===`pillar`?2:0;e.side!==r&&(e.side=r,e.needsUpdate=!0)}function Bt(e,t){let n=e.uniforms;n.uTime.value=t}function Vt(e,t){e.uniforms.uFresnelCameraPos.value.copy(t)}function Ht(e,t){let n=e.uniforms;n.uAdaptiveScaleEnabled.value=+!!t.enabled,n.uAdaptiveMetersPerPixel.value=t.metersPerPixel,n.uAdaptiveMinPixels.value=t.minPixels,n.uAdaptiveMaxPixels.value=t.maxPixels,n.uCollisionAwareEnabled.value=+!!t.collisionAware}function Ut(e,t,n,r,i=`pulse`){if(t<=0)return null;let a=i===`pillar`,o=a?Ct(r,t):St(r,t);if(a){let t=e.uniforms;t.uObjectTop.value=Number(o.userData.objectTop)||1,t.uPillarRadius.value=Number(o.userData.pillarRadius)||.5}let s=new b(o,e,t);return s.instanceMatrix.setUsage(x),s.frustumCulled=n,s.renderOrder=2,s.count=0,s.layers.enable(2),s.userData.sourceGeometryUuid=ht(r?.uuid,i),s}function Wt(e,t,n,r,i){let a=e.instanceMatrix.count,o=e.geometry,s=o.getAttribute(`adaptiveScaleSize`),c=o.getAttribute(`adaptiveScaleCap`),l=o.getAttribute(`auraPhase`),u=o.getAttribute(`auraColor`),d=M(n),f=i.coverage??1,p=0;for(let o=0;o<r.length&&p<a;o++){let a=r[o],m=t[a],h=n[a]??{id:String(a)};if(!N(h.id,f))continue;let g=P(h,i.assignMode,d);O.position.set(m.x,m.y,m.z),O.scale.set(m.sx,m.sy,m.sz),O.rotation.set(0,m.yaw,0),O.updateMatrix(),e.setMatrixAt(p,O.matrix),s&&s.setX(p,m.adaptiveSize),c&&c.setX(p,m.scaleCap),l&&l.setX(p,ft(h.id,i.syncPulse)),k.set(F(g,i)),u&&u.setXYZ(p,k.r,k.g,k.b),p+=1}e.count=p,e.instanceMatrix.needsUpdate=!0,e.computeBoundingSphere(),s&&(s.needsUpdate=!0),c&&(c.needsUpdate=!0),l&&(l.needsUpdate=!0),u&&(u.needsUpdate=!0)}function Gt(e,t,n,r){let i=e.geometry.getAttribute(`pillarColor`),a=e.geometry.getAttribute(`pillarLit`);if(!i||!a)return;let o=r.enabled&&r.animation===`pillar`&&r.pillarBase!==!1,s=M(t),c=r.coverage??1,l=Math.min(n.length,e.count,i.count);for(let e=0;e<l;e++){let l=n[e],u=t[l]??{id:String(l)},d=o&&N(u.id,c);if(a.setX(e,+!!d),d){let t=P(u,r.assignMode,s);k.set(F(t,r)),i.setXYZ(e,k.r,k.g,k.b)}}i.needsUpdate=!0,a.needsUpdate=!0}function Kt(e){e&&(e.geometry.dispose(),e.parent?.remove(e))}var qt=`thin-film`,Jt=[{id:qt,label:`Thin film`,stops:[]},{id:`blue-white`,label:`Blue → White`,stops:[`#2b61f5`,`#356eea`,`#4f86ea`,`#6a9ef3`,`#a8c9fa`,`#d8e6fd`,`#f7f9ff`]},{id:`purple-white`,label:`Purple → White`,stops:[`#5a2fc7`,`#764fd8`,`#9673e8`,`#b899f5`,`#d6c2fb`,`#e9ddff`,`#f6f2ff`]},{id:`teal-white`,label:`Teal → White`,stops:[`#159a7d`,`#23b899`,`#45cdb9`,`#94e8dc`,`#b8f0e6`,`#d5f8f2`,`#eefcfa`]},{id:`red-white`,label:`Red → White`,stops:[`#c62828`,`#f56b6b`,`#ff9292`,`#ffbbbb`,`#ffd5d5`,`#ffe7e7`,`#fff7f7`]},{id:`gold-white`,label:`Gold → White`,stops:[`#f59e0b`,`#fbbf24`,`#fcd34d`,`#fde68a`,`#fef3c7`,`#fef7d6`,`#fffbeb`]},{id:`default-cat`,label:`Default`,stops:[`#6a9ef0`,`#bdb6f4`,`#26ada0`,`#7ad488`,`#fceed6`,`#f38666`,`#cac5f6`,`#ed7986`,`#534d8f`,`#a8ded9`]},{id:`deep-cat`,label:`Deep`,stops:[`#557ec0`,`#4a438b`,`#329d93`,`#24502a`,`#90651d`,`#f9c3b3`,`#405f90`,`#f19ba4`,`#8b81ee`,`#3ec4b8`]},{id:`ember-cat`,label:`Ember`,stops:[`#823864`,`#f06840`,`#aa4073`,`#f6bcc3`,`#6f67be`,`#604313`,`#47a155`,`#25766e`,`#ecd09f`,`#7b6fe8`]},{id:`earth-cat`,label:`Earth`,stops:[`#cac5f6`,`#47a155`,`#38345f`,`#90651d`,`#572642`,`#25766e`,`#ed7986`,`#a66e0d`,`#a6c5f6`,`#aa4073`]},{id:`spectrum-cat`,label:`Spectrum`,stops:[`#47a155`,`#f6bcc3`,`#c08626`,`#0f4540`,`#7b6fe8`,`#65d0c6`,`#ae4b85`,`#c3d8f9`,`#dd73a6`,`#533706`]},{id:`red-white-blue`,label:`Red → White → Blue`,stops:[`#9f1d1d`,`#df3f3f`,`#f7a0a0`,`#f3f4f6`,`#cce4fb`,`#68b1ee`,`#1565c0`]},{id:`purple-white-teal`,label:`Purple → White → Teal`,stops:[`#6b21a8`,`#9333c9`,`#c084fc`,`#f3e8ff`,`#99f6e4`,`#2dd4bf`,`#0f766e`]},{id:`purple-white-green`,label:`Purple → White → Green`,stops:[`#8e00a8`,`#bd00d3`,`#ed75e7`,`#f7f7f7`,`#8bdc84`,`#2dbb25`,`#18851f`]},{id:`blue-white-lime`,label:`Blue → White → Lime`,stops:[`#002cd4`,`#245eeb`,`#7b79f2`,`#f7f7f7`,`#e5e676`,`#c9ca2d`,`#9c9d1c`]},{id:`dust`,label:`Dust`,stops:[`#f4e4c4`,`#ebc387`,`#e2a14a`,`#e18633`,`#e06a1c`,`#ad4f17`,`#7a3412`]},{id:`yellow-red`,label:`Yellow → Red`,stops:[`#ffffb2`,`#fed976`,`#feb24c`,`#fd8d3c`,`#fc4e2a`,`#e31a1c`,`#b10026`]},{id:`inferno`,label:`Inferno`,stops:[`#280b54`,`#65156e`,`#9f2a63`,`#d44842`,`#f57d15`,`#fac127`,`#fcffa4`]},{id:`magma`,label:`Magma`,stops:[`#2c115f`,`#5f187f`,`#982d80`,`#d3436e`,`#f8765c`,`#febb81`,`#fcfdbf`]},{id:`viridis`,label:`Viridis`,stops:[`#440154`,`#443983`,`#31688e`,`#21918c`,`#35b779`,`#90d743`,`#fde725`]},{id:`turbo`,label:`Turbo`,stops:[`#466be3`,`#28bceb`,`#2ef19c`,`#a4fc3c`,`#f3c63a`,`#fb8022`,`#900c00`]}];Object.fromEntries(Jt.map(e=>[e.label,e.id]));function Yt(e){return Jt.find(t=>t.id===e)??null}function Xt(e){return typeof e==`string`&&Yt(e)?e:qt}function Zt(e){let t=Math.sin((e+1)*12.9898)*43758.5453;return t-Math.floor(t)}function L(e,t){let n=Number.isFinite(e)?e:1,r=Number.isFinite(t)?t:1;return{min:Math.min(1,Math.max(0,Math.min(n,r))),max:Math.min(1,Math.max(0,Math.max(n,r)))}}function Qt(e,t,n){let r=L(t,n);return r.max-r.min<1e-8?r.min:r.min+Zt(e)*(r.max-r.min)}var $t=40075016.68557849,en=85.051129;function R(e,t){let n=typeof e==`number`?e:Number(e),r=typeof t==`number`?t:Number(t),i=Number.isFinite(n)&&n>=1?n:8;return{minPixels:i,maxPixels:Math.max(i,Number.isFinite(r)&&r>=1?r:64)}}function tn(e,t){let n=Number.isFinite(e)?e:0;return Math.cos((Number.isFinite(t)?Math.max(-85.051129,Math.min(en,t)):0)*Math.PI/180)*$t/(512*2**n)}function z(e){return e?.collisionAware!==!1}function nn(e,t,n=!0){return n?Math.min(e,Math.max(1,Number.isFinite(t)&&t>0?t:1/0)):e}function rn(e,t,n){if(!n.enabled||!Number.isFinite(e)||e<=0||!Number.isFinite(t)||t<=0)return 1;let r=R(n.minPixels,n.maxPixels),i=e/t;return Math.max(r.minPixels,Math.min(r.maxPixels,i))/i}function an(e,t,n){let r=R(n.minPixels,n.maxPixels);return{enabled:n.enabled,minPixels:r.minPixels,maxPixels:r.maxPixels,collisionAware:z(n),metersPerPixel:tn(e,t)}}var on={enabled:!0,viewportCoverage:.85,maxFull3d:5e3},sn=[96,36];function cn(e,t=on){let n=typeof e==`object`&&e?e:{},r=typeof n.viewportCoverage==`number`&&Number.isFinite(n.viewportCoverage)?n.viewportCoverage:t.viewportCoverage,i=typeof n.maxFull3d==`number`&&Number.isFinite(n.maxFull3d)?Math.round(n.maxFull3d):t.maxFull3d;return{enabled:typeof n.enabled==`boolean`?n.enabled:t.enabled,viewportCoverage:Math.min(1,Math.max(.35,r)),maxFull3d:Math.min(5e4,Math.max(1,i))}}function ln(e,t,n,r){let i=Number.isFinite(t)?Math.max(1,t):1,a=Number.isFinite(n)?Math.max(1,n):1,o=Number.isFinite(r)&&r>0?r:1;return Math.max(1,Math.min(1,Math.max(.35,e))*.5*Math.min(i,a)*o)}function un(e,t,n,r){if(t.length<=r)return{full3d:t,overflow:[]};let i=1/0,a=-1/0,o=1/0,s=-1/0;for(let n=0;n<t.length;n++){let r=e[t[n]];i=Math.min(i,r.x),a=Math.max(a,r.x),o=Math.min(o,r.z),s=Math.max(s,r.z)}let c=Math.max(a-i,.001),l=Math.max(s-o,.001),u=Math.max(1,Math.ceil(Math.sqrt(r))),d=u*u,f=new Int32Array(d).fill(-1),p=new Float64Array(d).fill(1/0),m=u/c,h=u/l;for(let r=0;r<t.length;r++){let a=t[r],s=e[a],c=Math.floor((s.x-i)*m),l=Math.floor((s.z-o)*h);c<0?c=0:c>=u&&(c=u-1),l<0?l=0:l>=u&&(l=u-1);let d=l*u+c,g=n[r];g<p[d]&&(p[d]=g,f[d]=a)}let g=[],_=[];for(let e=0;e<d;e++)f[e]>=0&&(g.push(f[e]),_.push(p[e]));let v=new Set(g);if(g.length>r){let e=g.map((e,t)=>t);e.sort((e,t)=>_[e]-_[t]);let n=Array(r);v.clear();for(let t=0;t<r;t++){let r=g[e[t]];n[t]=r,v.add(r)}let i=[];for(let e of t)v.has(e)||i.push(e);return{full3d:n,overflow:i}}if(g.length<r){let e=t.map((e,t)=>t);e.sort((e,t)=>n[e]-n[t]);for(let n=0;n<e.length&&g.length<r;n++){let r=t[e[n]];v.has(r)||(v.add(r),g.push(r))}}let y=[];for(let e of t)v.has(e)||y.push(e);return{full3d:g,overflow:y}}function dn(e,t,n,r,i){let a=e.length;if(a===0)return{full3d:[],lod2d:[]};if(!r.enabled){let e=Array(a);for(let t=0;t<a;t++)e[t]=t;return{full3d:e,lod2d:[]}}let o=Math.max(1,i),s=o*o,c=Math.max(1,Math.min(r.maxFull3d,a)),l=[],u=[],d=[];for(let r=0;r<a;r++){let i=e[r],a=i.x-t,o=i.z-n,c=a*a+o*o;c<=s?(l.push(r),u.push(c)):d.push(r)}let f=un(e,l,u,c);for(let e of f.overflow)d.push(e);return{full3d:f.full3d,lod2d:d}}function fn(e,t,n,r=1/0){return!Number.isFinite(e)||e<=0||!Number.isFinite(t)||t<=0?0:e*nn(rn(e,t,n),r,z(n))/t}function pn(e,t=sn){for(let n=0;n<t.length;n++)if(e>=t[n])return n;return t.length}function mn(e,t,n){let r=Math.max(1,n),i=Array.from({length:r},()=>[]);for(let n of e){let e=t(n);i[Math.min(r-1,Math.max(0,e))].push(n)}return i}function hn(e,t,n,r,i=800,a=0){let o=Number.isFinite(n)&&n>0?n:1,s=Math.max(40,o*8);return[+!!r.enabled,Math.round(r.viewportCoverage*100),r.maxFull3d,Math.round(e/s),Math.round(t/s),Math.round(Math.max(1,i)/16),Math.round(a/Math.max(1,o*4)),Math.round(Math.log2(o)*8)].join(`:`)}var gn=16,_n=960,vn=600,yn={color:`#ff5e62`,radiusMeters:280,radiusFromValue:!1,distortion:40,noiseScale:.015,octaves:3,animationSpeed:0,stemMinHeightMeters:8e3,stemMaxHeightMeters:42e3,stemWidthPixels:2.4,stemFadeStartZoom:9,stemFadeEndZoom:12.5},bn={radiusMeters:650,hoursPerSecond:4,residualSheen:.23,brightness:2.5,saturation:2,rimSheen:!0,rimThickness:.43,animateSheen:!0,sheenSpeed:.6,sheenMaskStrength:.8,sheenMaskScale:1,sheenPalette:`thin-film`,realisticSheen:!0,sheenStreakScale:1.5,sheenColorFade:.5,fillColor:`#000000`,trailNoise:.67,trailMaskScale:1.6,playing:!0,trailStrength:.02,trailOpacity:.42,showParticles:!1,showPathway:!0,pathwayOpacity:.37,showStem:!0,stemHeightMeters:24e3,stemWidthPixels:2.4,stemFadeStartZoom:7,stemFadeEndZoom:9.5},xn=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,Sn={view:`particles`,particlesExtruded:!0,placement:`flow`,blurCells:1.5,cellShape:`square`,hexSizeCells:2,coverage:1,heatmapExtruded:!1,heatmapHeightMeters:25e3,contourEnabled:!1,contourSpacing:`log`,contourStep:5,contourMajorEvery:5,contourStyle:`auto`,contourColor:`#ffffffcc`,contourOpacity:.7,contourWidth:1.5,contourLinesOnly:!1,pattern:`solid`,patternSpacing:8,patternStroke:3,signal:`pm10`,normalization:`percentile-power`,lowerPercentile:10,upperPercentile:99,heightExponent:.65,maxHeightMeters:28e3,turbulence:.22,windAmplitude:450,windConvention:`from`,particlesPerCell:4,pointSizeMeters:2400,maxPointPixels:28,opacity:.72,sizeFromIntensity:.65,opacityFromIntensity:.85,opacityExponent:.8,hoursPerSecond:1,playing:!0,frame:0,colorLow:`#f4e4c4`,colorMid:`#e2a14a`,colorHigh:`#e06a1c`,colorExtreme:`#7a3412`},Cn={view:`both`,scenario:`sim`,frame:60,playing:!0,hoursPerSecond:1.5,levelOffset:0,palette:`flood`,heatmapOpacity:.8,maxDepthMeters:3,depthBands:!1,bandStepMeters:.5,buildingSource:`auto`,surfaceFadeStartZoom:13.2,surfaceFadeEndZoom:14.6,surfaceOpacity:1,shallowColor:`#00d9ff`,deepColor:`#051c2f`,absorption:1.29,edgeSmoothing:1,shallowFadeMeters:.05,waveStrength:.43,waveSpeed:1.8,showHarbor:!0,terrain:!1,terrainExaggeration:1,simSource:`breach`,simSurgeMeters:2.7,simRainMmPerHour:90,simRainRecorded:!0,simRainTimeLapse:240,simBreachFlow:3e3,simBreachLng:-74.00337,simBreachLat:40.70581,simSubsteps:16,simSpeed:1,flowLines:!0,flowLineDensity:.25,flowLineSeconds:3.5,flowLineOpacity:1,flowLineColor:`#88d8eade`},wn=[`sandy`,`slr`,`stormwater-moderate-current`,`stormwater-moderate-2050`,`stormwater-extreme-2080`,`sim`];function B(e,t,n,r){let i=typeof e==`number`?e:Number(e);return Number.isFinite(i)?Math.min(r,Math.max(n,i)):t}function V(e,t=Cn){let n=typeof e==`object`&&e?e:{},r=(e,t)=>typeof e==`boolean`?e:t,i=B(n.surfaceFadeStartZoom,t.surfaceFadeStartZoom,8,20);return{view:n.view===`heatmap`||n.view===`surface`||n.view===`both`?n.view:t.view,scenario:wn.includes(n.scenario)?n.scenario:t.scenario,frame:B(n.frame,t.frame,0,1e5),playing:r(n.playing,t.playing),hoursPerSecond:B(n.hoursPerSecond,t.hoursPerSecond,0,24),levelOffset:B(n.levelOffset,t.levelOffset,-2,6),palette:typeof n.palette==`string`&&n.palette.trim()?n.palette:t.palette,heatmapOpacity:B(n.heatmapOpacity,t.heatmapOpacity,0,1),maxDepthMeters:B(n.maxDepthMeters,t.maxDepthMeters,.1,20),depthBands:r(n.depthBands,t.depthBands),bandStepMeters:B(n.bandStepMeters,t.bandStepMeters,.05,5),buildingSource:n.buildingSource===`auto`||n.buildingSource===`mapbox`||n.buildingSource===`baked`?n.buildingSource:t.buildingSource,surfaceFadeStartZoom:i,surfaceFadeEndZoom:Math.max(i,B(n.surfaceFadeEndZoom,t.surfaceFadeEndZoom,8,22)),surfaceOpacity:B(n.surfaceOpacity,t.surfaceOpacity,0,1),shallowColor:U(n.shallowColor,t.shallowColor),deepColor:U(n.deepColor,t.deepColor),absorption:B(n.absorption,t.absorption,0,5),edgeSmoothing:B(n.edgeSmoothing,t.edgeSmoothing,0,1),shallowFadeMeters:B(n.shallowFadeMeters,t.shallowFadeMeters,.01,.5),waveStrength:B(n.waveStrength,t.waveStrength,0,2),waveSpeed:B(n.waveSpeed,t.waveSpeed,0,5),showHarbor:r(n.showHarbor,t.showHarbor),terrain:r(n.terrain,t.terrain),terrainExaggeration:B(n.terrainExaggeration,t.terrainExaggeration,.5,5),simSource:n.simSource===`surge`||n.simSource===`rain`||n.simSource===`breach`?n.simSource:t.simSource,simSurgeMeters:B(n.simSurgeMeters,t.simSurgeMeters,0,6),simRainMmPerHour:B(n.simRainMmPerHour,t.simRainMmPerHour,0,500),simRainRecorded:r(n.simRainRecorded,t.simRainRecorded),simRainTimeLapse:B(n.simRainTimeLapse,t.simRainTimeLapse,1,600),simBreachFlow:B(n.simBreachFlow,t.simBreachFlow,0,5e3),simBreachLng:B(n.simBreachLng,t.simBreachLng,-180,180),simBreachLat:B(n.simBreachLat,t.simBreachLat,-85,85),simSubsteps:Math.round(B(n.simSubsteps,t.simSubsteps,1,24)),simSpeed:B(n.simSpeed,t.simSpeed,1,960),flowLines:r(n.flowLines,t.flowLines),flowLineDensity:B(n.flowLineDensity,t.flowLineDensity,.05,1),flowLineSeconds:B(n.flowLineSeconds,t.flowLineSeconds,1,30),flowLineOpacity:B(n.flowLineOpacity,t.flowLineOpacity,0,1),flowLineColor:U(n.flowLineColor,t.flowLineColor)}}function H(e){return e===`water-gradient`||e===`oil-spill`||e===`dust-storm`||e===`flood`?e:`marker`}function U(e,t){if(typeof e!=`string`)return t;let n=e.trim();return xn.test(n)?n:t}function Tn(e,t){return e===`value`||e===`random`?e:t}function En(e,t){return e===`pulse`||e===`noise`||e===`caustic`||e===`outline`||e===`pillar`?e:t}function Dn(e,t){let n=typeof e==`number`?e:Number(e);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):t}function On(e,t){if(typeof e.faceOffset==`number`&&Number.isFinite(e.faceOffset))return X(e.faceOffset,t.faceOffset,{min:0});if(typeof e.shellScale==`number`&&Number.isFinite(e.shellScale)){let n=Math.max(0,e.shellScale-1)*.2;return n<=0?t.faceOffset:X(n,t.faceOffset,{min:0})}return t.faceOffset}function W(e,t=A){let n=typeof e==`object`&&e?e:{};return{enabled:typeof n.enabled==`boolean`?n.enabled:t.enabled,assignMode:Tn(n.assignMode,t.assignMode),coverage:Dn(n.coverage,t.coverage),positiveColor:U(n.positiveColor,t.positiveColor),neutralColor:U(n.neutralColor,t.neutralColor),negativeColor:U(n.negativeColor,t.negativeColor),intensity:X(n.intensity,t.intensity,{min:0}),animation:n.outlineEnabled===!0?`outline`:En(n.animation,t.animation),pulseSpeed:X(n.pulseSpeed,t.pulseSpeed,{min:0}),pulseAmplitude:Math.min(1,X(n.pulseAmplitude,t.pulseAmplitude,{min:0})),faceOffset:On(n,t),noiseScale:X(n.noiseScale,t.noiseScale,{min:.05}),falloff:X(n.falloff,t.falloff,{min:.05}),pillarBase:typeof n.pillarBase==`boolean`?n.pillarBase:t.pillarBase,pillarHeight:Math.min(1.5,X(n.pillarHeight,t.pillarHeight,{min:.05})),pillarBeaconSize:Math.min(160,X(n.pillarBeaconSize,t.pillarBeaconSize,{min:8})),pillarBeaconMark:Et(n.pillarBeaconMark,t.pillarBeaconMark),pillarStemSize:Math.min(240,X(n.pillarStemSize,t.pillarStemSize,{min:0})),pillarLight:Math.min(4,X(n.pillarLight,t.pillarLight,{min:0})),syncPulse:typeof n.syncPulse==`boolean`?n.syncPulse:t.syncPulse,bloomEnabled:typeof n.bloomEnabled==`boolean`?n.bloomEnabled:t.bloomEnabled,bloomStrength:X(n.bloomStrength,t.bloomStrength,{min:0}),bloomRadius:X(n.bloomRadius,t.bloomRadius,{min:.1}),bloomResolution:Math.min(.75,X(n.bloomResolution,t.bloomResolution,{min:.15})),outlinePulse:typeof n.outlinePulse==`boolean`?n.outlinePulse:t.outlinePulse,outlineDashes:typeof n.outlineDashes==`boolean`?n.outlineDashes:t.outlineDashes,outlineWidth:Math.min(12,Math.max(.5,X(n.outlineWidth,t.outlineWidth,{min:.5}))),outlineWidthFollowsZoom:typeof n.outlineWidthFollowsZoom==`boolean`?n.outlineWidthFollowsZoom:t.outlineWidthFollowsZoom,outlineWidthZoom:Math.min(24,Math.max(0,X(n.outlineWidthZoom,t.outlineWidthZoom,{min:0}))),outlineBloom:typeof n.outlineBloom==`boolean`?n.outlineBloom:t.outlineBloom,outlineBloomStrength:Math.min(4,X(n.outlineBloomStrength,t.outlineBloomStrength,{min:0}))}}function G(e,t=yn){let n=typeof e==`object`&&e?e:{},r=Math.round(X(n.octaves,t.octaves,{min:1}));return{color:U(n.color??n.innerColor,t.color),radiusMeters:X(n.radiusMeters,t.radiusMeters,{min:1}),radiusFromValue:typeof n.radiusFromValue==`boolean`?n.radiusFromValue:t.radiusFromValue,distortion:X(n.distortion,t.distortion,{min:0}),noiseScale:X(n.noiseScale,t.noiseScale,{min:1e-4}),octaves:Math.min(8,Math.max(1,r)),animationSpeed:X(n.animationSpeed,t.animationSpeed,{min:0}),stemMinHeightMeters:X(n.stemMinHeightMeters,t.stemMinHeightMeters,{min:0}),stemMaxHeightMeters:X(n.stemMaxHeightMeters,t.stemMaxHeightMeters,{min:1}),stemWidthPixels:X(n.stemWidthPixels,t.stemWidthPixels,{min:.4}),stemFadeStartZoom:X(n.stemFadeStartZoom,t.stemFadeStartZoom,{min:0}),stemFadeEndZoom:X(n.stemFadeEndZoom,t.stemFadeEndZoom,{min:0})}}function K(e,t=bn){let n=typeof e==`object`&&e?e:{},r=X(n.residualSheen,t.residualSheen,{min:0});return{radiusMeters:X(n.radiusMeters,t.radiusMeters,{min:20}),hoursPerSecond:Math.min(48,X(n.hoursPerSecond,t.hoursPerSecond,{min:0})),residualSheen:Math.min(1,r),brightness:Math.min(3,X(n.brightness,t.brightness,{min:0})),saturation:Math.min(3,X(n.saturation,t.saturation,{min:0})),rimSheen:typeof n.rimSheen==`boolean`?n.rimSheen:t.rimSheen,rimThickness:Math.min(1,X(n.rimThickness,t.rimThickness,{min:0})),animateSheen:typeof n.animateSheen==`boolean`?n.animateSheen:t.animateSheen,sheenSpeed:Math.min(8,X(n.sheenSpeed,t.sheenSpeed,{min:0})),sheenMaskStrength:Math.min(1,X(n.sheenMaskStrength,t.sheenMaskStrength,{min:0})),sheenMaskScale:Math.min(8,X(n.sheenMaskScale,t.sheenMaskScale,{min:.05})),sheenPalette:Xt(n.sheenPalette??t.sheenPalette),realisticSheen:typeof n.realisticSheen==`boolean`?n.realisticSheen:t.realisticSheen,sheenStreakScale:Math.min(6,X(n.sheenStreakScale,t.sheenStreakScale,{min:.1})),sheenColorFade:Math.min(1,X(n.sheenColorFade,t.sheenColorFade,{min:0})),fillColor:U(n.fillColor,t.fillColor),trailNoise:Math.min(1,X(n.trailNoise,t.trailNoise,{min:0})),trailMaskScale:Math.min(12,X(n.trailMaskScale,t.trailMaskScale,{min:.05})),playing:typeof n.playing==`boolean`?n.playing:t.playing,trailStrength:Math.min(1,X(n.trailStrength,t.trailStrength,{min:0})),trailOpacity:Math.min(1,X(n.trailOpacity,t.trailOpacity,{min:0})),showParticles:typeof n.showParticles==`boolean`?n.showParticles:t.showParticles,showPathway:typeof n.showPathway==`boolean`?n.showPathway:t.showPathway,pathwayOpacity:Math.min(1,X(n.pathwayOpacity,t.pathwayOpacity,{min:0})),showStem:typeof n.showStem==`boolean`?n.showStem:t.showStem,stemHeightMeters:X(n.stemHeightMeters,t.stemHeightMeters,{min:1}),stemWidthPixels:X(n.stemWidthPixels,t.stemWidthPixels,{min:.4}),stemFadeStartZoom:X(n.stemFadeStartZoom,t.stemFadeStartZoom,{min:0}),stemFadeEndZoom:X(n.stemFadeEndZoom,t.stemFadeEndZoom,{min:0})}}function kn(e,t){return e===`solid`||e===`diagonal`||e===`plus`||e===`x`||e===`circle`||e===`dot`?e:t}function An(e,t){let n=e.view===`flat`||e.view===`extruded`?e.view:e.view===void 0&&e.particles!==`off`?e.particles===`flat`||e.mode===`flat`?`flat`:e.particles===`extruded`||e.mode===`extruded`?`extruded`:null:null,r=typeof e.particlesExtruded==`boolean`?e.particlesExtruded:n?n===`extruded`:t.particlesExtruded;if(e.view===`particles`||e.view===`squares`||e.view===`soft`)return{view:e.view,particlesExtruded:r};if(n)return{view:`particles`,particlesExtruded:r};if(e.view===void 0){if(e.ground===`soft`)return{view:`soft`,particlesExtruded:r};if(e.ground===`squares`||e.mode===`heatmap`)return{view:`squares`,particlesExtruded:r}}return{view:t.view,particlesExtruded:r}}function jn(e,t=Sn){let n=typeof e==`object`&&e?e:{},{view:r,particlesExtruded:i}=An(n,t),a=n.placement===`locked`||n.placement===`flow`?n.placement:t.placement,o=n.signal===`pm25`||n.signal===`coarse`||n.signal===`pm10`?n.signal:t.signal,s=n.normalization===`log`||n.normalization===`percentile-power`?n.normalization:t.normalization,c=Math.min(95,X(n.lowerPercentile,t.lowerPercentile,{min:0})),l=Math.min(100,Math.max(c+.5,X(n.upperPercentile,t.upperPercentile,{min:0})));return{view:r,particlesExtruded:i,placement:a,blurCells:Math.min(4,X(n.blurCells,t.blurCells,{min:0})),cellShape:n.cellShape===`hex`||n.cellShape===`square`?n.cellShape:t.cellShape,hexSizeCells:Math.min(12,X(n.hexSizeCells,t.hexSizeCells,{min:1})),coverage:Math.min(1,X(n.coverage,t.coverage,{min:.2})),heatmapExtruded:typeof n.heatmapExtruded==`boolean`?n.heatmapExtruded:t.heatmapExtruded,heatmapHeightMeters:Math.min(2e5,X(n.heatmapHeightMeters,t.heatmapHeightMeters,{min:0})),contourEnabled:typeof n.contourEnabled==`boolean`?n.contourEnabled:t.contourEnabled,contourSpacing:n.contourSpacing===`linear`||n.contourSpacing===`log`?n.contourSpacing:t.contourSpacing,contourStep:Math.min(1e3,X(n.contourStep,t.contourStep,{min:.1})),contourMajorEvery:Math.min(20,Math.round(X(n.contourMajorEvery,t.contourMajorEvery,{min:0}))),contourStyle:n.contourStyle===`auto`||n.contourStyle===`darker`||n.contourStyle===`lighter`||n.contourStyle===`custom`?n.contourStyle:t.contourStyle,contourColor:U(n.contourColor,t.contourColor),contourOpacity:Math.min(1,X(n.contourOpacity,t.contourOpacity,{min:0})),contourWidth:Math.min(6,X(n.contourWidth,t.contourWidth,{min:.5})),contourLinesOnly:typeof n.contourLinesOnly==`boolean`?n.contourLinesOnly:t.contourLinesOnly,pattern:kn(n.pattern,t.pattern),patternSpacing:Math.min(48,X(n.patternSpacing,t.patternSpacing,{min:2})),patternStroke:Math.min(16,X(n.patternStroke,t.patternStroke,{min:.2})),signal:o,normalization:s,lowerPercentile:c,upperPercentile:l,heightExponent:Math.min(3,X(n.heightExponent,t.heightExponent,{min:.05})),maxHeightMeters:X(n.maxHeightMeters,t.maxHeightMeters,{min:0}),turbulence:Math.min(1,X(n.turbulence,t.turbulence,{min:0})),windAmplitude:X(n.windAmplitude,t.windAmplitude,{min:0}),windConvention:n.windConvention===`to`?`to`:`from`,particlesPerCell:Math.min(8,Math.max(1,Math.round(X(n.particlesPerCell,t.particlesPerCell,{min:1})))),pointSizeMeters:X(n.pointSizeMeters,t.pointSizeMeters,{min:50}),maxPointPixels:X(n.maxPointPixels,t.maxPointPixels,{min:1}),opacity:Math.min(1,X(n.opacity,t.opacity,{min:0})),sizeFromIntensity:Math.min(1,X(n.sizeFromIntensity,t.sizeFromIntensity,{min:0})),opacityFromIntensity:Math.min(1,X(n.opacityFromIntensity,t.opacityFromIntensity,{min:0})),opacityExponent:Math.min(3,X(n.opacityExponent,t.opacityExponent,{min:.05})),hoursPerSecond:Math.min(24,X(n.hoursPerSecond,t.hoursPerSecond,{min:0})),playing:typeof n.playing==`boolean`?n.playing:t.playing,frame:X(n.frame,t.frame,{min:0}),colorLow:U(n.colorLow,t.colorLow),colorMid:U(n.colorMid,t.colorMid),colorHigh:U(n.colorHigh,t.colorHigh),colorExtreme:U(n.colorExtreme,t.colorExtreme)}}var q=te.config,Mn=q.styleUrl,J=q.baseScale,Y=q.heightScale;function X(e,t,n){let r=n?.min??0,i=typeof e==`number`?e:Number(e);return!Number.isFinite(i)||i<r?t:i}function Z(e){let t=R(e.zoomScaleMinPixels,e.zoomScaleMaxPixels);return{...e,baseScale:X(e.baseScale,J,{min:1}),heightScale:X(e.heightScale,Y,{min:0}),localBaseScale:X(e.localBaseScale,12,{min:.1}),localHeightScale:X(e.localHeightScale,30,{min:0}),areaBaseHeight:X(e.areaBaseHeight,1e4,{min:0}),areaExtrusionScale:X(e.areaExtrusionScale,3e5,{min:0}),zoomScaleMinPixels:t.minPixels,zoomScaleMaxPixels:t.maxPixels,...(()=>{let t=L(e.opacityRandomMin,e.opacityRandomMax);return{opacityRandomMin:t.min,opacityRandomMax:t.max}})(),pointVisual:H(e.pointVisual),waterGradient:G(e.waterGradient),oilSpill:K(e.oilSpill),dustStorm:jn(e.dustStorm),flood:V(e.flood),markerLod:cn(e.markerLod),flagAura:W(e.flagAura)}}function Nn(){return Z({...structuredClone(q)})}function Pn(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function Fn(e){let t=Nn(),n=e,r={...t,...n,material:{...t.material,...n.material??{}},lighting:{...t.lighting,...n.lighting??{}},renderer:{...t.renderer,...n.renderer??{}},waterGradient:G(n.waterGradient,t.waterGradient),oilSpill:K(n.oilSpill,t.oilSpill),dustStorm:jn(n.dustStorm,t.dustStorm),flood:V(n.flood,t.flood),markerLod:cn(n.markerLod,t.markerLod),flagAura:W(n.flagAura,t.flagAura),pointVisual:H(n.pointVisual??t.pointVisual),colorRamp:le(n.colorRamp??t.colorRamp),primitive:Fe(n.primitive??t.primitive,t.primitive),baseScale:X(n.baseScale??t.baseScale,J,{min:1}),heightScale:X(n.heightScale??t.heightScale,Y,{min:0}),localBaseScale:X(n.localBaseScale??t.localBaseScale,12,{min:.1}),localHeightScale:X(n.localHeightScale??t.localHeightScale,30,{min:0}),areaBaseHeight:X(n.areaBaseHeight??t.areaBaseHeight,1e4,{min:0}),areaExtrusionScale:X(n.areaExtrusionScale??t.areaExtrusionScale,3e5,{min:0}),adaptiveZoomScaling:typeof n.adaptiveZoomScaling==`boolean`?n.adaptiveZoomScaling:t.adaptiveZoomScaling,zoomScaleMinPixels:X(n.zoomScaleMinPixels??t.zoomScaleMinPixels,8,{min:1}),zoomScaleMaxPixels:X(n.zoomScaleMaxPixels??t.zoomScaleMaxPixels,64,{min:1}),collisionAwareScaling:typeof n.collisionAwareScaling==`boolean`?n.collisionAwareScaling:t.collisionAwareScaling,...(()=>{let e=L(typeof n.opacityRandomMin==`number`?n.opacityRandomMin:t.opacityRandomMin,typeof n.opacityRandomMax==`number`?n.opacityRandomMax:t.opacityRandomMax);return{opacityRandomMin:e.min,opacityRandomMax:e.max}})()};return typeof n.baseScale==`number`&&n.baseScale<=0&&typeof n.heightScale==`number`&&n.heightScale<=0&&(r.baseScale=J,r.heightScale=Y),Z(r)}function Q(e){if(!Pn(e))throw Error(`Config must be a JSON object`);let t=Pn(e.config)?e.config:e,n=`adaptiveZoomScaling`in t?t:{...t,adaptiveZoomScaling:!1},r=typeof e.version==`number`?e.version:0,i=n.oilSpill;return Fn({...r<15&&Pn(i)?{...n,oilSpill:{...i,stemFadeStartZoom:void 0,stemFadeEndZoom:void 0}}:n,primitive:Fe(n.primitive,`octahedron`)})}function $(e){return{version:16,savedAt:new Date().toISOString(),config:Z(e)}}function In(e,t){let n=$(e),r=new Blob([JSON.stringify(n,null,2)],{type:`application/json`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=t??`map-3d-config-${new Date().toISOString().slice(0,19).replace(/[:T]/g,`-`)}.json`,a.click(),URL.revokeObjectURL(i)}async function Ln(e){let t=await e.text();return Q(JSON.parse(t))}var Rn=`map-3d-playground-config`;function zn(e){try{localStorage.setItem(Rn,JSON.stringify($(e)))}catch{}}function Bn(){try{let e=localStorage.getItem(Rn);return e?Q(JSON.parse(e)):null}catch{return null}}export{Kt as $,hn as A,w as At,Yt as B,K as C,tt as Ct,on as D,E as Dt,zn as E,Be as Et,nn as F,Te as Ft,P as G,zt as H,z as I,je as It,wt as J,Lt as K,an as L,S as Lt,fn as M,Me as Mt,mn as N,Ne as Nt,pn as O,T as Ot,rn as P,Pe as Pt,Rt as Q,tn as R,ce as Rt,U as S,et as St,G as T,Ve as Tt,Nt as U,A as V,Tt as W,Mt as X,kt as Y,It as Z,Ln as _,Ze as _t,Y as a,M as at,W as b,Qe as bt,yn as c,Vt as ct,$ as d,Pt as dt,ht as et,In as f,Ft as ft,Q as g,ct as gt,Fn as h,Gt as ht,Cn as i,_t as it,dn as j,ze as jt,ln as k,Ie as kt,vn as l,Bt as lt,Nn as m,Wt as mt,J as n,pt as nt,bn as o,N as ot,Bn as p,Dt as pt,Ut as q,Sn as r,F as rt,Mn as s,Ht as st,gn as t,mt as tt,_n as u,Ot as ut,Z as v,Xe as vt,H as w,He as wt,V as x,nt as xt,jn as y,$e as yt,Qt as z,se as zt};