import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{$ as t,$s as n,Ao as r,C as i,En as a,Fo as o,Fs as s,Gn as c,Gr as l,Gs as u,Gt as d,Ht as f,Jn as p,Jt as m,Ki as h,Kn as g,Ks as _,Kt as v,Mo as y,No as b,Q as x,Ro as S,Rr as C,Sa as w,Sn as T,Ti as E,Tn as D,To as ee,Un as te,Ws as O,X as ne,Yi as re,Yo as ie,_i as k,_o as A,at as ae,d as oe,da as se,do as ce,er as j,ft as M,i as le,ii as ue,ja as N,la as de,li as P,lt as fe,n as pe,nn as me,o as he,oa as ge,pa as _e,r as ve,ra as F,rr as ye,rt as be,si as xe,t as Se,tr as I,ui as Ce,un as we,ut as L,zr as R}from"./three-CvWHglrD.js";import{$ as Te,A as Ee,At as De,B as Oe,Bt as ke,Ct as Ae,D as je,Dt as z,Et as Me,F as Ne,Ft as B,G as V,H as Pe,I as H,It as Fe,J as Ie,K as Le,L as Re,Lt as ze,M as Be,Mt as Ve,N as He,Nt as Ue,O as We,Ot as Ge,P as Ke,Pt as qe,Q as Je,R as Ye,Rt as Xe,St as Ze,Tt as Qe,U as $e,V as et,W as tt,X as nt,Y as rt,Z as it,_t as at,at as ot,bt as st,c as ct,ct as lt,dt as ut,et as dt,ft,gt as pt,ht as mt,i as ht,it as gt,j as _t,jt as vt,k as yt,kt as bt,lt as xt,mt as St,nt as Ct,o as wt,ot as Tt,pt as Et,q as Dt,r as Ot,rt as kt,st as At,tt as jt,ut as Mt,vt as U,wt as Nt,xt as Pt,yt as Ft,z as It,zt as Lt}from"./configIO-CkKDmIc7.js";import{t as Rt}from"./mapbox-D8c7WFjU.js";import{t as zt}from"./host-S481q5q-.js";var Bt=`
attribute vec3 instanceSize;
attribute float instanceBevelRadius;
`,Vt=`
#include <begin_vertex>
{
  const float _templateRadius = 0.25;
  float _adaptiveFactor = collisionAwareAdaptiveScaleFactorFor( adaptiveScaleSize );
  vec3 _halfSize = max(
    instanceSize * _adaptiveFactor * 0.5,
    vec3( 0.0001 )
  );
  float _radius = clamp(
    instanceBevelRadius * _adaptiveFactor,
    0.0,
    min( _halfSize.x, min( _halfSize.y, _halfSize.z ) ) * 0.999
  );
  vec3 _core = position - normal * _templateRadius;
  vec3 _coreScale = max(
    _halfSize - vec3( _radius ),
    vec3( 0.0 )
  ) / _templateRadius;
  transformed = _core * _coreScale + normal * _radius;
  transformed.y += _halfSize.y;
}
`,Ht={color:`#ffffff`,metalness:0,roughness:.55,opacity:.9,transparent:!1,emissive:`#000000`,emissiveIntensity:0,clearcoat:.6,clearcoatRoughness:1,transmission:0,thickness:.93,ior:1.43,attenuationColor:`#ffffff`,attenuationDistance:0,sheen:0,sheenRoughness:1,sheenColor:`#ffffff`,specularIntensity:1,specularColor:`#ffffff`,iridescence:.42,iridescenceIOR:1.3,iridescenceThicknessMin:100,iridescenceThicknessMax:400,envMapIntensity:1,flatShading:!1,wireframe:!1,side:`double`,depthTest:!0,depthWrite:!0,alphaTest:0,fog:!1,dithering:!0,fresnelEnabled:!0,fresnelColor:`#ffffff`,fresnelIntensity:.15,fresnelPower:7.25},Ut={front:0,back:1,double:2};function W(e,t){e.uAdaptiveScaleEnabled.value=+!!t.enabled,e.uAdaptiveMetersPerPixel.value=t.metersPerPixel,e.uAdaptiveMinPixels.value=t.minPixels,e.uAdaptiveMaxPixels.value=t.maxPixels,e.uCollisionAwareEnabled.value=t.collisionAware===!1?0:1}function G(e){return e.adaptiveScaleUniforms||={uAdaptiveScaleEnabled:{value:0},uAdaptiveMetersPerPixel:{value:1},uAdaptiveMinPixels:{value:8},uAdaptiveMaxPixels:{value:64},uCollisionAwareEnabled:{value:1}},e.adaptiveScaleUniforms}function Wt(e,t){e.uFresnelColor.value.set(t.fresnelColor),e.uFresnelIntensity.value=t.fresnelEnabled?t.fresnelIntensity:0,e.uFresnelPower.value=Math.max(t.fresnelPower,1e-4)}function K(e){let t=e.userData;t.fresnelPatched||(t.fresnelPatched=!0,e.customProgramCacheKey=()=>`physical-fresnel-rim-v7-${t.worldBevelEnabled?`bevel`:`plain`}-${t.adaptiveScaleMode??`none`}-${t.pillarLightEnabled?`plit`:`off`}`,e.onBeforeCompile=e=>{e.uniforms.uFresnelColor={value:new M(`#ffffff`)},e.uniforms.uFresnelIntensity={value:0},e.uniforms.uFresnelPower={value:2.5},e.uniforms.uFresnelCameraPos={value:new u(0,1e3,0)};let n=G(t);e.uniforms.uAdaptiveScaleEnabled=n.uAdaptiveScaleEnabled,e.uniforms.uAdaptiveMetersPerPixel=n.uAdaptiveMetersPerPixel,e.uniforms.uAdaptiveMinPixels=n.uAdaptiveMinPixels,e.uniforms.uAdaptiveMaxPixels=n.uAdaptiveMaxPixels,e.uniforms.uCollisionAwareEnabled=n.uCollisionAwareEnabled;let r={uFresnelColor:e.uniforms.uFresnelColor,uFresnelIntensity:e.uniforms.uFresnelIntensity,uFresnelPower:e.uniforms.uFresnelPower,uFresnelCameraPos:e.uniforms.uFresnelCameraPos};t.fresnelUniforms=r,t.fresnelPending&&(Wt(r,t.fresnelPending),delete t.fresnelPending),t.fresnelCameraPending&&(r.uFresnelCameraPos.value.copy(t.fresnelCameraPending),delete t.fresnelCameraPending),t.adaptiveScaleState&&W(n,t.adaptiveScaleState);let i=t.adaptiveScaleMode??`none`;i!==`none`&&(e.vertexShader=e.vertexShader.replace(`#include <common>`,`
        #include <common>
        ${De}
        ${i===`point`?bt:``}
        `)),t.worldBevelEnabled?(e.vertexShader=e.vertexShader.replace(`#include <common>`,`
        #include <common>
        ${Bt}
        `),e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,Vt)):i===`point`?e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,Ge):i===`area`&&(e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,z),e.vertexShader=e.vertexShader.replace(`#include <beginnormal_vertex>`,Me));let a=!!t.pillarLightEnabled;t.pillarLightUniforms||={uPillarLight:{value:0},uPillarReach:{value:.35},uPillarBottom:{value:-.5},uPillarTop:{value:.5}};let o=t.pillarLightUniforms;e.uniforms.uPillarLight=o.uPillarLight,e.uniforms.uPillarReach=o.uPillarReach,e.uniforms.uPillarBottom=o.uPillarBottom,e.uniforms.uPillarTop=o.uPillarTop,e.vertexShader=e.vertexShader.replace(`#include <common>`,`
      #include <common>
      attribute float featureOpacity;
      varying float vFeatureOpacity;
      varying vec3 vFresnelWorldPos;
      varying vec3 vFresnelWorldNormal;
      ${a?`
      attribute vec3 pillarColor;
      attribute float pillarLit;
      varying vec3 vPillarColor;
      varying float vPillarClimb;
      uniform float uPillarReach;
      uniform float uPillarBottom;
      uniform float uPillarTop;
      `:``}
      `),e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`
      vFeatureOpacity = featureOpacity;
      #include <project_vertex>
      {
        vec4 _fWorld = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          _fWorld = instanceMatrix * _fWorld;
        #endif
        _fWorld = modelMatrix * _fWorld;
        vFresnelWorldPos = _fWorld.xyz;

        vec3 _fN = objectNormal;
        #ifdef USE_INSTANCING
          mat3 _fIm = mat3( instanceMatrix );
          _fN = _fIm * _fN;
        #endif
        vFresnelWorldNormal = normalize( mat3( modelMatrix ) * _fN );
      }
      ${a?`
      vPillarColor = pillarColor * pillarLit;
      {
        float h;
        ${t.worldBevelEnabled?`
        float fullH = max(instanceSize.y * collisionAwareAdaptiveScaleFactorFor(adaptiveScaleSize), 0.001);
        h = clamp(transformed.y / fullH, 0.0, 1.0);
        `:`
        float span = max(uPillarTop - uPillarBottom, 0.001);
        h = clamp((position.y - uPillarBottom) / span, 0.0, 1.0);
        `}
        float reach = clamp(uPillarReach, 0.05, 1.0);
        vPillarClimb = 1.0 - smoothstep(reach * 0.08, reach, h);
      }
      `:``}
      `),e.fragmentShader=e.fragmentShader.replace(`void main() {`,`
      uniform vec3 uFresnelColor;
      uniform float uFresnelIntensity;
      uniform float uFresnelPower;
      uniform vec3 uFresnelCameraPos;
      varying float vFeatureOpacity;
      varying vec3 vFresnelWorldPos;
      varying vec3 vFresnelWorldNormal;
      ${a?`
      uniform float uPillarLight;
      varying vec3 vPillarColor;
      varying float vPillarClimb;
      `:``}
      void main() {
      `),e.fragmentShader=e.fragmentShader.replace(`vec4 diffuseColor = vec4( diffuse, opacity );`,`
      vec4 diffuseColor = vec4( diffuse, opacity );
      diffuseColor.a *= vFeatureOpacity;
      `),e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`
      {
        vec3 _fN = normalize( vFresnelWorldNormal );
        vec3 _fV = normalize( uFresnelCameraPos - vFresnelWorldPos );
        float _ndotv = abs( dot( _fN, _fV ) );
        float _fresnel = pow( clamp( 1.0 - _ndotv, 0.0, 1.0 ), uFresnelPower );
        outgoingLight += uFresnelColor * ( uFresnelIntensity * _fresnel );
        ${a?`outgoingLight += vPillarColor * (uPillarLight * vPillarClimb);`:``}
      }
      #include <opaque_fragment>
      `)})}function Gt(e,t){K(e);let n=e.userData;n.worldBevelEnabled!==t&&(n.worldBevelEnabled=t,e.needsUpdate=!0)}function Kt(e,t){K(e);let n=e.userData;n.pillarLightEnabled!==t.enabled&&(n.pillarLightEnabled=t.enabled,e.needsUpdate=!0),n.pillarLightUniforms||={uPillarLight:{value:0},uPillarReach:{value:.35},uPillarBottom:{value:-.5},uPillarTop:{value:.5}};let r=n.pillarLightUniforms;r.uPillarLight.value=t.enabled?t.intensity:0,r.uPillarReach.value=t.reach,r.uPillarBottom.value=t.bottom,r.uPillarTop.value=t.top}function qt(e,t){K(e);let n=e.userData;n.adaptiveScaleMode!==t&&(n.adaptiveScaleMode=t,e.needsUpdate=!0)}function Jt(e,t){K(e);let n=e.userData;n.adaptiveScaleState={...t},W(G(n),t)}function Yt(e,t){K(e);let n=e.userData;n.fresnelUniforms?Wt(n.fresnelUniforms,t):(n.fresnelPending=t,e.needsUpdate=!0)}function Xt(e,t){K(e);let n=e.userData;n.fresnelUniforms?n.fresnelUniforms.uFresnelCameraPos.value.copy(t):n.fresnelCameraPending=t.clone()}function Zt(e=Ht){let t=new k;return Qt(t,e),t}function Qt(e,t){e.color.set(t.color),e.metalness=t.metalness,e.roughness=t.roughness,e.opacity=t.opacity,e.transparent=t.transparent||t.opacity<1||t.transmission>0||!!e.userData.needsFeatureOpacityTransparency,e.premultipliedAlpha=!0,e.emissive.set(t.emissive),e.emissiveIntensity=t.emissiveIntensity,e.clearcoat=t.clearcoat,e.clearcoatRoughness=t.clearcoatRoughness,e.transmission=t.transmission,e.thickness=t.thickness,e.ior=t.ior,e.attenuationColor.set(t.attenuationColor),e.attenuationDistance=t.attenuationDistance<=0?1/0:t.attenuationDistance,e.sheen=t.sheen,e.sheenRoughness=t.sheenRoughness,e.sheenColor.set(t.sheenColor),e.specularIntensity=t.specularIntensity,e.specularColor.set(t.specularColor),e.iridescence=t.iridescence,e.iridescenceIOR=t.iridescenceIOR,e.iridescenceThicknessRange=[t.iridescenceThicknessMin,t.iridescenceThicknessMax],e.envMapIntensity=t.envMapIntensity,e.flatShading=t.flatShading,e.wireframe=t.wireframe,e.side=Ut[t.side],e.depthTest=t.depthTest,e.depthWrite=t.depthWrite,e.alphaTest=t.alphaTest,e.fog=t.fog,e.dithering=t.dithering,Yt(e,t)}var $t={ambientEnabled:!0,ambientColor:`#ffffff`,ambientIntensity:.35,directionalEnabled:!1,directionalColor:`#ffffff`,directionalIntensity:1.1,directionalAzimuth:45,directionalElevation:55,directionalCastShadow:!1,directional2Enabled:!1,directional2Color:`#a0c4ff`,directional2Intensity:.25,directional2Azimuth:225,directional2Elevation:25,cameraFillEnabled:!0,cameraFillColor:`#ffffff`,cameraFillIntensity:.35,hemisphereEnabled:!0,hemisphereSky:`#e0b0ff`,hemisphereGround:`#7198c9`,hemisphereIntensity:.9,pointEnabled:!1,pointColor:`#ffffff`,pointIntensity:1,pointDistance:0,pointDecay:2,pointAzimuth:0,pointElevation:60,pointRadius:50,spotEnabled:!1,spotColor:`#ffffff`,spotIntensity:2,spotDistance:200,spotAngle:.4,spotPenumbra:.3,spotDecay:2,spotAzimuth:30,spotElevation:70,spotRadius:80,environmentEnabled:!1,environmentIntensity:.1,sunEnabled:!0,sunAzimuth:34,sunElevation:67,sunIntensity:2.45,sunColor:`#fff1d6`,sunSyncHemisphere:!0,contactShadowsEnabled:!0,contactShadowsOpacity:1,contactShadowsBlur:0,contactShadowsSize:28500,contactShadowsResolution:256,contactShadowsDarkness:2,contactShadowsQuality:`high`,contactShadowsViewportPadding:0,contactShadowsMaxExtent:825e3,contactShadowsGroundOffset:.01},en=new u;function tn(e,t,n=new u){let r=e*Math.PI/180,i=t*Math.PI/180,a=Math.cos(i);return n.set(Math.sin(r)*a,Math.sin(i),Math.cos(r)*a)}function nn(e,t,n,r){tn(t,n,en),e.position.copy(en).multiplyScalar(r)}function rn(e,t=new u){return e.sunEnabled?tn(e.sunAzimuth,e.sunElevation,t):tn(e.directionalAzimuth,e.directionalElevation,t)}function an(e){return e<4?{sky:`#1a1a2e`,ground:`#0d0d0d`,intensity:.15}:e<15?{sky:`#ff9a5c`,ground:`#4a3020`,intensity:.4}:e<40?{sky:`#9ec9ff`,ground:`#4a4a40`,intensity:.45}:{sky:`#b1e1ff`,ground:`#5a5a48`,intensity:.5}}function on(e=$t){let t=new i(e.ambientColor,e.ambientIntensity),n=new me(e.directionalColor,e.directionalIntensity),r=new me(e.directional2Color,e.directional2Intensity),a=new me(e.cameraFillColor,e.cameraFillIntensity);a.castShadow=!1;let o=new g(e.hemisphereSky,e.hemisphereGround,e.hemisphereIntensity),s=new se(e.pointColor,e.pointIntensity,e.pointDistance,e.pointDecay),c=new ie(e.spotColor,e.spotIntensity,e.spotDistance,e.spotAngle,e.spotPenumbra,e.spotDecay);return c.target.position.set(0,0,0),sn({ambient:t,directional:n,directional2:r,cameraFill:a,hemisphere:o,point:s,spot:c},e),{ambient:t,directional:n,directional2:r,cameraFill:a,hemisphere:o,point:s,spot:c}}function sn(e,t){if(e.ambient.visible=t.ambientEnabled,e.ambient.color.set(t.ambientColor),e.ambient.intensity=t.ambientIntensity,t.sunEnabled?(e.directional.visible=!0,e.directional.color.set(t.sunColor),e.directional.intensity=t.sunIntensity,nn(e.directional,t.sunAzimuth,t.sunElevation,100)):(e.directional.visible=t.directionalEnabled,e.directional.color.set(t.directionalColor),e.directional.intensity=t.directionalIntensity,nn(e.directional,t.directionalAzimuth,t.directionalElevation,100)),e.directional.castShadow=t.directionalCastShadow,e.directional2.visible=t.directional2Enabled,e.directional2.color.set(t.directional2Color),e.directional2.intensity=t.directional2Intensity,nn(e.directional2,t.directional2Azimuth,t.directional2Elevation,100),e.cameraFill.visible=t.cameraFillEnabled,e.cameraFill.color.set(t.cameraFillColor),e.cameraFill.intensity=t.cameraFillIntensity,e.cameraFill.castShadow=!1,e.hemisphere.visible=t.hemisphereEnabled,t.sunEnabled&&t.sunSyncHemisphere){let n=an(t.sunElevation);e.hemisphere.color.set(n.sky),e.hemisphere.groundColor.set(n.ground),e.hemisphere.intensity=n.intensity}else e.hemisphere.color.set(t.hemisphereSky),e.hemisphere.groundColor.set(t.hemisphereGround),e.hemisphere.intensity=t.hemisphereIntensity;e.point.visible=t.pointEnabled,e.point.color.set(t.pointColor),e.point.intensity=t.pointIntensity,e.point.distance=t.pointDistance,e.point.decay=t.pointDecay,nn(e.point,t.pointAzimuth,t.pointElevation,t.pointRadius),e.spot.visible=t.spotEnabled,e.spot.color.set(t.spotColor),e.spot.intensity=t.spotIntensity,e.spot.distance=t.spotDistance,e.spot.angle=t.spotAngle,e.spot.penumbra=t.spotPenumbra,e.spot.decay=t.spotDecay,nn(e.spot,t.spotAzimuth,t.spotElevation,t.spotRadius),e.spot.target.updateMatrixWorld()}var cn=new u;function ln(e,t,n){e.position.copy(t),cn.subVectors(n,t),cn.lengthSq()<1e-8?e.target.position.set(t.x,t.y-1,t.z):e.target.position.copy(n),e.target.updateMatrixWorld()}function un(e){return{enabled:e.contactShadowsEnabled,opacity:e.contactShadowsOpacity,blur:e.contactShadowsBlur,size:e.contactShadowsSize,resolution:e.contactShadowsResolution,darkness:e.contactShadowsDarkness,quality:e.contactShadowsQuality,viewportPadding:e.contactShadowsViewportPadding,maxExtent:e.contactShadowsMaxExtent,groundOffset:e.contactShadowsGroundOffset}}var dn=e(Rt(),1);function fn(e,t,n=0){let r=dn.default.MercatorCoordinate.fromLngLat({lng:e,lat:t},n);return{lng:e,lat:t,altitude:n,mercator:r,meterScale:r.meterInMercatorCoordinateUnits()}}function pn(e,t,n,r=0,i=new u){return mn(e,dn.default.MercatorCoordinate.fromLngLat({lng:t,lat:n},r),i)}function mn(e,t,n=new u){let r=e.meterScale,i=(t.x-e.mercator.x)/r,a=(t.y-e.mercator.y)/r,o=((t.z??0)-(e.mercator.z??0))/r;return n.set(i,o,a)}function hn(e,t,n=new u){let r=e.getFreeCameraOptions().position;if(r)return mn(t,r,n);let i=e.getCenter();return pn(t,i.lng,i.lat,1e3,n)}function gn(e,t,n){let r=new u,i=1/0,a=-1/0,o=1/0,s=-1/0;for(let n of t)pn(e,n.lng,n.lat,0,r),i=Math.min(i,r.x),a=Math.max(a,r.x),o=Math.min(o,r.z),s=Math.max(s,r.z);if(!Number.isFinite(i))return{center:new u,width:n.minExtent,depth:n.minExtent,key:`empty`,skipReason:null};let c=Math.max(0,n.padding),l=Math.max(n.minExtent,a-i),d=Math.max(n.minExtent,s-o),f=l*(1+c*2),p=d*(1+c*2),m=new u((i+a)*.5,0,(o+s)*.5),h=Math.max(f,p),g=Math.max(10,h/128);return{center:m,width:f,depth:p,key:[Math.round(m.x/g),Math.round(m.z/g),Math.round(f/g),Math.round(p/g)].join(`:`),skipReason:h>Math.max(n.minExtent,n.maxExtent)?`viewport-too-large`:null}}function _n(e,t,n){let r=e.getCanvas(),i=r.clientWidth||r.width,a=r.clientHeight||r.height;return gn(t,[[0,0],[i*.5,0],[i,0],[i,a*.5],[i,a],[i*.5,a],[0,a],[0,a*.5],[i*.5,a*.5]].map(([t,n])=>e.unproject([t,n])),n)}function vn(e){let t=new xe().makeRotationAxis(new u(1,0,0),Math.PI/2),n=e.meterScale;return new xe().makeTranslation(e.mercator.x,e.mercator.y,e.mercator.z??0).scale(new u(n,-n,n)).multiply(t)}function yn(e,t,n){return e===`auto`?t||n>2.5?`low`:`medium`:e}function bn(e,t){let n=ue.clamp(Math.round(t),128,1024);return e===`low`?64:e===`high`?Math.max(512,n):ue.clamp(n,192,512)}function q(e,t){return JSON.stringify(e)===JSON.stringify(t)}function xn(e,t){e.uAdaptiveScaleEnabled.value=+!!t.enabled,e.uAdaptiveMetersPerPixel.value=t.metersPerPixel,e.uAdaptiveMinPixels.value=t.minPixels,e.uAdaptiveMaxPixels.value=t.maxPixels,e.uCollisionAwareEnabled.value=t.collisionAware===!1?0:1}function J(e,t){let n=e.userData,r=ue.clamp(t,0,1);n.materialOpacity=r,n.materialOpacityUniform&&(n.materialOpacityUniform.value=r)}function Y(e,t){let n=new Ce({color:0,toneMapped:!1});return n.customProgramCacheKey=()=>`contact-shadow-caster-v6-${e}-${t?`bevel`:`plain`}`,n.onBeforeCompile=r=>{r.uniforms.uAdaptiveScaleEnabled={value:0},r.uniforms.uAdaptiveMetersPerPixel={value:1},r.uniforms.uAdaptiveMinPixels={value:8},r.uniforms.uAdaptiveMaxPixels={value:64},r.uniforms.uCollisionAwareEnabled={value:1},r.uniforms.uMaterialOpacity={value:1};let i={uAdaptiveScaleEnabled:r.uniforms.uAdaptiveScaleEnabled,uAdaptiveMetersPerPixel:r.uniforms.uAdaptiveMetersPerPixel,uAdaptiveMinPixels:r.uniforms.uAdaptiveMinPixels,uAdaptiveMaxPixels:r.uniforms.uAdaptiveMaxPixels,uCollisionAwareEnabled:r.uniforms.uCollisionAwareEnabled},a=n.userData;a.adaptiveUniforms=i,a.materialOpacityUniform=r.uniforms.uMaterialOpacity,a.adaptiveState&&xn(i,a.adaptiveState),typeof a.materialOpacity==`number`&&(a.materialOpacityUniform.value=a.materialOpacity),r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>\n${De}${e===`point`?`\n${bt}`:``}\nattribute float featureOpacity;\nvarying float vFeatureOpacity;`),t?(r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>\n${Bt}`),r.vertexShader=r.vertexShader.replace(`#include <begin_vertex>`,Vt)):r.vertexShader=r.vertexShader.replace(`#include <begin_vertex>`,e===`area`?z:Ge),r.vertexShader=r.vertexShader.replace(`#include <project_vertex>`,`vFeatureOpacity = featureOpacity;
#include <project_vertex>`),r.fragmentShader=r.fragmentShader.replace(`void main() {`,`
      uniform float uMaterialOpacity;
      varying float vFeatureOpacity;
      void main() {
      `),r.fragmentShader=r.fragmentShader.replace(`#include <color_fragment>`,`
      #include <color_fragment>
      {
        float featureShade = clamp(vFeatureOpacity * uMaterialOpacity, 0.0, 1.0);
        diffuseColor.rgb = vec3(1.0 - featureShade);
        diffuseColor.a = 1.0;
      }
      `)},n}function Sn(e,t){let n=e.userData;n.adaptiveState={...t},n.adaptiveUniforms&&xn(n.adaptiveUniforms,t)}var Cn=class{gl;ext;pending=null;active=null;constructor(e){let t=e.getContext();this.gl=typeof WebGL2RenderingContext<`u`&&t instanceof WebGL2RenderingContext?t:null,this.ext=this.gl?this.gl.getExtension(`EXT_disjoint_timer_query_webgl2`):null}begin(){if(!this.gl||!this.ext||this.pending||this.active)return;let e=this.gl.createQuery();e&&(this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT,e),this.active=e)}end(){this.gl&&this.ext&&this.active&&(this.gl.endQuery(this.ext.TIME_ELAPSED_EXT),this.pending=this.active,this.active=null)}poll(){if(!this.gl||!this.ext||!this.pending)return null;let e=this.gl.getQueryParameter(this.pending,this.gl.QUERY_RESULT_AVAILABLE),t=this.gl.getParameter(this.ext.GPU_DISJOINT_EXT);if(!e)return null;if(t)return this.gl.deleteQuery(this.pending),this.pending=null,null;let n=this.gl.getQueryParameter(this.pending,this.gl.QUERY_RESULT);return this.gl.deleteQuery(this.pending),this.pending=null,n/1e6}dispose(){this.gl&&(this.pending&&this.gl.deleteQuery(this.pending),this.active&&this.gl.deleteQuery(this.active),this.pending=null,this.active=null)}get supported(){return!!(this.gl&&this.ext)}},wn=class{group=new te;plane;planeMaterial;shadowCamera;renderTarget;blurTargetA;blurTargetB;pointCasterMaterial=Y(`point`,!1);bevelCasterMaterial=Y(`point`,!0);areaCasterMaterial=Y(`area`,!1);blurScene=new y;blurCamera=new F(-1,1,1,-1,0,1);blurMesh;blurMaterial;shadowMatrix=new xe;biasMatrix=new xe().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);settings;sunDir=new u(.35,.85,.35).normalize();dirty=!0;footprintKey=``;resolution=0;lastAtlasAt=0;timer=null;timingWindowStart=performance.now();timingWindowCost=0;stats={averageMs:0,amortizedMs:0,lastMs:0,tier:`off`,updates:0,skipReason:`disabled`,timing:`cpu`};constructor(e){this.settings={...e},this.renderTarget=this.makeTarget(1),this.blurTargetA=this.makeTarget(1),this.blurTargetB=this.makeTarget(1),this.planeMaterial=new b({uniforms:{tShadow:{value:this.blurTargetB.texture},shadowMatrix:{value:this.shadowMatrix},opacity:{value:0}},vertexShader:`
        uniform mat4 shadowMatrix;
        varying vec4 vShadowCoord;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vShadowCoord = shadowMatrix * worldPosition;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tShadow;
        uniform float opacity;
        varying vec4 vShadowCoord;
        void main() {
          vec3 projected = vShadowCoord.xyz / max(vShadowCoord.w, 0.00001);
          if (
            projected.x < 0.0 || projected.x > 1.0 ||
            projected.y < 0.0 || projected.y > 1.0 ||
            projected.z < 0.0 || projected.z > 1.0
          ) discard;
          float shade = texture2D(tShadow, projected.xy).r;
          gl_FragColor = vec4(0.0, 0.0, 0.0, shade * opacity);
        }
      `,transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,premultipliedAlpha:!0,toneMapped:!1}),this.plane=new P(new de(1,1),this.planeMaterial),this.plane.rotation.x=-Math.PI/2,this.plane.renderOrder=-100,this.group.add(this.plane),this.shadowCamera=new F(-1,1,1,-1,.1,1e3),this.shadowCamera.layers.set(1),this.blurMaterial=new b({uniforms:{tDiffuse:{value:null},direction:{value:new O(1,0)},resolution:{value:128},blur:{value:1},invertInput:{value:1}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform vec2 direction;
        uniform float resolution;
        uniform float blur;
        uniform float invertInput;
        varying vec2 vUv;
        void main() {
          vec2 stepUv = direction * (blur / resolution);
          float sum = 0.0;
          sum += texture2D(tDiffuse, vUv - 4.0 * stepUv).r * 0.051;
          sum += texture2D(tDiffuse, vUv - 3.0 * stepUv).r * 0.0918;
          sum += texture2D(tDiffuse, vUv - 2.0 * stepUv).r * 0.12245;
          sum += texture2D(tDiffuse, vUv - 1.0 * stepUv).r * 0.1531;
          sum += texture2D(tDiffuse, vUv).r * 0.1633;
          sum += texture2D(tDiffuse, vUv + 1.0 * stepUv).r * 0.1531;
          sum += texture2D(tDiffuse, vUv + 2.0 * stepUv).r * 0.12245;
          sum += texture2D(tDiffuse, vUv + 3.0 * stepUv).r * 0.0918;
          sum += texture2D(tDiffuse, vUv + 4.0 * stepUv).r * 0.051;
          float shade = mix(sum, 1.0 - sum, invertInput);
          gl_FragColor = vec4(vec3(shade), 1.0);
        }
      `,depthTest:!1,depthWrite:!1,toneMapped:!1}),this.blurMesh=new P(new de(2,2),this.blurMaterial),this.blurScene.add(this.blurMesh),this.applySettings(e)}makeTarget(e){let t=new n(e,e,{minFilter:R,magFilter:R,format:N,type:s,depthBuffer:!0});return t.texture.generateMipmaps=!1,t}applySettings(e){q(this.settings,e)||(this.dirty=!0),this.settings={...e},this.group.visible=e.enabled,this.plane.position.y=Math.max(.01,e.groundOffset),this.planeMaterial.uniforms.opacity.value=ue.clamp(e.opacity*e.darkness,0,1)}setSunDirection(e){if(e.lengthSq()<1e-6)return;let t=e.clone().normalize();t.y<.12&&(t.y=.12),t.normalize(),this.sunDir.distanceToSquared(t)<1e-8||(this.sunDir.copy(t),this.dirty=!0)}markDirty(){this.dirty=!0}setAdaptiveZoomState(e){Sn(this.pointCasterMaterial,e),Sn(this.bevelCasterMaterial,e),Sn(this.areaCasterMaterial,e),this.dirty=!0}setCasterObjectOpacity(e){let t=ue.clamp(e,0,1),n=this.pointCasterMaterial.userData.materialOpacity??1;Math.abs(n-t)<1e-6||(J(this.pointCasterMaterial,t),J(this.bevelCasterMaterial,t),J(this.areaCasterMaterial,t),this.dirty=!0)}configureFootprint(e){this.plane.position.set(e.center.x,Math.max(.01,this.settings.groundOffset),e.center.z),this.plane.scale.set(e.width,e.depth,1),this.plane.updateMatrixWorld(!0);let t=Math.max(e.width,e.depth)*.75,n=Math.max(t*2.5,100);this.shadowCamera.left=-t,this.shadowCamera.right=t,this.shadowCamera.top=t,this.shadowCamera.bottom=-t,this.shadowCamera.near=.1,this.shadowCamera.far=n*3,this.shadowCamera.position.copy(this.sunDir).multiplyScalar(n).add(e.center),this.shadowCamera.up.set(0,1,0),this.shadowCamera.lookAt(e.center),this.shadowCamera.updateProjectionMatrix(),this.shadowCamera.updateMatrixWorld(!0),this.shadowMatrix.copy(this.biasMatrix).multiply(this.shadowCamera.projectionMatrix).multiply(this.shadowCamera.matrixWorldInverse)}setResolution(e){e!==this.resolution&&(this.resolution=e,this.renderTarget.setSize(e,e),this.blurTargetA.setSize(e,e),this.blurTargetB.setSize(e,e),this.blurMaterial.uniforms.resolution.value=e,this.dirty=!0)}prerender(e,t,n,r,i){this.timer||=new Cn(e);let a=this.timer.poll();if(a!==null&&this.recordTiming(a,`gpu`),!this.settings.enabled){this.skip(`disabled`);return}if(!n){this.skip(`no-caster`);return}let o=_n(r,i,{padding:this.settings.viewportPadding,minExtent:Math.max(10,this.settings.size),maxExtent:Math.max(10,this.settings.maxExtent)});if(this.configureFootprint(o),o.skipReason){this.skip(o.skipReason);return}let s=r.isMoving();o.key!==this.footprintKey&&(this.footprintKey=o.key,this.dirty=!0),this.stats.skipReason=null,this.group.visible=!0;let c=yn(this.settings.quality,s,this.stats.averageMs);if(this.stats.tier=c,!this.dirty)return;let l=performance.now();if(s&&l-this.lastAtlasAt<50)return;let u=bn(c,this.settings.resolution);this.setResolution(u),this.lastAtlasAt=l;let d=l;this.timer.begin();let f=e.getRenderTarget(),p=e.autoClear,m=n.material,h=n.geometry,g=n.userData.contactShadowGeometry,_=n.frustumCulled,v=new M,y=e.getClearAlpha();e.getClearColor(v);try{let r=!!n.userData.contactShadowWorldBevel,i=n.userData.adaptiveScaleMode,a=m,o=typeof a.opacity==`number`?a.opacity:1;J(this.pointCasterMaterial,o),J(this.bevelCasterMaterial,o),J(this.areaCasterMaterial,o),n.material=i===`area`?this.areaCasterMaterial:r?this.bevelCasterMaterial:this.pointCasterMaterial,g&&(n.geometry=g),n.frustumCulled=!1,this.group.visible=!1,e.autoClear=!0,e.setRenderTarget(this.renderTarget),e.setClearColor(0xffffff,1),e.clear(),e.render(t,this.shadowCamera);let c=s?.5:Math.max(.5,this.settings.blur);this.blurMaterial.uniforms.tDiffuse.value=this.renderTarget.texture,this.blurMaterial.uniforms.direction.value.set(1,0),this.blurMaterial.uniforms.blur.value=c,this.blurMaterial.uniforms.invertInput.value=1,e.setRenderTarget(s?this.blurTargetB:this.blurTargetA),e.setClearColor(0,1),e.clear(),e.render(this.blurScene,this.blurCamera),s||(this.blurMaterial.uniforms.tDiffuse.value=this.blurTargetA.texture,this.blurMaterial.uniforms.direction.value.set(0,1),this.blurMaterial.uniforms.invertInput.value=0,e.setRenderTarget(this.blurTargetB),e.clear(),e.render(this.blurScene,this.blurCamera),this.dirty=!1),this.stats.updates+=1}finally{n.material=m,n.geometry=h,n.frustumCulled=_,this.group.visible=this.settings.enabled,e.setRenderTarget(f),e.setClearColor(v,y),e.autoClear=p,this.timer.end(),this.timer.supported?r.triggerRepaint():this.recordTiming(performance.now()-d,`cpu`)}}skip(e){this.group.visible=!1,this.stats.tier=`off`,this.stats.skipReason=e}recordTiming(e,t){this.stats.lastMs=e,this.stats.averageMs=this.stats.averageMs===0?e:this.stats.averageMs*.85+e*.15,this.stats.timing=t,this.timingWindowCost+=e,this.flushTimingWindow()}flushTimingWindow(){let e=performance.now(),t=e-this.timingWindowStart;t<500||(this.stats.amortizedMs=this.timingWindowCost/Math.max(1,t/(1e3/60)),this.timingWindowCost=0,this.timingWindowStart=e)}getStats(){return this.flushTimingWindow(),{...this.stats}}dispose(){this.timer?.dispose(),this.plane.geometry.dispose(),this.planeMaterial.dispose(),this.pointCasterMaterial.dispose(),this.bevelCasterMaterial.dispose(),this.areaCasterMaterial.dispose(),this.blurMaterial.dispose(),this.blurMesh.geometry.dispose(),this.renderTarget.dispose(),this.blurTargetA.dispose(),this.blurTargetB.dispose()}};function Tn(e,t){return e<t?`${e}:${t}`:`${t}:${e}`}function X(e,t=1e6){return`${Math.round(e.x*t)}:${Math.round(e.y*t)}:${Math.round(e.z*t)}`}function En(e){let t=e.getAttribute(`position`),n=e.getIndex(),r=[],i=new Map,a=e=>{let n=new u().fromBufferAttribute(t,e),a=X(n),o=i.get(a);if(o!==void 0)return o;let s=r.length;return r.push(n),i.set(a,s),s},o=[],s=n?n.count/3:t.count/3;for(let e=0;e<s;e++){let t=n?n.getX(e*3):e*3,i=n?n.getX(e*3+1):e*3+1,s=n?n.getX(e*3+2):e*3+2,c=[a(t),a(i),a(s)],l=r[c[0]],d=r[c[1]],f=r[c[2]],p=new u().subVectors(d,l).cross(new u().subVectors(f,l)).normalize();p.lengthSq()<1e-12||o.push({verts:c,normal:p})}let c=new Map;for(let e=0;e<o.length;e++){let[t,n,r]=o[e].verts;for(let[i,a]of[[t,n],[n,r],[r,t]]){let t=Tn(i,a),n=c.get(t);n||(n={a:i,b:a,faces:[]},c.set(t,n)),n.faces.push(e)}}return{positions:r,faces:o,edges:c}}function Dn(e,t,n){let[r,i,a]=t.verts,o=[e[r],e[i],e[a]],s=t.normal,c=o[1].distanceTo(o[2]),l=o[2].distanceTo(o[0]),d=o[0].distanceTo(o[1]),f=new u().subVectors(o[1],o[0]).cross(new u().subVectors(o[2],o[0])).length()*.5/Math.max(.5*(c+l+d),1e-8),p=Math.min(n,f*.45);if(p<=1e-8)return o.map(e=>e.clone());let m=(e,t)=>{let n=new u().subVectors(t,e).normalize(),r=new u().crossVectors(s,n).normalize();return{origin:new u().copy(e).addScaledVector(r,p),dir:n}},h=[m(o[0],o[1]),m(o[1],o[2]),m(o[2],o[0])],g=(e,t)=>{let n=new u().subVectors(e.origin,t.origin),r=e.dir.dot(e.dir),i=e.dir.dot(t.dir),a=t.dir.dot(t.dir),o=e.dir.dot(n),s=t.dir.dot(n),c=r*a-i*i,l=Math.abs(c)>1e-12?(i*s-a*o)/c:0;return new u().copy(e.origin).addScaledVector(e.dir,l)};return[g(h[2],h[0]),g(h[0],h[1]),g(h[1],h[2])]}function On(e,t,n,r){e.push(t.x,t.y,t.z,n.x,n.y,n.z,r.x,r.y,r.z)}function kn(e,n,r=1){let i=Math.max(0,n);if(i<=1e-6)return e.clone();let{positions:a,faces:o,edges:s}=En(e);if(!o.length)return e.clone();let c=Math.max(1,Math.round(r)),l=o.map(e=>Dn(a,e,i)),d=(e,t)=>{let n=o[e].verts.indexOf(t);return n<0?null:l[e][n]},f=[];for(let e=0;e<o.length;e++){let[t,n,r]=l[e];On(f,t,n,r)}for(let e of s.values()){if(e.faces.length!==2)continue;let[t,n]=e.faces,r=d(t,e.a),a=d(t,e.b),s=d(n,e.a),l=d(n,e.b);if(!r||!a||!s||!l)continue;let p=o[t].normal,m=o[n].normal,h=new u().addVectors(p,m).normalize(),g=c>1?i:0,_=new u().addVectors(r,a).multiplyScalar(.5),v=new u().addVectors(s,l).multiplyScalar(.5),y=new u().subVectors(a,r).cross(new u().subVectors(v,_)).dot(h)<0,b=y?s:r,x=y?l:a,S=y?r:s,C=y?a:l,w=y?m:p,T=y?p:m;for(let e=0;e<c;e++){let t=e/c,n=(e+1)/c,r=(e,t,n,r,i)=>{let a=new u().lerpVectors(t,n,e);if(g>0){let t=new u().lerpVectors(r,i,e).normalize(),n=Math.sin(Math.PI*e)*g*.35;a.addScaledVector(t,n)}return a},i=r(t,b,S,w,T),a=r(n,b,S,w,T),o=r(t,x,C,w,T),s=r(n,x,C,w,T);On(f,i,o,s),On(f,i,s,a)}}let p=new Map;for(let e=0;e<o.length;e++)for(let t of o[e].verts){let n=p.get(t);n||(n=[],p.set(t,n)),n.push(e)}for(let[e,t]of p){let n=a[e],r=[];for(let n of t){let t=d(n,e);t&&r.push(t)}if(r.length<3)continue;let i=n.clone().normalize(),o=new u;Math.abs(i.y)<.9?o.set(0,1,0):o.set(1,0,0);let s=new u().crossVectors(i,o).normalize(),c=new u().crossVectors(i,s).normalize();r.sort((e,t)=>{let r=new u().subVectors(e,n),i=new u().subVectors(t,n);return Math.atan2(r.dot(c),r.dot(s))-Math.atan2(i.dot(c),i.dot(s))});for(let e=1;e<r.length-1;e++)On(f,r[0],r[e],r[e+1])}let m=new t;return m.setAttribute(`position`,new D(new Float32Array(f),3)),m.computeVertexNormals(),m}var An={low:{defaultBevelSegments:1},medium:{defaultBevelSegments:4},high:{defaultBevelSegments:8}};function jn(e){return Math.max(0,Math.min(5,Math.round(e)-1))}function Mn(e){let t=(1+Math.sqrt(5))/2,n=new u(0,1,t).normalize(),r=new u(0,1,0),i=new w().setFromUnitVectors(n,r);e.applyQuaternion(i)}function Nn(e){let t=e.toNonIndexed();return e.dispose(),t.computeVertexNormals(),t}function Pn(e,t,n){let r=kn(e,Math.min(.2,Math.max(0,t)*.5),n);return e.dispose(),r.translate(0,.5,0),r}var Fn={pillar:{label:`Pillars (cubes)`,edgeTreatment:`world-bevel`,edgeLabel:`World-space bevel`,radiusLabel:`Radius (fraction of width)`,segmentsLabel:`Bevel segments`,supportsBevelRadius:!0},icosphere:{label:`Icospheres`,edgeTreatment:`edge-bevel`,edgeLabel:`Edge bevel`,radiusLabel:`Bevel width`,segmentsLabel:`Bevel segments`,supportsBevelRadius:!0},octahedron:{label:`Octahedrons`,edgeTreatment:`edge-bevel`,edgeLabel:`Edge bevel`,radiusLabel:`Bevel width`,segmentsLabel:`Bevel segments`,supportsBevelRadius:!0}};function In(e){return ze(e)&&Fn[e].edgeTreatment===`world-bevel`}function Ln(e){return ze(e.primitive)?e.primitive===`icosphere`?{enabled:e.icosphereBevelEnabled,size:e.icosphereBevelSize,segments:e.icosphereBevelSegments}:e.primitive===`octahedron`?{enabled:e.octahedronBevelEnabled,size:e.octahedronBevelSize,segments:e.octahedronBevelSegments}:{enabled:e.bevelEnabled,size:e.bevelSize,segments:e.bevelSegments}:{enabled:!1,size:0,segments:1}}function Rn(e,t){let n=An[t.quality],r=t.bevelEnabled??!1,i=Math.min(.49,Math.max(0,t.bevelSize??0)),a=Math.max(1,Math.round(t.bevelSegments??n.defaultBevelSegments)),o=r&&i>1e-4;switch(e){case`pillar`:{if(r&&i>1e-4)return new pe(1,1,1,a,.25);let e=new ne(1,1,1);return e.translate(0,.5,0),e}case`icosphere`:{let e=jn(t.icosphereSubdivisions??1),n=new p(.5,e);return Mn(n),o?Pn(n,i,a):(n=Nn(n),n.translate(0,.5,0),n)}case`octahedron`:{let e=new re(.5,0);return o?Pn(e,i,a):(e=Nn(e),e.translate(0,.5,0),e)}}}function zn(e){let t=ue.degToRad(e);return Math.PI-t}function Z(e,t=[`bearing`,`heading`]){for(let n of t){let t=e[n],r=typeof t==`number`?t:typeof t==`string`?Number(t):NaN;if(Number.isFinite(r))return(r%360+360)%360}return null}var Bn=new h,Q=new M,Vn=new u,Hn=[];function Un(e){if(e){e.boundingBox||e.computeBoundingBox();let t=e.boundingBox;if(t)return{hx:Math.max(1e-4,(t.max.x-t.min.x)*.5),hz:Math.max(1e-4,(t.max.z-t.min.z)*.5)}}return{hx:.5,hz:.5}}function Wn(e){let t=1/0,n=-1/0;for(let r of e)typeof r.value==`number`&&Number.isFinite(r.value)&&(t=Math.min(t,r.value),n=Math.max(n,r.value));return!Number.isFinite(t)||!Number.isFinite(n)||t===n?{min:0,max:1}:{min:t,max:n}}function Gn(e){let t=e.length>=2?e:[...Lt];for(;Hn.length<t.length;)Hn.push(new M);for(let e=0;e<t.length;e++)Hn[e].set(t[e]);return Hn.slice(0,t.length)}function Kn(e,t){let n=Math.min(1,Math.max(0,e));if(t.length===1)return Q.copy(t[0]);let r=t.length-1,i=n*r,a=Math.min(r-1,Math.floor(i)),o=i-a;return Q.copy(t[a]).lerp(t[a+1],o)}function qn(e,t,n){let r=t.get(e);if(!r){let i=t.size%n.length;r=new M(n[i]),t.set(e,r)}return r}function Jn(e){if(!e)return;let t=e.userData.contactShadowGeometry;t&&t!==e.geometry&&t.dispose(),e.geometry.dispose(),e.parent?.remove(e)}function Yn(e){let{points:t,material:n}=e,r=Array(t.length),{min:i,max:a}=Wn(t),o=a-i||1,s=i,c=a;if(e.colorMode===`value`&&e.colorProperty){let n=[];for(let r of t){let t=r.properties[e.colorProperty],i=typeof t==`number`?t:typeof t==`string`?Number(t):NaN;Number.isFinite(i)&&n.push(i)}n.length&&(s=Math.min(...n),c=Math.max(...n),s===c&&(c=s+1))}let l=c-s||1,u=new Map,d=e.colorMode===`value`?Gn(e.colorRamp):[],f=e.colorMode===`categorical`?ke(e.colorRamp):[],p=e.primitive===`pillar`,m=new M(n.color),h=!1;for(let n=0;n<t.length;n++){let a=t[n];pn(e.origin,a.lng,a.lat,0,Vn);let c=It(n,e.opacityRandomMin,e.opacityRandomMax);c<.999&&(h=!0);let g=typeof a.value==`number`&&Number.isFinite(a.value)?(a.value-i)/o:.35,_=e.baseScale,v=e.baseScale,y=e.baseScale;if(p)v=e.baseScale+g*e.heightScale;else{let t=e.baseScale+g*e.heightScale*.5;_=t,v=t,y=t}if(e.colorMode===`value`){let t=g;if(e.colorProperty){let n=a.properties[e.colorProperty],r=typeof n==`number`?n:typeof n==`string`?Number(n):NaN;Number.isFinite(r)&&(t=(r-s)/l)}Kn(t,d)}else if(e.colorMode===`categorical`&&e.colorProperty){let t=a.properties[e.colorProperty];Q.copy(qn(String(t??`unknown`),u,f))}else Q.copy(m);let b=Z(a.properties);r[n]={x:Vn.x,y:Vn.y,z:Vn.z,sx:_,sy:v,sz:y,yaw:b==null?0:zn(b),colorR:Q.r,colorG:Q.g,colorB:Q.b,opacity:c,adaptiveSize:_,scaleCap:Ve,bevelRadius:e.bevelSize*e.baseScale}}n.userData.needsFeatureOpacityTransparency=h,h&&(n.transparent=!0);let g=Un(e.geometry),_=r.map(e=>({x:e.x,z:e.z,yaw:e.yaw,hx:Math.max(1e-4,g.hx*e.sx+vt),hz:Math.max(1e-4,g.hz*e.sz+vt)})),v=Ue(_);for(let e=0;e<r.length;e++)r[e].scaleCap=v[e];return r}function Xn(e,t){if(t<=0)return null;let n=e.geometry??(ze(e.primitive)?Rn(e.primitive,{quality:e.quality,icosphereSubdivisions:e.icosphereSubdivisions,bevelEnabled:e.bevelEnabled,bevelSize:e.bevelSize,bevelSegments:e.bevelSegments}):null);if(!n)throw Error(`Missing geometry for marker model "${e.primitive}"`);let r=e.bevelEnabled&&e.bevelSize>1e-4&&In(e.primitive),i=new Float32Array(t),a=new Float32Array(t);a.fill(Ve),n.setAttribute(`adaptiveScaleSize`,new j(i,1)),n.setAttribute(`adaptiveScaleCap`,new j(a,1));let o=new Float32Array(t);n.setAttribute(`featureOpacity`,new j(o,1)),n.setAttribute(`pillarColor`,new j(new Float32Array(t*3),3)),n.setAttribute(`pillarLit`,new j(new Float32Array(t),1)),r&&(n.setAttribute(`instanceSize`,new j(new Float32Array(t*3),3)),n.setAttribute(`instanceBevelRadius`,new j(new Float32Array(t),1)));let s=new ye(n,e.material,t);if(s.layers.enable(1),s.userData.contactShadowWorldBevel=r,s.userData.adaptiveScaleMode=`point`,s.userData.useWorldBevel=r,s.userData.useInstanceColor=e.colorMode!==`none`,e.primitive===`icosphere`||e.primitive===`octahedron`){let t=e.primitive===`icosphere`?new p(.5,0):new re(.5,0);t.translate(0,.5,0),t.setAttribute(`adaptiveScaleSize`,new j(i,1)),t.setAttribute(`adaptiveScaleCap`,new j(a,1)),t.setAttribute(`featureOpacity`,new j(o,1)),s.userData.contactShadowGeometry=t}return s.frustumCulled=e.frustumCulled,s.instanceMatrix.setUsage(we),s.userData.useInstanceColor&&(s.instanceColor=new j(new Float32Array(t*3),3)),s.count=0,s}function Zn(e,t,n){let r=e.instanceMatrix.count,i=Math.min(n.length,r),a=!!e.userData.useWorldBevel,o=!!e.userData.useInstanceColor,s=e.geometry,c=s.getAttribute(`adaptiveScaleSize`),l=s.getAttribute(`adaptiveScaleCap`),u=s.getAttribute(`featureOpacity`),d=s.getAttribute(`instanceSize`),f=s.getAttribute(`instanceBevelRadius`);for(let r=0;r<i;r++){let i=t[n[r]];Bn.position.set(i.x,i.y,i.z),Bn.scale.set(a?1:i.sx,a?1:i.sy,a?1:i.sz),Bn.rotation.set(0,i.yaw,0),Bn.updateMatrix(),e.setMatrixAt(r,Bn.matrix),c&&c.setX(r,i.adaptiveSize),l&&l.setX(r,i.scaleCap),u&&u.setX(r,i.opacity),a&&d&&f&&(d.setXYZ(r,i.sx,i.sy,i.sz),f.setX(r,i.bevelRadius)),o&&(Q.setRGB(i.colorR,i.colorG,i.colorB),e.setColorAt(r,Q))}e.count=i,e.instanceMatrix.needsUpdate=!0,e.computeBoundingSphere(),c&&(c.needsUpdate=!0),l&&(l.needsUpdate=!0),u&&(u.needsUpdate=!0),d&&(d.needsUpdate=!0),f&&(f.needsUpdate=!0),e.instanceColor&&(e.instanceColor.needsUpdate=!0)}function Qn(e,t){e&&(e.frustumCulled=t)}var $n=new h,er=new M,tr={x:0,z:.55},nr={x:-.32,z:-.45},rr=[tr,nr,{x:.32,z:-.45}],ir=.05,ar=2,or=24,sr=tr.z-nr.z,cr=6;function lr(e,t){return{x:e.x-t.x,z:e.z-t.z}}function ur(e){return Math.hypot(e.x,e.z)}function dr(e,t,n){let r=lr(e,t),i=lr(n,t),a=ur(r),o=ur(i),s=(r.x*i.x+r.z*i.z)/(a*o);return Math.acos(Math.min(1,Math.max(-1,s)))}function fr(e=rr){let t=e.length,n=e.map((n,r)=>dr(e[(r+t-1)%t],n,e[(r+1)%t])),r=1/0;for(let i=0;i<t;i++){let a=(i+1)%t,o=ur(lr(e[a],e[i])),s=1/Math.tan(n[i]/2)+1/Math.tan(n[a]/2);s>0&&(r=Math.min(r,o/s))}return r}function pr(e=ar){let t=Math.max(0,e)/or*sr;return Math.min(t,fr()*.92)}function mr(e=pr(),t=cr){let n=rr,r=Math.max(0,Math.min(e,fr(n)*.92));if(r<1e-6)return n.map(e=>({...e}));let i=n.length,a=[];for(let e=0;e<i;e++){let o=n[(e+i-1)%i],s=n[e],c=n[(e+1)%i],l=lr(o,s),u=lr(c,s),d=1/ur(l),f=1/ur(u),p={x:l.x*d,z:l.z*d},m={x:u.x*f,z:u.z*f},h=Math.acos(Math.min(1,Math.max(-1,p.x*m.x+p.z*m.z))),g=r/Math.tan(h/2),_={x:s.x+p.x*g,z:s.z+p.z*g},v={x:s.x+m.x*g,z:s.z+m.z*g},y=p.x+m.x,b=p.z+m.z,x=1/Math.hypot(y,b),S=r/Math.sin(h/2),C={x:s.x+y*x*S,z:s.z+b*x*S},w=Math.atan2(_.z-C.z,_.x-C.x),T=Math.atan2(v.z-C.z,v.x-C.x)-w;for(;T<0;)T+=Math.PI*2;for(;T>=Math.PI*2;)T-=Math.PI*2;let E=Math.max(1,t);for(let e=0;e<=E;e++){let t=w+T*e/E;a.push({x:C.x+r*Math.cos(t),z:C.z+r*Math.sin(t)})}}return a}function hr(e=ar){let n=mr(pr(e)),r=0,i=0;for(let e of n)r+=e.x,i+=e.z;r/=n.length,i/=n.length;let a=[],o=ir;for(let e=0;e<n.length;e++){let t=n[e],s=n[(e+1)%n.length];a.push(r,o,i,t.x,o,t.z,s.x,o,s.z)}let s=new t;return s.setAttribute(`position`,new D(a,3)),s.computeVertexNormals(),s}function gr(e){return new Ce({color:e,side:2,toneMapped:!1,depthWrite:!0,depthTest:!0})}function _r(e,t,n){if(t<=0)return null;let r=hr(),i=new ye(r,e,t);return i.frustumCulled=!1,i.renderOrder=1,i.instanceMatrix.setUsage(we),i.userData.useInstanceColor=n,n&&(i.instanceColor=new j(new Float32Array(t*3),3)),i.count=0,i}function vr(e){if(!e)return;e.geometry.dispose();let t=e.material;if(Array.isArray(t))for(let e of t)e.dispose();else t.dispose();e.parent?.remove(e)}function yr(e,t,n,r){let i=e.instanceMatrix.count,a=Math.min(n.length,i),o=!!e.userData.useInstanceColor;for(let i=0;i<a;i++){let a=t[n[i]],s=Ne(Ke(a.adaptiveSize,r.metersPerPixel,r),a.scaleCap,H(r)),c=Math.max(a.sx*s,.5),l=Math.max(a.sz*s,.5);$n.position.set(a.x,a.y,a.z),$n.scale.set(c,1,l),$n.rotation.set(0,a.yaw,0),$n.updateMatrix(),e.setMatrixAt(i,$n.matrix),o&&(er.setRGB(a.colorR,a.colorG,a.colorB),e.setColorAt(i,er))}e.count=a,e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}function br(e){let t=e.match(/^(\d+)\s*-\s*(\d+)\s*\/\s*(\d+)$/);if(t){let e=Number(t[1]),n=Number(t[2]),r=Number(t[3]);if(r)return e+n/r}let n=e.match(/^(\d+)\s*\/\s*(\d+)$/);if(n){let e=Number(n[2]);if(e)return Number(n[1])/e}let r=Number(e);return Number.isFinite(r)?r:void 0}function xr(e){let t=0,n=!1,r=/(\d+(?:\.\d+)?)\s*'/g,i;for(;i=r.exec(e);)t+=Number(i[1])*12,n=!0;let a=/(\d+\s*-\s*\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:\.\d+)?)\s*"/g;for(;i=a.exec(e);){let e=br(i[1].replace(/\s+/g,``));e!==void 0&&(t+=e,n=!0)}return n&&t>0?t:void 0}function Sr(e){if(typeof e==`number`&&Number.isFinite(e)&&e>0)return e;if(typeof e!=`string`)return;let t=e.trim().toUpperCase();if(!t)return;let n=/\b(DBL|DOUBLE|DUAL)\b/.test(t)?2:1,r=/\b(DIA|DIAM|FLAP|CIRC)\b/.test(t),i=/\bEGG\b/.test(t),a=e=>e*n/144;if(r){let e=xr(t);if(!e)return;let n=e/2;return a(Math.PI*n*n)}let o=t.split(/\s*X\s*/);if(o.length>=2){let e=xr(o[0]),t=xr(o[1]);return!e||!t?void 0:a(i?e/2*Math.PI*(t/2):e*t)}}function Cr(e){return!e.startsWith(`/data/`)&&!e.startsWith(`/assets/`)?e:`${zt}map3d${e}`}function wr(e){return typeof e==`number`&&Number.isFinite(e)}function Tr(e){if(!Array.isArray(e)||e.length<2)return null;let t=Number(e[0]),n=Number(e[1]);return Number.isFinite(t)&&Number.isFinite(n)?{lng:t,lat:n}:null}function Er(e){for(let t of[`name`,`NAME`,`NAME_EN`,`Name`,`place`,`title`,`city`]){let n=e[t];if(typeof n==`string`&&n.trim())return n}}function Dr(e,t){if(!t)return;let n=e[t];if(wr(n))return n;if(typeof n==`string`&&n.trim()){let e=Number(n);return Number.isFinite(e)?e:Sr(n)}}function Or(e,t,n){if(e.id!==void 0&&e.id!==null)return String(e.id);let r=t.id??t.ISO_A3??t.ADM0_A3;return typeof r==`string`||typeof r==`number`?String(r):`f-${n}`}function kr(e){if(!e)return null;if(e.type===`Point`)return Tr(e.coordinates);if(e.type===`MultiPoint`)return Tr(e.coordinates[0]);if(e.type===`GeometryCollection`)for(let t of e.geometries){let e=kr(t);if(e)return e}return null}function Ar(e){let t=[],n=[];if(e.features.forEach((e,r)=>{let i=e.properties??{},a={id:Or(e,i,r),label:Er(i),properties:i};if(e.geometry?.type===`Polygon`||e.geometry?.type===`MultiPolygon`){n.push({...a,geometry:e.geometry});return}let o=kr(e.geometry);o&&t.push({...a,...o})}),n.length&&t.length)throw Error(`Mixed point and polygon GeoJSON is not supported`);return n.length?{kind:`area`,areas:n}:{kind:`point`,points:t}}function jr(e){let t=[];return e.forEach((e,n)=>{if(!e||typeof e!=`object`)return;let r=e,i=Number(r.lng??r.lon??r.longitude??r.x),a=Number(r.lat??r.latitude??r.y);if(!Number.isFinite(i)||!Number.isFinite(a))return;let o=Object.fromEntries(Object.entries(r).filter(([e])=>![`lng`,`lon`,`longitude`,`x`,`lat`,`latitude`,`y`].includes(e)));t.push({id:String(r.id??n),lng:i,lat:a,label:Er(o),value:wr(r.value)?r.value:void 0,properties:o})}),{kind:`point`,points:t}}function Mr(e){if(!e||typeof e!=`object`)throw Error(`Invalid JSON: expected an object or array`);if(Array.isArray(e))return jr(e);let t=e;if(t.type===`FeatureCollection`&&Array.isArray(t.features))return Ar(t);if(t.type===`Feature`)return Ar({type:`FeatureCollection`,features:[t]});throw Error(`Unsupported JSON. Use a GeoJSON FeatureCollection or [{lng,lat,...}]`)}function Nr(e,t){if(t<=0||e.length<=t)return e;let n=[],r=e.length/t;for(let i=0;i<t;i++)n.push(e[Math.floor(i*r)]);return n}function Pr(e,t){return e.map(e=>({...e,value:Dr(e.properties,t)}))}function Fr(e){return Lr(e.map(e=>[e.lng,e.lat]))}function Ir(e,t){let n=e.geometry.type===`Polygon`?[e.geometry.coordinates]:e.geometry.coordinates;for(let e of n)for(let n of e)for(let e of n){let n=Tr(e);n&&t(n.lng,n.lat)}}function Lr(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let[a,o]of e)t=Math.min(t,a),r=Math.max(r,a),n=Math.min(n,o),i=Math.max(i,o);return Number.isFinite(t)?[[t,n],[r,i]]:null}function Rr(e){let t=[];for(let n of e)Ir(n,(e,n)=>t.push([e,n]));return Lr(t)}function zr(e){return e.kind===`point`?Fr(e.points):Rr(e.areas)}function Br(e){if(!e.length)return null;let t=0,n=0;for(let r of e)t+=r.lng,n+=r.lat;return{lng:t/e.length,lat:n/e.length}}function Vr(e){let t=Rr(e);return t?{lng:(t[0][0]+t[1][0])*.5,lat:(t[0][1]+t[1][1])*.5}:null}async function Hr(e){let t=await fetch(Cr(e));if(!t.ok)throw Error(`Failed to load dataset (${t.status})`);return Mr(await t.json())}var Ur=new Se,Wr=new Map;function Gr(e){let n=e.index?e.toNonIndexed():e,r=n.getAttribute(`position`);if(!r)throw Error(`GLB mesh is missing position attribute`);let i=new t;return i.setAttribute(`position`,r.clone()),n!==e&&n.dispose(),i}function Kr(e){e.computeBoundingBox();let t=e.boundingBox,n=new xe;if(!t)return n;let r=new u,i=new u;t.getSize(r),t.getCenter(i);let a=Math.max(r.x,r.y,r.z)||1,o=new xe().makeTranslation(-i.x,-t.min.y,-i.z);return new xe().makeScale(1/a,1/a,1/a).multiply(o)}function qr(e,t){e.applyMatrix4(t),e.computeBoundingBox();let n=e.boundingBox;n&&e.translate(0,-n.min.y,0),e.computeVertexNormals(),e.computeBoundingSphere()}function Jr(e){if(!e.length)return[];let t=Kr(e[0]);return e.map(e=>{let n=e.clone();return qr(n,t),n})}function Yr(e){e.updateMatrixWorld(!0);let t=[];return e.traverse(e=>{let n=e;if(!n.isMesh||!n.geometry)return;let r=Gr(n.geometry);r.applyMatrix4(n.matrixWorld),t.push(r)}),t}function Xr(e,t=0){let n=Yr(e);if(!n.length)throw Error(`No meshes found in model`);let r=le(n,!1);for(let e of n)e.dispose();if(!r)throw Error(`Failed to merge model meshes`);return t&&r.rotateY(t),r}async function Zr(e,t){let n=`${e}@${t}`,r=Wr.get(n);if(r)return r;let i=new Promise((n,r)=>{Ur.load(Cr(e),e=>{try{n(Xr(e.scene,t))}catch(e){r(e)}},void 0,e=>r(e))});Wr.set(n,i);try{return await i}catch(e){throw Wr.delete(n),e}}async function Qr(e){if(!Xe(e))throw Error(`Model "${e}" is not a GLB marker asset`);let t=Fe(e),n=qe(e);return Jr(await Promise.all(Array.from({length:n},(n,r)=>Zr(B(e,r),t))))}var $r=class{frames=0;lastTs=0;fps=0;tick(e=performance.now()){this.lastTs||=e,this.frames+=1;let t=e-this.lastTs;return t>=500&&(this.fps=this.frames*1e3/t,this.frames=0,this.lastTs=e),this.fps}get value(){return this.fps}};function ei(e,t){if(!t)return null;let n=e.properties[t],r=typeof n==`number`?n:typeof n==`string`?Number(n):NaN;return Number.isFinite(r)?r:null}function ti(e,t){let n=1/0,r=-1/0;for(let i of e){let e=t(i);e!==null&&(n=Math.min(n,e),r=Math.max(r,e))}return Number.isFinite(n)&&Number.isFinite(r)&&n!==r?{min:n,max:r}:{min:0,max:1}}function ni(e,t,n){let r=e.length>=2?e:[...Lt],i=ue.clamp(t,0,1)*(r.length-1),a=Math.min(r.length-2,Math.floor(i));return n.set(r[a]).lerp(new M(r[a+1]),i-a)}function ri(e,t){let n=new u,r=[];for(let i of e){let e=Number(i[0]),a=Number(i[1]);if(!Number.isFinite(e)||!Number.isFinite(a))continue;pn(t,e,a,0,n);let o=new O(n.x,-n.z),s=r[r.length-1];(!s||s.distanceToSquared(o)>1e-8)&&r.push(o)}return r.length>2&&r[0].distanceToSquared(r[r.length-1])<1e-8&&r.pop(),r}function ii(e,t){let n=ri(e[0]??[],t);if(n.length<3)return null;S.isClockWise(n)||n.reverse();let r=new o(n);for(let n of e.slice(1)){let e=ri(n,t);e.length<3||(S.isClockWise(e)&&e.reverse(),r.holes.push(new ge(e)))}return r}function ai(e,t){let n=e.getAttribute(`position`),r=new Float32Array(n.count*3);for(let e=0;e<n.count;e++)r[e*3]=t.r,r[e*3+1]=t.g,r[e*3+2]=t.b;e.setAttribute(`color`,new x(r,3))}function oi(e,t){let n=e.getAttribute(`position`),r=new Float32Array(n.count);r.fill(t),e.setAttribute(`featureOpacity`,new x(r,1))}function si(e){let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)if(!Number.isFinite(t.getX(e))||!Number.isFinite(t.getY(e))||!Number.isFinite(t.getZ(e)))return!1;return!0}function ci(e){if(!e.areas.length)return null;let t=ti(e.areas,e=>typeof e.value==`number`&&Number.isFinite(e.value)?e.value:null),n=ti(e.areas,t=>ei(t,e.colorProperty)),r=new Map,i=new M,a=[],o=[],s=0,c=0,l=!1;for(let u of e.areas){let d=typeof u.value==`number`&&Number.isFinite(u.value)?u.value:t.min,f=ue.clamp((d-t.min)/(t.max-t.min||1),0,1),p=It(c,e.opacityRandomMin,e.opacityRandomMax);c+=1,p<.999&&(l=!0);let m=Math.max(1,e.baseHeight+f*e.extrusionScale),h=Math.min(m*.25,Math.max(0,e.bevelSize*Math.max(e.baseHeight,m*.05)));if(e.colorMode===`value`){let t=ei(u,e.colorProperty),r=t===null?f:(t-n.min)/(n.max-n.min||1);ni(e.colorRamp,r,i)}else if(e.colorMode===`categorical`&&e.colorProperty){let t=String(u.properties[e.colorProperty]??`unknown`),n=r.get(t);if(!n){let i=ke(e.colorRamp);n=new M(i[r.size%i.length]),r.set(t,n)}i.copy(n)}else i.copy(e.material.color);let g=u.geometry.type===`Polygon`?[u.geometry.coordinates]:u.geometry.coordinates;for(let t of g){let n=ii(t,e.origin);if(!n)continue;let r={depth:m,steps:1,bevelEnabled:e.bevelEnabled&&h>1e-4,bevelSize:h,bevelThickness:h,bevelSegments:Math.max(1,Math.round(e.bevelSegments)),curveSegments:1},c=new T(n,r);if(si(c)||(c.dispose(),c=new T(n,{depth:m,steps:1,bevelEnabled:!1,curveSegments:1})),!si(c)){c.dispose();continue}c.rotateX(-Math.PI/2);let l=new Float32Array(c.getAttribute(`position`).count);l.fill(m),c.setAttribute(`adaptiveScaleSize`,new x(l,1)),ai(c,i),oi(c,p);let d=c.getAttribute(`position`).count;o.push({id:u.id,value:typeof u.value==`number`?u.value:void 0,vertexStart:s,vertexCount:d}),s+=d,a.push(c)}}if(!a.length)return null;let u=le(a,!1);for(let e of a)e.dispose();if(!u)return null;let d=new Float32Array(u.getAttribute(`position`).count),f=new Float32Array(d.length*3);u.setAttribute(`flagCovered`,new x(d,1)),u.setAttribute(`flagColor`,new x(f,3)),u.computeVertexNormals(),e.material.vertexColors=!0,e.material.needsUpdate=!0,e.material.userData.needsFeatureOpacityTransparency=l,l&&(e.material.transparent=!0);let p=new P(u,e.material);return p.layers.enable(1),p.userData.contactShadowWorldBevel=!1,p.userData.adaptiveScaleMode=`area`,p.frustumCulled=e.frustumCulled,p.userData.featureCount=e.areas.length,p.userData.areaFlagSpans=o,p}function li(e){e&&(e.parent?.remove(e),e.geometry.dispose())}function ui(e,t,n,r,i,a){let o=Math.max(1,i)*.5,s=Math.max(0,a),c=n,l=r-(s+o),u=e-c,d=t-l;if(u*u+d*d<=o*o)return!0;if(s<=0)return!1;let f=Math.min(l+o*.7,r),p=Math.max(l+o*.7,r),m=Math.max(5,o*.22);return t>=f&&t<=p&&Math.abs(e-n)<=m}function di(e,t,n,r,i){if(!(n>0)||r<=0||i<=0)return null;let a=e/n,o=t/n;return a<-1.2||a>1.2||o<-1.2||o>1.2?null:{x:(a*.5+.5)*r,y:(.5-o*.5)*i}}function fi(e,t,n,r){return e+t*Math.max(n,.05)*r}var pi=.72,mi=.35,hi={minFilter:R,magFilter:R,format:N,type:s,depthBuffer:!0,stencilBuffer:!1},gi=4,_i=new M;function vi(e,t){return{width:Math.max(1,Math.floor(e)),height:Math.max(1,Math.floor(t))}}function yi(e,t,n,r){let i=Math.max(.4,e);if(!t||!Number.isFinite(n)||!Number.isFinite(r))return i;let a=i*2**(n-r);return Math.min(96,Math.max(.4,a))}var bi=2;function xi(e){let t=Math.max(.4,e);if(t<=bi)return{downsample:1,passes:1,passRadius:t};let n=t>24?4:t>8?2:1,r=bi*n;return{downsample:n,passes:Math.min(12,Math.max(1,Math.round(t/r))),passRadius:bi}}function Si(){let e=new t;return e.setAttribute(`position`,new D([-1,-1,0,3,-1,0,-1,3,0],3)),e.setAttribute(`uv`,new D([0,0,2,0,0,2],2)),e}function Ci(e){let t=e.domElement,n=Math.max(e.getPixelRatio(),1e-6),r=t.width/n,i=t.height/n;e.setViewport(0,0,r,i),e.setScissor(0,0,r,i)}function wi(){return new b({uniforms:{uAdaptiveScaleEnabled:{value:0},uAdaptiveMetersPerPixel:{value:1},uAdaptiveMinPixels:{value:8},uAdaptiveMaxPixels:{value:64}},vertexShader:st,fragmentShader:Ft,transparent:!1,depthWrite:!0,depthTest:!0,side:2,blending:0,toneMapped:!1})}function Ti(e,t){e.uniforms.uAdaptiveScaleEnabled.value=+!!t.enabled,e.uniforms.uAdaptiveMetersPerPixel.value=t.metersPerPixel,e.uniforms.uAdaptiveMinPixels.value=t.minPixels,e.uniforms.uAdaptiveMaxPixels.value=t.maxPixels}function Ei(e,t=.3){let n=new b({uniforms:{uRadiusMeters:{value:e},uAltitude:{value:t}},vertexShader:Ze,fragmentShader:Pt,transparent:!1,depthWrite:!0,depthTest:!0,side:2,blending:0,toneMapped:!1});return n.defines={USE_INSTANCING:``},n}function Di(e,t){e.uniforms.uRadiusMeters.value=t}function Oi(e,t,n){let r=e.geometry.getAttribute(`flagCovered`),i=e.geometry.getAttribute(`flagColor`);if(!r||!i)return;let a=ot(t),o=n.coverage??1,s=Math.min(t.length,r.count);for(let e=0;e<s;e++){let s=t[e]??{id:String(e)},c=Tt(s.id,o);r.setX(e,+!!c),c?(_i.set(kt(V(s,n.assignMode,a),n)),i.setXYZ(e,_i.r,_i.g,_i.b)):i.setXYZ(e,0,0,0)}r.needsUpdate=!0,i.needsUpdate=!0}function ki(e,t,n){let r=e.getAttribute(`flagCovered`),i=e.getAttribute(`flagColor`);if(!r||!i)return;for(let e=0;e<r.count;e++)r.setX(e,0),i.setXYZ(e,0,0,0);let a=t.map(e=>({id:e.id,value:e.value})),o=ot(a),s=n.coverage??1,c=new Map;for(let e of t){let t=c.get(e.id);t||(Tt(e.id,s)?(_i.set(kt(V({id:e.id,value:e.value},n.assignMode,o),n)),t={on:!0,r:_i.r,g:_i.g,b:_i.b}):t={on:!1,r:0,g:0,b:0},c.set(e.id,t));let a=Math.min(e.vertexStart+e.vertexCount,r.count);for(let n=e.vertexStart;n<a;n++)r.setX(n,+!!t.on),i.setXYZ(n,t.r,t.g,t.b)}r.needsUpdate=!0,i.needsUpdate=!0}var Ai=class{maskTarget;blurTargetA;blurTargetB;wideBlurA;wideBlurB;strokeTarget;bloomTarget;bloomPing;maskScene=new y;blurScene=new y;blurCamera=new F(-1,1,1,-1,0,1);blurMaterial;strokeScene=new y;strokeCamera=new F(-1,1,1,-1,0,1);strokeMaterial;compositeScene=new y;compositeCamera=new F(-1,1,1,-1,0,1);compositeMaterial;bloomScene=new y;bloomCamera=new F(-1,1,1,-1,0,1);bloomMaterial;softScene=new y;softCamera=new F(-1,1,1,-1,0,1);softMaterial;bloomActive=!1;samples=[];lastMs=0;width=1;height=1;wideWidth=0;wideHeight=0;enabled=!1;constructor(){this.maskTarget=new n(1,1,{...hi,samples:gi}),this.blurTargetA=new n(1,1,{...hi,type:c,depthBuffer:!1}),this.blurTargetB=new n(1,1,{...hi,depthBuffer:!1}),this.wideBlurA=new n(1,1,{...hi,depthBuffer:!1}),this.wideBlurB=new n(1,1,{...hi,depthBuffer:!1}),this.strokeTarget=new n(1,1,{...hi,type:c,depthBuffer:!1}),this.bloomTarget=new n(1,1,{...hi,type:c,depthBuffer:!1}),this.bloomPing=new n(1,1,{...hi,type:c,depthBuffer:!1}),this.blurCamera.matrixWorldAutoUpdate=!1,this.strokeCamera.matrixWorldAutoUpdate=!1,this.compositeCamera.matrixWorldAutoUpdate=!1,this.bloomCamera.matrixWorldAutoUpdate=!1,this.softCamera.matrixWorldAutoUpdate=!1,this.blurMaterial=new b({uniforms:{tDiffuse:{value:null},direction:{value:new O(1,0)},radius:{value:1},resolution:{value:new O(1,1)}},vertexShader:`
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
          vec4 color = texture2D(tDiffuse, vUv) * 0.227027;
          color += texture2D(tDiffuse, vUv + stepUv * 1.384615) * 0.316216;
          color += texture2D(tDiffuse, vUv - stepUv * 1.384615) * 0.316216;
          color += texture2D(tDiffuse, vUv + stepUv * 3.230769) * 0.070270;
          color += texture2D(tDiffuse, vUv - stepUv * 3.230769) * 0.070270;
          gl_FragColor = color;
        }
      `,depthTest:!1,depthWrite:!1,toneMapped:!1});let e=new P(Si(),this.blurMaterial);e.frustumCulled=!1,this.blurScene.add(e),this.softMaterial=new b({uniforms:{tDiffuse:{value:null},uTexel:{value:new O(1,1)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform vec2 uTexel;
        varying vec2 vUv;
        void main() {
          vec4 sum = vec4(0.0);
          for (int y = 0; y < 4; y++) {
            for (int x = 0; x < 4; x++) {
              vec2 o = (vec2(float(x), float(y)) - 1.5) * uTexel;
              sum += texture2D(tDiffuse, vUv + o);
            }
          }
          gl_FragColor = sum * (3.0 / 16.0);
        }
      `,depthTest:!1,depthWrite:!1,toneMapped:!1});let t=new P(Si(),this.softMaterial);t.frustumCulled=!1,this.softScene.add(t),this.strokeMaterial=new b({uniforms:{tMask:{value:this.maskTarget.texture},tBlur:{value:this.blurTargetB.texture},uTexel:{value:new O(1,1)},uTime:{value:0},uPulseSpeed:{value:1},uDashesEnabled:{value:0},uBloomWhiteMix:{value:mi}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:Qe,depthTest:!1,depthWrite:!1,toneMapped:!1});let r=new P(Si(),this.strokeMaterial);r.frustumCulled=!1,this.strokeScene.add(r),this.bloomMaterial=new b({uniforms:{tBloom:{value:this.bloomTarget.texture},uTexel:{value:new O(1,1)},uStrength:{value:1},uTime:{value:0},uPulseSpeed:{value:1}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:Ae,blending:2,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1});let i=new P(Si(),this.bloomMaterial);i.frustumCulled=!1,this.bloomScene.add(i),this.compositeMaterial=new b({uniforms:{tMask:{value:this.maskTarget.texture},tBlur:{value:this.blurTargetB.texture},uTexel:{value:new O(1,1)},uIntensity:{value:1},uTime:{value:0},uPulseSpeed:{value:1},uPulseAmplitude:{value:.35},uPulseEnabled:{value:0},uDashesEnabled:{value:0},uWhiteMix:{value:pi}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:Nt,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1});let a=new P(Si(),this.compositeMaterial);a.frustumCulled=!1,this.compositeScene.add(a)}disable(){this.enabled=!1,this.bloomActive=!1,this.lastMs=0,this.samples.length=0,this.width=0,this.height=0}getStats(){let e=this.samples.length===0?0:this.samples.reduce((e,t)=>e+t,0)/this.samples.length;return{enabled:this.enabled,lastMs:this.lastMs,averageMs:e,width:this.width,height:this.height}}captureAndBlur(e,t,n,r,i,a){if(this.enabled=n.length>0,!this.enabled)return;let o=e.getContext(),s=U(o),{width:c,height:l}=vi(o.drawingBufferWidth,o.drawingBufferHeight);this.setSize(c,l);let u=performance.now(),d=e.getRenderTarget(),f=e.autoClear,p=new M,m=e.getClearAlpha();e.getClearColor(p);let h=[];try{e.autoClear=!1,e.setClearColor(0,0),e.setRenderTarget(this.maskTarget),e.clear(!0,!0,!0);for(let r of n){let n=r.mesh;h.push({mesh:n,parent:n.parent,material:n.material,visible:n.visible}),this.maskScene.add(n),n.material=r.material,n.visible=!0,n.updateMatrixWorld(!0),e.render(this.maskScene,t),this.maskScene.remove(n)}let o=yi(r.outlineWidth,r.outlineWidthFollowsZoom,a,r.outlineWidthZoom),s=this.blurMask(e,o,c,l),u=this.compositeMaterial.uniforms;if(u.tMask.value=this.maskTarget.texture,u.tBlur.value=s,u.uTexel.value.set(1/c,1/l),u.uIntensity.value=r.intensity,u.uTime.value=i,u.uPulseSpeed.value=r.pulseSpeed,u.uPulseAmplitude.value=r.pulseAmplitude,u.uPulseEnabled.value=+!!r.outlinePulse,u.uDashesEnabled.value=+!!r.outlineDashes,this.bloomActive=r.outlineBloom&&r.outlineBloomStrength>0,this.bloomActive){let t=this.strokeMaterial.uniforms;t.tMask.value=this.maskTarget.texture,t.tBlur.value=s,t.uTexel.value.set(1/c,1/l),t.uTime.value=i,t.uPulseSpeed.value=r.pulseSpeed,t.uDashesEnabled.value=+!!r.outlineDashes,e.setRenderTarget(this.strokeTarget),e.clear(),e.render(this.strokeScene,this.strokeCamera);let n=Math.max(1,Math.floor(c/4)),a=Math.max(1,Math.floor(l/4)),o=this.softMaterial.uniforms;o.tDiffuse.value=this.strokeTarget.texture,o.uTexel.value.set(1/c,1/l),e.setRenderTarget(this.bloomPing),e.clear(),e.render(this.softScene,this.softCamera);let u=Math.max(r.pulseSpeed,.45),d=.9+.1*Math.sin(i*u*.73+1.2),f=this.blurMaterial.uniforms;f.resolution.value.set(n,a);let p=[4,6,9,14*d],m=this.bloomPing;for(let t of p)f.radius.value=t,f.tDiffuse.value=m.texture,f.direction.value.set(1,0),e.setRenderTarget(this.bloomTarget),e.clear(),e.render(this.blurScene,this.blurCamera),f.tDiffuse.value=this.bloomTarget.texture,f.direction.value.set(0,1),e.setRenderTarget(m),e.clear(),e.render(this.blurScene,this.blurCamera);let h=this.bloomMaterial.uniforms;h.tBloom.value=m.texture,h.uTexel.value.set(1.5/n,1.5/a),h.uStrength.value=r.outlineBloomStrength,h.uTime.value=i,h.uPulseSpeed.value=r.pulseSpeed}}finally{for(let e of h)e.mesh.material=e.material,e.mesh.visible=e.visible,e.parent&&e.parent.add(e.mesh);e.setRenderTarget(d),e.autoClear=f,e.setClearColor(p,m),at(o,s)}this.lastMs=performance.now()-u,this.samples.push(this.lastMs),this.samples.length>30&&this.samples.shift()}composite(e){if(!this.enabled)return;let t=e.autoClear;e.autoClear=!1,Ci(e),this.bloomActive&&e.render(this.bloomScene,this.bloomCamera),e.render(this.compositeScene,this.compositeCamera),e.autoClear=t}dispose(){this.maskTarget.dispose(),this.blurTargetA.dispose(),this.blurTargetB.dispose(),this.wideBlurA.dispose(),this.wideBlurB.dispose(),this.strokeTarget.dispose(),this.bloomTarget.dispose(),this.bloomPing.dispose(),this.blurMaterial.dispose(),this.strokeMaterial.dispose(),this.compositeMaterial.dispose(),this.bloomMaterial.dispose(),this.softMaterial.dispose(),this.blurScene.children[0]?.geometry.dispose(),this.strokeScene.children[0]?.geometry.dispose(),this.compositeScene.children[0]?.geometry.dispose(),this.bloomScene.children[0]?.geometry.dispose(),this.softScene.children[0]?.geometry.dispose()}setSize(e,t){if(this.width===e&&this.height===t)return;this.width=e,this.height=t,this.maskTarget.setSize(e,t),this.blurTargetA.setSize(e,t),this.blurTargetB.setSize(e,t),this.strokeTarget.setSize(e,t);let n=Math.max(1,Math.floor(e/4)),r=Math.max(1,Math.floor(t/4));this.bloomTarget.setSize(n,r),this.bloomPing.setSize(n,r)}blurMask(e,t,n,r){let i=xi(t);if(i.downsample===1)return this.blurSeparable(e,this.maskTarget.texture,this.blurTargetA,this.blurTargetB,n,r,i.passRadius,i.passes);let a=Math.max(1,Math.floor(n/i.downsample)),o=Math.max(1,Math.floor(r/i.downsample));(a!==this.wideWidth||o!==this.wideHeight)&&(this.wideWidth=a,this.wideHeight=o,this.wideBlurA.setSize(a,o),this.wideBlurB.setSize(a,o));let s=this.softMaterial.uniforms;return s.tDiffuse.value=this.maskTarget.texture,s.uTexel.value.set(i.downsample/n,i.downsample/r),e.setRenderTarget(this.wideBlurB),e.clear(),e.render(this.softScene,this.softCamera),this.blurSeparable(e,this.wideBlurB.texture,this.wideBlurA,this.wideBlurB,a,o,i.passRadius,i.passes)}blurSeparable(e,t,n,r,i,a,o,s){let c=this.blurMaterial.uniforms;c.resolution.value.set(i,a),c.radius.value=o;let l=t;for(let t=0;t<s;t++)c.tDiffuse.value=l,c.direction.value.set(1,0),e.setRenderTarget(n),e.clear(),e.render(this.blurScene,this.blurCamera),c.tDiffuse.value=n.texture,c.direction.value.set(0,1),e.setRenderTarget(r),e.clear(),e.render(this.blurScene,this.blurCamera),l=r.texture;return r.texture}},ji=`
attribute float instanceRadiusMul;
attribute float instanceSeed;

uniform float uRadiusMeters;
uniform float uDistortion;
uniform float uAltitude;
uniform vec3 uColor;

varying vec2 vMeters;
varying vec2 vWorldXZ;
varying float vRadius;
varying vec3 vColor;
varying float vSeed;

void main() {
  float radius = max(uRadiusMeters * instanceRadiusMul, 1.0);
  float pad = 1.0 + uDistortion / radius;
  vec2 local = position.xz * radius * pad;

  vec4 center = vec4(0.0);
  #ifdef USE_INSTANCING
    center = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  #endif

  vec3 worldPos = center.xyz + vec3(local.x, 0.0, local.y);
  worldPos.y = uAltitude;

  vMeters = local;
  vWorldXZ = worldPos.xz;
  vRadius = radius;
  vColor = uColor;
  vSeed = instanceSeed;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
}
`,Mi=`
uniform float uDistortion;
uniform float uNoiseScale;
uniform float uOctaves;
uniform float uTime;
uniform float uAnimationSpeed;
uniform sampler2D uWaterMask;
uniform vec2 uMaskMin;
uniform vec2 uMaskSize;
uniform float uMaskReady;

varying vec2 vMeters;
varying vec2 vWorldXZ;
varying float vRadius;
varying vec3 vColor;
varying float vSeed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 p, float octaves) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 8; i++) {
    if (float(i) >= octaves) break;
    value += amplitude * valueNoise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  if (uMaskReady < 0.5) discard;

  vec2 maskUv = (vWorldXZ - uMaskMin) / uMaskSize;
  if (maskUv.x < 0.0 || maskUv.y < 0.0 || maskUv.x > 1.0 || maskUv.y > 1.0) {
    discard;
  }
  if (texture2D(uWaterMask, maskUv).r < 0.5) discard;

  float angle = vSeed * 6.2831853;
  vec2 dir = vec2(cos(angle), sin(angle * 1.37));
  float speedMul = 0.55 + fract(vSeed * 13.17) * 1.15;
  vec2 origin = vec2(vSeed * 41.7, fract(vSeed * 7.31) * 53.1);
  float t = uTime + vSeed * 47.0;
  vec2 flow = dir * (t * uAnimationSpeed * 12.0 * speedMul);

  float n1 = fbm(vMeters * uNoiseScale + flow + origin, uOctaves);
  float n2 = fbm(vMeters * uNoiseScale + flow.yx * -0.73 + origin + 19.17, uOctaves);
  vec2 warped = vMeters + (vec2(n1, n2) * 2.0 - 1.0) * uDistortion;
  float dist = length(warped) / max(vRadius, 1.0);
  if (dist > 1.0) discard;

  float radial = clamp(1.0 - dist, 0.0, 1.0);
  float alpha = radial * radial;
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(vColor, alpha);
}
`,Ni=`
attribute float instanceHeightT;

uniform float uMinHeight;
uniform float uMaxHeight;
uniform float uMinHeightPixels;
uniform float uWidthPixels;
uniform float uMetersPerPixel;
uniform vec3 uColor;

varying vec3 vColor;
varying float vAlong;

void main() {
  float t = clamp(instanceHeightT, 0.0, 1.0);
  float height = mix(uMinHeight, uMaxHeight, t);
  float minH = uMinHeightPixels * max(uMetersPerPixel, 0.000001);
  height = max(height, minH);
  float width = uWidthPixels * max(uMetersPerPixel, 0.000001);
  width = min(width, max(height * 0.06, 1.0));

  float y01 = position.y + 0.5;
  vec3 local = vec3(position.x * width, y01 * height, position.z * width);

  vec4 center = vec4(0.0);
  #ifdef USE_INSTANCING
    center = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  #endif

  vec3 worldPos = center.xyz + local;
  vColor = uColor;
  vAlong = y01;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
}
`,Pi=`
uniform float uZoom;
uniform float uFadeStartZoom;
uniform float uFadeEndZoom;

varying vec3 vColor;
varying float vAlong;

void main() {
  float fadeEnd = max(uFadeEndZoom, uFadeStartZoom + 0.05);
  float fade = 1.0 - smoothstep(uFadeStartZoom, fadeEnd, uZoom);
  if (fade < 0.004) discard;

  // Bright tip, dark base of the assigned plume color.
  float shade = mix(0.14, 1.08, pow(clamp(vAlong, 0.0, 1.0), 0.55));
  vec3 color = vColor * shade;
  float alpha = fade * mix(0.78, 1.0, vAlong);
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(color, alpha);
}
`,Fi=/water|ocean|sea|river|lake|bay|harbor|harbour|stream/i,Ii=1024,Li=new u;function Ri(e){return{sizeX:Math.max(1,e.maxX-e.minX),sizeZ:Math.max(1,e.maxZ-e.minZ)}}function zi(e){return Array.isArray(e)&&e.length>=2&&Number.isFinite(Number(e[0]))&&Number.isFinite(Number(e[1]))}function Bi(e,t){if(Array.isArray(e)&&e.length!==0){if(zi(e[0])){let n=[];for(let t of e)zi(t)&&n.push([Number(t[0]),Number(t[1])]);n.length>=3&&t.push(n)}else for(let n of e)Bi(n,t)}}function Vi(e,t){if(e){if(e.type===`Polygon`||e.type===`MultiPolygon`)Bi(e.coordinates,t);else if(e.type===`GeometryCollection`)for(let n of e.geometries)Vi(n,t)}}function Hi(e){let t=[];if(!e)return t;if(e.type===`FeatureCollection`){for(let n of e.features)Vi(n.geometry,t);return t}return e.type===`Feature`?(Vi(e.geometry,t),t):(Vi(e,t),t)}function Ui(e){let t=e.getStyle();if(!t?.layers)return[];let n=new Set,r=[];for(let e of t.layers){if(e.type!==`fill`&&e.type!==`fill-extrusion`)continue;let t=`source-layer`in e&&typeof e[`source-layer`]==`string`?e[`source-layer`]:void 0,i=`${e.id} ${t??``}`;if(!Fi.test(i)||!(`source`in e)||typeof e.source!=`string`)continue;let a=`${e.source}::${t??``}`;n.has(a)||(n.add(a),r.push({source:e.source,sourceLayer:t}))}return r}function Wi(e,t,n){let r=2**e,i=e=>e/r*360-180,a=e=>{let t=Math.PI*(1-2*e/r);return Math.atan(Math.sinh(t))*180/Math.PI};return[[i(t),a(n)],[i(t+1),a(n)],[i(t+1),a(n+1)],[i(t),a(n+1)]]}var Gi=[`landuse`,`landuse_overlay`,`structure`];function Ki(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let n of e){if(!Array.isArray(n))continue;let e=[];for(let t of n)zi(t)&&e.push([Number(t[0]),Number(t[1])]);e.length>=3&&t.push(e)}return t.length>0?t:null}function qi(e,t){if(e){if(e.type===`Polygon`){let n=Ki(e.coordinates);n&&t.push(n)}else if(e.type===`MultiPolygon`)for(let n of e.coordinates){let e=Ki(n);e&&t.push(e)}else if(e.type===`GeometryCollection`)for(let n of e.geometries)qi(n,t)}}function Ji(e,t,n){let r=e.tile;if(!r||!Number.isFinite(r.z))return;let i=`${r.z}/${r.x}/${r.y}`;n.has(i)||(n.add(i),t.push({z:r.z,x:r.x,y:r.y}))}function Yi(e){let t=[],n=[],r=new Set,i=new Set;for(let a of Ui(e)){i.add(a.source);let o=[];try{o=e.querySourceFeatures(a.source,{sourceLayer:a.sourceLayer})}catch{continue}for(let e of o)qi(e.geometry,t),Ji(e,n,r)}for(let t of i)for(let i of Gi){let a=[];try{a=e.querySourceFeatures(t,{sourceLayer:i})}catch{continue}for(let e of a)Ji(e,n,r)}return{rings:t.flat(),polygons:t,tiles:n}}function Xi(e,t){if(typeof OffscreenCanvas<`u`)return new OffscreenCanvas(e,t);let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}function Zi(){return typeof OffscreenCanvas<`u`||typeof document<`u`&&typeof document.createElement==`function`}function Qi(e,t,n){let r=!1,i=n.length;if(i<3)return!1;for(let a=0,o=i-1;a<i;o=a++){let i=n[a].x,s=n[a].z,c=n[o].x,l=n[o].z;s>t!=l>t&&e<(c-i)*(t-s)/(l-s+2**-52)+i&&(r=!r)}return r}function $i(e,t,n,r,i,a){let o=i.filter(e=>e.length>=3);if(!o.length)return!1;let{sizeX:s,sizeZ:c}=Ri(r),l=!1;for(let i=0;i<n;i++){let u=r.minZ+(i+.5)/n*c;for(let n=0;n<t;n++){let c=r.minX+(n+.5)/t*s,d=!1;for(let e of o)Qi(c,u,e)&&(d=!d);if(!d)continue;let f=(i*t+n)*4;e[f]=a[0],e[f+1]=a[1],e[f+2]=a[2],e[f+3]=255,l=!0}}return l}function ea(e,t,n,r,i=[]){let a=new Uint8ClampedArray(n*r*4);$i(a,n,r,t,i,[0,255,0]);let o=!1;for(let i of e)$i(a,n,r,t,i,[255,255,255])&&(o=!0);return{canvas:null,imageData:{data:a,width:n,height:r},bounds:t,hasWater:o,width:n,height:r}}function ta(e,t,n=Ii,r=[]){let i=Math.max(1,Math.round(n)),a=i;if(!Zi())return ea(e,t,i,a,r);try{let n=Xi(i,a),o=n.getContext(`2d`);if(!o)return ea(e,t,i,a);o.clearRect(0,0,i,a),o.fillStyle=`#000000`,o.fillRect(0,0,i,a);let{sizeX:s,sizeZ:c}=Ri(t),l=e=>{for(let n=0;n<e.length;n++){let r=e[n],l=(r.x-t.minX)/s*i,u=(r.z-t.minZ)/c*a;n===0?o.moveTo(l,u):o.lineTo(l,u)}o.closePath()};o.fillStyle=`#00ff00`;for(let e of r)e.length<3||(o.beginPath(),l(e),o.fill());o.fillStyle=`#ffffff`;let u=!1;for(let t of e){let e=t.filter(e=>e.length>=3);if(e.length){o.beginPath();for(let t of e)l(t);o.fill(`evenodd`),u=!0}}let d=o.getImageData(0,0,i,a),f=!1;if(u){let e=d.data;for(let t=0;t<e.length;t+=16)if((e[t]??0)>8){f=!0;break}}return{canvas:n,imageData:{data:d.data,width:i,height:a},bounds:t,hasWater:f,width:i,height:a}}catch{return ea(e,t,i,a,r)}}function na(e,t,n=Ii,r=[]){return ta([e],t,n,r)}function ra(e,t,n,r=Ii,i=[]){let a=e=>e.map(([e,n])=>(pn(t,e,n,0,Li),{x:Li.x,z:Li.z}));return ta(e.map(e=>e.map(a)),n,r,i.map(a))}function ia(e){let t=e.canvas?new ae(e.canvas):new v(e.imageData.data,e.width,e.height,N);return t.colorSpace=``,t.magFilter=R,t.minFilter=R,t.wrapS=L,t.wrapT=L,t.flipY=!1,t.needsUpdate=!0,{texture:t,bounds:e.bounds,hasWater:e.hasWater}}function aa(){return ia(na([],{minX:0,maxX:1,minZ:0,maxZ:1},1))}var oa=.3,sa=18,ca=new h,la=new u;function ua(e){let t=1/0,n=-1/0;for(let r of e)typeof r.value==`number`&&Number.isFinite(r.value)&&(t=Math.min(t,r.value),n=Math.max(n,r.value));return!Number.isFinite(t)||!Number.isFinite(n)||t===n?{min:0,max:1}:{min:t,max:n}}function da(e){let t=new Float32Array(e.length),n=ua(e),r=n.max-n.min||1;for(let i=0;i<e.length;i++){let a=e[i].value;t[i]=typeof a==`number`&&Number.isFinite(a)?(a-n.min)/r:.35}return t}function fa(e,t,n){let r=Math.sin(e*12.9898+t*78.233+n.length*.137)*43758.5453123;return r-Math.floor(r)}function pa(){let e=new de(2,2,1,1);return e.rotateX(-Math.PI/2),e}function ma(){return new f(.5,.5,1,8,1,!1)}function ha(e){let t=aa(),n={uRadiusMeters:{value:e.radiusMeters},uDistortion:{value:e.distortion},uNoiseScale:{value:e.noiseScale},uOctaves:{value:e.octaves},uTime:{value:0},uAnimationSpeed:{value:e.animationSpeed},uAltitude:{value:oa},uColor:{value:new M(e.color)},uWaterMask:{value:t.texture},uMaskMin:{value:new O(0,0)},uMaskSize:{value:new O(1,1)},uMaskReady:{value:0}},r=new b({uniforms:n,vertexShader:ji,fragmentShader:Mi,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:1,toneMapped:!1});return r.defines={...r.defines??{},USE_INSTANCING:``},r.userData.waterMaskTexture=t.texture,r}function ga(e,t){let n=e.uniforms;n.uRadiusMeters.value=t.radiusMeters,n.uDistortion.value=t.distortion,n.uNoiseScale.value=t.noiseScale,n.uOctaves.value=t.octaves,n.uAnimationSpeed.value=t.animationSpeed,n.uColor.value.set(t.color)}function _a(e){let t={uMinHeight:{value:e.stemMinHeightMeters},uMaxHeight:{value:e.stemMaxHeightMeters},uMinHeightPixels:{value:sa},uWidthPixels:{value:e.stemWidthPixels},uMetersPerPixel:{value:1},uZoom:{value:0},uFadeStartZoom:{value:e.stemFadeStartZoom},uFadeEndZoom:{value:e.stemFadeEndZoom},uColor:{value:new M(e.color)}},n=new b({uniforms:t,vertexShader:Ni,fragmentShader:Pi,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:1,toneMapped:!1});return n.defines={...n.defines??{},USE_INSTANCING:``},n}function va(e,t){let n=e.uniforms,r=Math.min(t.stemMinHeightMeters,t.stemMaxHeightMeters),i=Math.max(t.stemMinHeightMeters,t.stemMaxHeightMeters);n.uMinHeight.value=r,n.uMaxHeight.value=i,n.uWidthPixels.value=t.stemWidthPixels,n.uFadeStartZoom.value=Math.min(t.stemFadeStartZoom,t.stemFadeEndZoom),n.uFadeEndZoom.value=Math.max(t.stemFadeStartZoom,t.stemFadeEndZoom),n.uColor.value.set(t.color)}function ya(e,t,n){let r=e.uniforms;r.uZoom.value=t,r.uMetersPerPixel.value=Math.max(n,1e-6)}function ba(e,t){let n=e.uniforms,r=e.userData.waterMaskTexture;r&&r!==t.texture&&r.dispose(),n.uWaterMask.value=t.texture,n.uMaskMin.value.set(t.bounds.minX,t.bounds.minZ),n.uMaskSize.value.set(Math.max(1,t.bounds.maxX-t.bounds.minX),Math.max(1,t.bounds.maxZ-t.bounds.minZ)),n.uMaskReady.value=+!!t.hasWater,e.userData.waterMaskTexture=t.texture}function xa(e,t){let n=e.uniforms;n.uTime.value=t}function Sa(e){return e.uniforms.uAnimationSpeed.value>1e-6}function Ca(e){e&&(e.userData.waterMaskTexture?.dispose(),e.dispose())}function wa(e){e&&(e.geometry.dispose(),e.parent?.remove(e))}function Ta(e){e&&(e.geometry.dispose(),e.parent?.remove(e))}function Ea(e,t,n){if(!t.length)return null;let r=1/0,i=-1/0,a=1/0,o=-1/0;for(let n of t)pn(e,n.lng,n.lat,0,la),r=Math.min(r,la.x),i=Math.max(i,la.x),a=Math.min(a,la.z),o=Math.max(o,la.z);if(!Number.isFinite(r))return null;let s=Math.max(n*2,50);return{minX:r-s,maxX:i+s,minZ:a-s,maxZ:o+s}}function Da(e){let{points:t,origin:n,settings:r}=e;if(!t.length)return null;let i=da(t),a=pa(),o=new Float32Array(t.length),s=new Float32Array(t.length);for(let e=0;e<t.length;e++){let n=t[e];o[e]=r.radiusFromValue?.35+i[e]*.65:1,s[e]=fa(n.lng,n.lat,n.id)}a.setAttribute(`instanceRadiusMul`,new j(o,1)),a.setAttribute(`instanceSeed`,new j(s,1));let c=new j(new Float32Array(t.length),1);c.setUsage(we),a.setAttribute(`flagCovered`,c);let l=new j(new Float32Array(t.length*3),3);l.setUsage(we),a.setAttribute(`flagColor`,l);let u=e.material;ga(u,r);let d=new ye(a,u,t.length);d.frustumCulled=e.frustumCulled,d.renderOrder=2;for(let e=0;e<t.length;e++){let r=t[e];pn(n,r.lng,r.lat,0,la),ca.position.set(la.x,oa,la.z),ca.scale.set(1,1,1),ca.rotation.set(0,0,0),ca.updateMatrix(),d.setMatrixAt(e,ca.matrix)}return d.instanceMatrix.needsUpdate=!0,d}function Oa(e,t){let n=ma();n.setAttribute(`instanceHeightT`,new j(t,1));let r=new ye(n,e,t.length);return r.frustumCulled=!1,r.renderOrder=3,r}function ka(e){let{points:t,origin:n,settings:r}=e;if(!t.length)return null;va(e.stemMaterial,r);let i=Oa(e.stemMaterial,da(t));for(let e=0;e<t.length;e++){let r=t[e];pn(n,r.lng,r.lat,0,la),ca.position.set(la.x,oa,la.z),ca.scale.set(1,1,1),ca.rotation.set(0,0,0),ca.updateMatrix(),i.setMatrixAt(e,ca.matrix)}return i.instanceMatrix.needsUpdate=!0,i}var Aa=[.3,1.6],ja=`
uniform vec2 uFieldOrigin;
uniform vec2 uFieldSize;

varying vec2 vUv;
varying vec3 vWorld;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vUv = (world.xz - uFieldOrigin) / max(uFieldSize, vec2(1.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,Ma=`
uniform sampler2D uDensity;
uniform float uTime;
uniform float uAdvect;
uniform float uThreshold;
uniform float uSurface;
uniform float uThicknessNm;
uniform float uResidual;
uniform float uBrightness;
uniform float uSaturation;
uniform float uRimSheen;
uniform float uRimThickness;
uniform float uAnimateSheen;
uniform float uSheenSpeed;
uniform float uSheenMaskScale;
uniform float uSheenMaskStrength;
uniform float uTrailMaskScale;
uniform sampler2D uSheenRamp;
uniform float uSheenRampOn;
uniform float uRealistic;
uniform float uStreakScale;
uniform float uColorFade;
uniform vec2 uThicknessLogRange;
uniform vec3 uFillColor;
uniform float uTrailNoise;
uniform float uTrailOpacity;
uniform vec3 uCameraPos;
uniform sampler2D uWaterMask;
uniform vec2 uMaskMin;
uniform vec2 uMaskSize;
uniform float uMaskReady;
uniform vec2 uFieldSize;
uniform vec2 uTexel;

varying vec2 vUv;
varying vec3 vWorld;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

float filmPath(float thicknessNm, float cosTheta, float wobble) {
  float nFilm = 1.48;
  float sinAir2 = max(0.0, 1.0 - cosTheta * cosTheta);
  float cosInFilm = sqrt(max(0.0, 1.0 - sinAir2 / (nFilm * nFilm)));
  float spin = uAnimateSheen * uSheenSpeed * uTime * 220.0;
  return 2.0 * nFilm * max(thicknessNm, 80.0) * cosInFilm + wobble + spin;
}

vec3 thinFilm(float thicknessNm, float cosTheta, float wobble) {
  float path = filmPath(thicknessNm, cosTheta, wobble);
  if (uSheenRampOn > 0.5) {
    float t = fract(path / 1400.0);
    return srgbToLinear(texture2D(uSheenRamp, vec2(t, 0.5)).rgb);
  }
  vec3 lambda = vec3(640.0, 530.0, 460.0);
  return (sin(6.2831853 * path / lambda) * 0.5 + 0.5) * vec3(1.05, 0.95, 0.85);
}

vec4 texField(vec2 uv) {
  return texture2D(uDensity, uv);
}

vec4 sampleField(vec2 uv) {
  vec2 g = uv / uTexel - 0.5;
  vec2 base = (floor(g) + 0.5) * uTexel;
  vec2 f = fract(g);
  f = f * f * (3.0 - 2.0 * f);
  vec4 a = texField(base);
  vec4 b = texField(base + vec2(uTexel.x, 0.0));
  vec4 c = texField(base + vec2(0.0, uTexel.y));
  vec4 d = texField(base + uTexel);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Meters, not field UVs, so a close zoom still sees a crisp ripple
// instead of one soft wave stretched across the whole slick.
float liquidNoise(vec2 world) {
  vec2 p = world * 0.009;
  float n = noise(p);
  n += noise(p * 2.8 + 5.2) * 0.5;
  n += noise(p * 6.5 - 3.1) * 0.25;
  return n / 1.75;
}

// Warped coordinates, carried downstream with the spill and stretched along it.
vec2 filmWarp(vec2 world, vec2 dir, float scale) {
  float motion = uTime * uAnimateSheen * max(uSheenSpeed, 0.0) * uAdvect;
  vec2 heading = dot(dir, dir) > 0.04 ? normalize(dir) : vec2(0.0);
  vec2 p;
  if (dot(heading, heading) > 0.5) {
    vec2 side = vec2(-heading.y, heading.x);
    vec2 carried = world - heading * motion * 16.0;
    p = vec2(dot(carried, heading) * 0.0045, dot(world, side) * 0.014) * scale;
  } else {
    p = world * 0.008 * scale;
  }
  vec2 q = vec2(noise(p), noise(p + vec2(5.2, 1.3))) - 0.5;
  vec2 r = vec2(
    noise(p + q * 1.8 + vec2(1.7, 8.3)),
    noise(p + q * 1.8 + vec2(8.3, 1.7))
  ) - 0.5;
  return p + r * 2.4;
}

// Grayscale opacity mask on the warped coordinates.
// scale 1 is the sheen. A higher scale combs the trail into finer filaments.
// The legacy color gradient never reads this value.
float filmOpacity(vec2 world, vec2 dir, float scale) {
  vec2 warped = filmWarp(world, dir, scale);
  float n = noise(warped);
  n += noise(warped * 2.6 + 3.1) * 0.45;
  return n / 1.45;
}

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

// Reflection off an oil film (n 1.48) on water. Air to oil flips the phase,
// oil to water does not, so the thinnest film starts dark. Coherence decays
// with thickness, which washes thick oil out to a metallic gray.
// Each channel averages three wavelengths across its band. One wavelength per
// channel gives neon RGB stripes; the spread gives the softer magenta, gold
// and teal of a real film, and higher orders blur out on their own.
vec3 filmInterference(float thicknessNm, float cosTheta) {
  float nFilm = 1.48;
  float cosInFilm = sqrt(max(0.0, 1.0 - (1.0 - cosTheta * cosTheta) / (nFilm * nFilm)));
  float k = 6.2831853 * 2.0 * nFilm * thicknessNm * cosInFilm;
  vec3 r = cos(k / vec3(600.0, 640.0, 690.0) + 3.14159265);
  vec3 g = cos(k / vec3(500.0, 535.0, 570.0) + 3.14159265);
  vec3 b = cos(k / vec3(420.0, 450.0, 480.0) + 3.14159265);
  vec3 wave = vec3(dot(r, vec3(1.0)), dot(g, vec3(1.0)), dot(b, vec3(1.0))) / 3.0;
  float coherence = exp(-thicknessNm / mix(2600.0, 450.0, uColorFade));
  return 0.5 + 0.5 * coherence * wave;
}

float slickHeight(vec2 world) {
  return liquidNoise(world * 3.0 + vec2(uTime * 9.0, -uTime * 6.0));
}

vec4 shadeRealistic(
  float blob,
  float softBlob,
  float trail,
  vec2 world,
  vec2 spillDir,
  vec3 viewDir,
  float cosTheta,
  float drift
) {
  // Thickness is the density, broken up by wind streaks carried with the
  // spill and a slower swirl, so colors change over meters, not kilometers.
  // Streaks run a few hundred meters; finer ones read as static at map zoom.
  float streak = noise(filmWarp(world, spillDir, max(uStreakScale, 0.05) * 0.25));
  float swirl = liquidNoise(world * 0.45 + vec2(drift * 0.3, -drift * 0.2));
  // A soft wake blend; a hard step left stepped shards where the brush
  // stamps of the residue cross the body.
  float trailEdge = smoothstep(uThreshold * 0.12, uThreshold * 0.45, trail);
  float wake = trailEdge * (1.0 - smoothstep(uThreshold * 0.3, uThreshold, softBlob));
  float body = smoothstep(uThreshold * 0.45, 1.3, softBlob);
  body = mix(body, 0.1, wake);
  // Thick crude is a small share of a real slick; most of the area is sheen.
  float coreStart = mix(0.45, 1.05, clamp(uRimThickness, 0.0, 1.0));
  float nearCore = smoothstep(coreStart - 0.15, coreStart, body);
  // One color cycle is under 200 nm of film. The noise swing stays within a
  // couple of cycles so the bands read as broad swatches, not contour lines,
  // and the lumpy particle field only biases the thickness.
  float shimmer = 1.0 + 0.05 * uAnimateSheen * sin(uTime * uSheenSpeed * 0.8 + swirl * 6.2831853);
  float thicknessNm = mix(110.0, 650.0, body) + nearCore * 1100.0;
  thicknessNm += (streak - 0.5) * 440.0 + (swirl - 0.5) * 260.0;
  thicknessNm = max(thicknessNm, 30.0) * shimmer;

  vec3 irid = filmInterference(thicknessNm, cosTheta);
  // Under about 150 nm the film is a gray silver sheen, not a rainbow.
  float silver = smoothstep(70.0, 240.0, thicknessNm);
  vec3 film = mix(vec3(dot(irid, LUMA)), irid, silver * uSaturation);
  film = max(film, 0.0) * mix(1.0, 0.6, smoothstep(1400.0, 3200.0, thicknessNm));

  // Glint off the ripple, from a fixed low sun. Oil damps capillary waves,
  // so the slick is smoother and the glint is tighter on the crude.
  float e = 5.0;
  float h0 = slickHeight(world);
  float hx = slickHeight(world + vec2(e, 0.0));
  float hz = slickHeight(world + vec2(0.0, e));
  vec3 normal = normalize(vec3((h0 - hx) * 5.0, 1.0, (h0 - hz) * 5.0));
  vec3 halfDir = normalize(normalize(vec3(-0.35, 0.8, 0.45)) + viewDir);
  float facing = max(dot(normal, halfDir), 0.0);

  // Scale back by the brightest channel instead of clamping each one, so a
  // high brightness keeps the hue rather than bleaching to white.
  vec3 sheen = film * (0.55 + 0.45 * uBrightness);
  sheen /= max(1.0, max(sheen.r, max(sheen.g, sheen.b)));
  sheen += pow(facing, 40.0) * 0.18;

  // Crude core. Its edge is patchy, broken into brown swatches by the streaks.
  float crudeWeight = clamp(uThicknessNm / 4500.0, 0.0, 1.0);
  float coreField = body + (streak - 0.5) * 0.45 + (swirl - 0.5) * 0.15;
  float coreAmt = smoothstep(coreStart, coreStart + 0.1, coreField) * crudeWeight * (1.0 - wake);
  vec3 crude = vec3(0.07, 0.04, 0.018);
  vec3 core = mix(crude, uFillColor, uRimSheen);
  // Thick oil still mirrors a dull metallic tint, so a black fill is not a hole.
  core = mix(core, sheen * (0.6 + 0.8 * streak), 0.07);
  core += pow(facing, 120.0) * 0.35 + pow(facing, 12.0) * 0.03;
  vec3 color = mix(sheen, core, coreAmt);

  if (uSheenRampOn > 0.5) {
    // Data-mapped palette. The data has one thickness per hour; local
    // density spreads it from thin sheen to the thickest pile, on a log
    // domain fixed for the run. The film's banding and the streaks only
    // shade the palette color, so it still reads as liquid.
    float spread = mix(${Aa[0].toFixed(3)}, ${Aa[1].toFixed(3)}, body);
    float localMm = max(uThicknessNm * 1e-6 * spread, 1e-4);
    float span = max(uThicknessLogRange.y - uThicknessLogRange.x, 0.01);
    float t = (log(localMm) - uThicknessLogRange.x) / span;
    t = clamp(t + (streak - 0.5) * 0.06, 0.0, 1.0);
    vec3 ramp = texture2D(uSheenRamp, vec2(t, 0.5)).rgb;
    vec3 tinted = ramp * (0.75 + 0.55 * dot(irid, LUMA));
    tinted = mix(tinted, ramp * 0.62, coreAmt);
    color = tinted + pow(facing, 40.0) * 0.14 * (1.0 - coreAmt)
      + pow(facing, 120.0) * 0.3 * coreAmt;
  }

  // Sheen is a faint reflection: the thinnest silver is barely there, the
  // rainbow is stronger, and grazing views reflect more.
  float presence = max(uResidual, mix(0.55, 1.0, smoothstep(0.0, 0.22, uSurface)));
  float sheenAlpha = mix(0.35, 0.95, smoothstep(60.0, 600.0, thicknessNm)) * presence;
  sheenAlpha *= mix(0.85, 1.3, pow(1.0 - cosTheta, 3.0)) * mix(1.0, uBrightness, 0.3);
  float filmNoise = filmOpacity(world, spillDir, max(uSheenMaskScale, 0.05));
  float sheenCover = mix(0.5, 1.0, smoothstep(0.18, 0.82, filmNoise));
  sheenAlpha *= mix(1.0, sheenCover, clamp(uSheenMaskStrength, 0.0, 1.0));

  // A soft, streak-ragged edge instead of a cut contour.
  float edgeField = blob * (0.7 + 0.6 * streak);
  float edge = smoothstep(uThreshold * 0.3, uThreshold * 0.9, edgeField);
  float blobAlpha = edge * mix(sheenAlpha, 0.9, coreAmt);

  float trailNoise = filmOpacity(world, spillDir, max(uTrailMaskScale, 0.05));
  float trailCover = mix(0.04, 1.0, smoothstep(0.22, 0.78, trailNoise));
  float trailAlpha = trailEdge * (1.0 - edge) * uTrailOpacity * sheenAlpha
    * mix(1.0, trailCover, clamp(uTrailNoise, 0.0, 1.0));

  return vec4(color, clamp(max(blobAlpha, trailAlpha), 0.0, 1.0));
}

void main() {
  if (vUv.x < 0.0 || vUv.y < 0.0 || vUv.x > 1.0 || vUv.y > 1.0) discard;

  if (uMaskReady > 0.5) {
    vec2 maskUv = (vWorld.xz - uMaskMin) / uMaskSize;
    if (maskUv.x >= 0.0 && maskUv.y >= 0.0 && maskUv.x <= 1.0 && maskUv.y <= 1.0) {
      vec3 cover = texture2D(uWaterMask, maskUv).rgb;
      // Green is land inside a loaded map tile. Black is a tile that has not
      // loaded, and clipping there would stop the slick on a tile edge.
      if (cover.g > 0.5 && cover.r < 0.5) discard;
    }
  }

  vec4 field = sampleField(vUv);
  // Red is this frame's particles, sampled where they are. The wake's
  // outline is pushed by a liquid ripple of a few tens of meters, which
  // does not slide the body off the disc.
  float blob = field.x;
  float drift = uTime * 28.0 * uAdvect;
  vec2 world = vWorld.xz;
  float n1 = liquidNoise(world + vec2(drift, -drift * 0.6));
  float n2 = liquidNoise(world + vec2(23.0, -11.0) + vec2(-drift * 0.55, drift * 0.8));
  vec2 meters = vec2(n1, n2) - 0.5;
  meters *= 140.0 * uAdvect;
  vec2 trailUv = clamp(vUv + meters / max(uFieldSize, vec2(1.0)), 0.0, 1.0);
  float trail = sampleField(trailUv).w;
  // A wide density fade turns the sheen into a black skirt on the dark map.
  // The contour is the density itself; the screen blur covers the pixel step.
  float blobMask = step(uThreshold * 0.45, blob);
  float trailMask = step(uThreshold * 0.22, trail);

  if (uRealistic > 0.5) {
    if (blob < uThreshold * 0.15 && trail < uThreshold * 0.1) discard;
    vec3 eye = normalize(uCameraPos - vWorld);
    vec2 spread = uTexel * 1.5;
    float softBlob = 0.2 * blob + 0.2 * (
      sampleField(vUv + vec2(spread.x, 0.0)).x +
      sampleField(vUv - vec2(spread.x, 0.0)).x +
      sampleField(vUv + vec2(0.0, spread.y)).x +
      sampleField(vUv - vec2(0.0, spread.y)).x
    );
    vec4 slick = shadeRealistic(
      blob, softBlob, trail, world, field.yz, eye,
      clamp(abs(eye.y), 0.08, 1.0), drift
    );
    if (slick.a < 0.004) discard;
    gl_FragColor = slick;
    return;
  }

  if (blobMask < 0.004 && trailMask < 0.004) discard;
  float density = blob;
  float inward = smoothstep(0.25, 1.6, log(1.0 + max(density, 0.0) * 0.45));
  float film = smoothstep(0.0, 0.22, uSurface);
  float stamp = smoothstep(uThreshold, 1.05, density);
  float wake = trailMask * (1.0 - blobMask);

  vec3 viewDir = normalize(uCameraPos - vWorld);
  float cosTheta = clamp(abs(viewDir.y), 0.08, 1.0);
  // Color follows thickness only, so the bands stay a smooth gradient.
  float thickness = mix(340.0, 820.0, cosTheta) + inward * 420.0;
  vec3 irid = thinFilm(thickness, cosTheta, 0.0);
  vec3 crude = vec3(0.045, 0.026, 0.012);
  // The stamp peaks near 1, so thickness darkens the core of the current
  // particles. The log curve never reached 1 under the paint cap, which left
  // the whole slick as sheen.
  float crudeWeight = clamp(uThicknessNm / 4500.0, 0.0, 1.0) * smoothstep(0.55, 1.2, blob);
  float reach = mix(0.32, 1.65, clamp(uRimThickness, 0.0, 1.0));
  float rim = (1.0 - smoothstep(0.16, reach, density)) * uRimSheen;

  float luma = dot(irid, vec3(0.2126, 0.7152, 0.0722));
  vec3 sheen = mix(vec3(luma), irid, uSaturation) * uBrightness;
  // The dark fill stays in the core. Mixing it into the rim painted a black
  // stroke over the sheen where the edge fades out.
  vec3 core = mix(crude * min(uBrightness, 1.35), uFillColor, uRimSheen);
  // Cut to the fill inside the rim. Blending toward black across the rim
  // was the drop shadow on the noise.
  float coreAmt = crudeWeight * step(0.98, 1.0 - rim);
  vec3 color = mix(sheen, core, clamp(coreAmt, 0.0, 1.0));

  float presence = max(uResidual, stamp * mix(0.5, 0.92, film));
  float bodyAlpha = blobMask * presence * mix(0.65, 0.95, inward);
  float rimAlpha = blobMask * smoothstep(0.2, 0.65, rim);
  float blobAlpha = max(bodyAlpha, rimAlpha);
  vec2 spillDir = field.yz;
  float trailNoise = filmOpacity(world, spillDir, max(uTrailMaskScale, 0.05));
  float trailCover = mix(0.04, 1.0, smoothstep(0.22, 0.78, trailNoise));
  float trailAlpha = wake * uTrailOpacity * mix(1.0, trailCover, clamp(uTrailNoise, 0.0, 1.0));
  float alpha = max(blobAlpha, trailAlpha);
  alpha = clamp(alpha * mix(1.0, uBrightness, 0.65), 0.0, 1.0);
  // Sheen opacity only. The trail has its own finer mask above.
  float filmNoise = filmOpacity(world, spillDir, max(uSheenMaskScale, 0.05));
  float sheenMask = clamp(rim * (1.0 - wake) * (1.0 - coreAmt), 0.0, 1.0);
  float sheenCover = mix(0.12, 1.0, smoothstep(0.18, 0.82, filmNoise));
  alpha *= mix(1.0, sheenCover, sheenMask * clamp(uSheenMaskStrength, 0.0, 1.0));
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(color, alpha);
}
`,Na=`
attribute float pathSide;
attribute float pathAlong;
attribute vec2 pathNext;

uniform float uWidth;
uniform float uMetersPerPixel;
uniform float uMinPixels;

varying float vAlong;

void main() {
  vec2 here = position.xz;
  vec2 ahead = pathNext;
  vec2 dir = ahead - here;
  float len = length(dir);
  dir = len > 0.001 ? dir / len : vec2(1.0, 0.0);
  vec2 normal = vec2(-dir.y, dir.x);
  float width = max(uWidth, uMetersPerPixel * uMinPixels);
  vec2 offset = normal * pathSide * width;
  vec3 world = position + vec3(offset.x, 0.0, offset.y);
  vAlong = pathAlong;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}
`,Pa=`
uniform float uTime;
uniform float uOpacity;

varying float vAlong;

void main() {
  float travel = fract(vAlong * 4.0 - uTime * 0.35);
  float pulse = smoothstep(0.0, 0.08, travel) * (1.0 - smoothstep(0.18, 0.55, travel));
  vec3 quiet = vec3(0.55, 0.78, 0.72);
  vec3 hot = vec3(0.95, 0.98, 0.9);
  vec3 color = mix(quiet, hot, pulse);
  float alpha = uOpacity * (0.28 + 0.72 * pulse);
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(color, alpha);
}
`,Fa=`
attribute float nodeAlong;

uniform float uWidth;
uniform float uMetersPerPixel;
uniform float uMinPixels;

varying vec2 vUv;
varying float vAlong;

void main() {
  float radius = max(uWidth, uMetersPerPixel * uMinPixels) * 1.35;
  vec4 center = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec3 world = center.xyz + vec3(position.x, 0.0, position.y) * radius;
  vUv = uv;
  vAlong = nodeAlong;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`,Ia=`
uniform float uTime;
uniform float uOpacity;

varying vec2 vUv;
varying float vAlong;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float disc = pow(1.0 - r, 1.4);
  float travel = fract(vAlong * 4.0 - uTime * 0.35);
  float pulse = smoothstep(0.0, 0.12, travel) * (1.0 - smoothstep(0.2, 0.5, travel));
  vec3 color = mix(vec3(0.62, 0.86, 0.78), vec3(1.0), pulse);
  float alpha = uOpacity * disc * (0.45 + 0.55 * pulse);
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(color, alpha);
}
`,La=0x4c50534f,Ra=1,za=1.2,$=384,Ba=18,Va=.55,Ha=2.2,Ua=1.8,Wa=.22,Ga=1,Ka=5,qa=.2,Ja=`#ff2b2b`,Ya=`/data/oil-spill/spill_tracks.bin`,Xa=`/data/oil-spill/spill_surface.json`;function Za(e,t){if(!Array.isArray(e)||e.length===0)throw Error(`Oil spill surface is missing ${t}`);let n=new Float32Array(e.length);for(let r=0;r<e.length;r++){let i=Number(e[r]);if(!Number.isFinite(i))throw Error(`Oil spill surface ${t}[${r}] is not a number`);n[r]=i}return n}function Qa(e){let t=e??{},n=Za(t.fSurface,`fSurface`),r=Za(t.thicknessMm,`thicknessMm`);if(n.length!==r.length)throw Error(`Oil spill surface series lengths do not match`);return{fSurface:n,thicknessMm:r}}function $a(e,t){if(e.byteLength<16)throw Error(`Oil spill track file is too small`);let n=new DataView(e),r=n.getUint32(0,!0),i=n.getUint32(4,!0),a=n.getUint32(8,!0),o=n.getUint32(12,!0);if(r!==La)throw Error(`Oil spill track file has an unexpected header`);if(i!==Ra)throw Error(`Unsupported oil spill track version ${i}`);if(a<1||o<1)throw Error(`Oil spill track file has no samples`);let s=a*o*2;if(e.byteLength<16+s*4)throw Error(`Oil spill track file is truncated`);if(t.fSurface.length!==o)throw Error(`Oil spill surface series does not match the track frames`);return{particleCount:a,frameCount:o,positions:new Float32Array(e,16,s),surface:t}}async function eo(e=Ya,t=Xa){let[n,r]=await Promise.all([fetch(Cr(e)),fetch(Cr(t))]);if(!n.ok)throw Error(`Failed to load oil spill tracks (${n.status})`);if(!r.ok)throw Error(`Failed to load oil spill surface (${r.status})`);let[i,a]=await Promise.all([n.arrayBuffer(),r.json()]);return $a(i,Qa(a))}function to(e,t){let n=Math.min(85.05112878,Math.max(-85.05112878,t))*Math.PI/180,r=Math.sin(n);return{x:(e+180)/360,y:.5-Math.log((1+r)/(1-r))/(4*Math.PI)}}function no(e,t,n){let r=to(t,n),i=e.meterScale||1e-12;return{x:(r.x-e.mercator.x)/i,z:(r.y-e.mercator.y)/i}}function ro(e){let t=1/0,n=-1/0,r=1/0,i=-1/0,{positions:a}=e;for(let e=0;e<a.length;e+=2){let o=a[e],s=a[e+1];t=Math.min(t,o),n=Math.max(n,o),r=Math.min(r,s),i=Math.max(i,s)}return[{id:`sw`,lng:t,lat:r,properties:{}},{id:`se`,lng:n,lat:r,properties:{}},{id:`ne`,lng:n,lat:i,properties:{}},{id:`nw`,lng:t,lat:i,properties:{}}]}function io(e,t){let n=new v(e,t,t,N,a);return n.colorSpace=``,n.magFilter=E,n.minFilter=E,n.wrapS=L,n.wrapT=L,n.generateMipmaps=!1,n.needsUpdate=!0,n}function ao(e,t){let{particleCount:n,frameCount:r,positions:i}=e,a=new Float32Array(n*r*2);for(let e=0;e<n*r;e++){let n=no(t,i[e*2],i[e*2+1]);a[e*2]=n.x,a[e*2+1]=n.z}return a}function oo(e,t,n,r,i,a){let o=Math.min(n-1,Math.max(0,r)),s=Math.floor(o),c=Math.min(s+1,n-1),l=o-s;for(let r=0;r<t;r++){let t=(r*n+s)*2,o=(r*n+c)*2;i[r]=e[t]+(e[o]-e[t])*l,a[r]=e[t+1]+(e[o+1]-e[t+1])*l}}var so=256;function co(){let e=new Float32Array(so*4);e.fill(1);let t=new v(e,so,1,N,a);return t.magFilter=R,t.minFilter=R,t.wrapS=L,t.wrapT=L,t.colorSpace=``,t.needsUpdate=!0,t}function lo(e,t){let n=t.map(e=>new M().setStyle(e,l)),r=new M,i=n.length-1;for(let t=0;t<so;t++){let a=t/255*i,o=Math.min(i-1,Math.floor(a));r.copy(n[o]).lerp(n[o+1],a-o);let s=t*4;e[s]=r.r,e[s+1]=r.g,e[s+2]=r.b,e[s+3]=1}}function uo(e,t){let n=Oe(t)?.stops??[];if(n.length<2){e.uSheenRampOn.value=0;return}let r=e.uSheenRamp.value;lo(r.image.data,n),r.needsUpdate=!0,e.uSheenRampOn.value=1}function fo(e){let t=aa(),n={uDensity:{value:io(new Float32Array($*$*4),$)},uTime:{value:0},uAdvect:{value:Ga},uThreshold:{value:Wa},uSurface:{value:1},uThicknessNm:{value:400},uResidual:{value:e.residualSheen},uBrightness:{value:e.brightness},uSaturation:{value:e.saturation},uRimSheen:{value:+!!e.rimSheen},uRimThickness:{value:e.rimThickness},uAnimateSheen:{value:+!!e.animateSheen},uSheenSpeed:{value:e.sheenSpeed},uSheenMaskScale:{value:e.sheenMaskScale},uSheenMaskStrength:{value:e.sheenMaskStrength},uTrailMaskScale:{value:e.trailMaskScale},uSheenRamp:{value:co()},uSheenRampOn:{value:0},uRealistic:{value:+!!e.realisticSheen},uStreakScale:{value:e.sheenStreakScale},uColorFade:{value:e.sheenColorFade},uThicknessLogRange:{value:new O(Math.log(.05),Math.log(15))},uFillColor:{value:new M(e.fillColor)},uTrailNoise:{value:e.trailNoise},uTrailOpacity:{value:e.trailOpacity},uCameraPos:{value:new u},uFieldOrigin:{value:new O},uFieldSize:{value:new O(1,1)},uTexel:{value:new O(1/$,1/$)},uWaterMask:{value:t.texture},uMaskMin:{value:new O},uMaskSize:{value:new O(1,1)},uMaskReady:{value:0}},r=new b({uniforms:n,vertexShader:ja,fragmentShader:Ma,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:0,toneMapped:!1});return r.userData.waterMaskTexture=t.texture,uo(n,e.sheenPalette),r}function po(e){return e.uniforms}function mo(e,t){let n=po(e);n.uResidual.value=t.residualSheen,n.uBrightness.value=t.brightness,n.uSaturation.value=t.saturation,n.uRimSheen.value=+!!t.rimSheen,n.uRimThickness.value=Math.min(1,Math.max(0,t.rimThickness)),n.uAnimateSheen.value=+!!t.animateSheen,n.uSheenSpeed.value=t.sheenSpeed,n.uSheenMaskScale.value=Math.min(8,Math.max(.05,t.sheenMaskScale)),n.uSheenMaskStrength.value=Math.min(1,Math.max(0,t.sheenMaskStrength)),n.uTrailMaskScale.value=Math.min(12,Math.max(.05,t.trailMaskScale)),n.uRealistic.value=+!!t.realisticSheen,n.uStreakScale.value=Math.min(6,Math.max(.1,t.sheenStreakScale)),n.uColorFade.value=Math.min(1,Math.max(0,t.sheenColorFade)),n.uFillColor.value.set(t.fillColor),n.uTrailNoise.value=t.trailNoise,n.uTrailOpacity.value=t.trailOpacity,uo(n,t.sheenPalette)}function ho(e,t){po(e).uTime.value=t*qa}function go(e,t){po(e).uCameraPos.value.copy(t)}function _o(e,t){let n=po(e),r=e.userData.waterMaskTexture;r&&r!==t.texture&&r.dispose(),n.uWaterMask.value=t.texture,n.uMaskMin.value.set(t.bounds.minX,t.bounds.minZ),n.uMaskSize.value.set(Math.max(1,t.bounds.maxX-t.bounds.minX),Math.max(1,t.bounds.maxZ-t.bounds.minZ)),n.uMaskReady.value=+!!t.hasWater,e.userData.waterMaskTexture=t.texture}function vo(e){let t=1/0,n=-1/0,r=1/0,i=-1/0;for(let a=0;a<e.length;a+=2){let o=e[a],s=e[a+1];t=Math.min(t,o),n=Math.max(n,o),r=Math.min(r,s),i=Math.max(i,s)}return{minX:t,maxX:n,minZ:r,maxZ:i}}function yo(e,t,n){let r=new Float32Array(n*2),i=new Float32Array(t),a=new Float32Array(t),o=new Float32Array(t),s=new Float32Array(t),c=Math.floor(t/2);for(let l=0;l<n;l++){for(let r=0;r<t;r++){let t=(r*n+l)*2;i[r]=e[t],a[r]=e[t+1]}o.set(i),s.set(a),o.sort(),s.sort();let u=o[c],d=s[c],f=0,p=1/0;for(let e=0;e<t;e++){let t=i[e]-u,n=a[e]-d,r=t*t+n*n;r<p&&(p=r,f=e)}r[l*2]=i[f],r[l*2+1]=a[f]}return r}function bo(e){let{x:t,z:n,count:r,kernel:i,grid:a,originX:o,originZ:s,cell:c,target:l}=e,u=Math.max(i,c),d=u*u,f=Math.max(1,Math.min(18,Math.ceil(u/c))),p=e.vx&&e.vz&&e.flowX&&e.flowZ;for(let i=0;i<r;i++){let r=t[i],u=n[i],m=p?e.vx[i]:0,h=p?e.vz[i]:0,g=Math.floor((r-o)/c),_=Math.floor((u-s)/c),v=Math.max(0,g-f),y=Math.min(a-1,g+f),b=Math.max(0,_-f),x=Math.min(a-1,_+f);for(let t=b;t<=x;t++){let n=s+(t+.5)*c-u,i=n*n;if(!(i>=d))for(let n=v;n<=y;n++){let s=o+(n+.5)*c-r,u=s*s+i;if(u>=d)continue;let f=1-u/d,g=f*f,_=t*a+n;l[_]+=g,p&&(e.flowX[_]+=g*m,e.flowZ[_]+=g*h)}}}}function xo(e,t,n){for(let r=0;r<e.length;r++){let i=e[r];if(i<1e-4){t[r]=0,n[r]=0;continue}let a=t[r]/i,o=n[r]/i,s=Math.hypot(a,o);s<.05?(t[r]=0,n[r]=0):(t[r]=a/s,n[r]=o/s)}}function So(e){let t=Math.min(1,Math.max(0,e.trailStrength)),n=e.replaySeconds,r=Number.isFinite(e.previousFrame)&&e.frame+.5<e.previousFrame;if(r&&(n=Ha),t<=.001)return{decay:0,replaySeconds:0,wrapped:r};if(!(e.dtSeconds>0))return{decay:1,replaySeconds:n,wrapped:r};let i=n>0?Va:Ba*t;return{decay:Math.exp(-e.dtSeconds/i),replaySeconds:n>0?Math.max(0,n-e.dtSeconds):0,wrapped:r}}function Co(e,t,n,r=Ua,i){for(let a=0;a<e.length;a++){let o=Math.min(t[a],r),s=e[a]*n;if(s>o){e[a]=s;continue}if(e[a]=o,!i)continue;let c=i.sx[a],l=i.sz[a];c*c+l*l>.01&&(i.x[a]=c,i.z[a]=l)}}function wo(e,t,n,r,i,a){for(let r=0;r<e.length;r++){let o=r*4;n[o]=e[r],n[o+1]=i?.[r]??0,n[o+2]=a?.[r]??0,n[o+3]=t[r]}r.needsUpdate=!0}function To(e){let n=e.length/2,r=[],i=[],a=[],o=[],s=[];for(let t=0;t<n;t++){let c=e[t*2],l=e[t*2+1],u=Math.min(n-1,t+1),d=e[u*2],f=e[u*2+1],p=n<=1?0:t/(n-1);for(let e of[-1,1])r.push(c,1.6,l),i.push(e),a.push(p),o.push(d,f);if(t<n-1){let e=t*2;s.push(e,e+1,e+2,e+1,e+3,e+2)}}let c=new t;c.setAttribute(`position`,new D(r,3)),c.setAttribute(`pathSide`,new D(i,1)),c.setAttribute(`pathAlong`,new D(a,1)),c.setAttribute(`pathNext`,new D(o,2)),c.setIndex(s);let l=new b({uniforms:{uWidth:{value:90},uMetersPerPixel:{value:20},uMinPixels:{value:2.4},uTime:{value:0},uOpacity:{value:0}},vertexShader:Na,fragmentShader:Pa,transparent:!0,depthWrite:!1,depthTest:!0,toneMapped:!1}),u=new P(c,l);u.frustumCulled=!1,u.renderOrder=4;let d=new fe(1,16),f=new Float32Array(n);for(let e=0;e<n;e++)f[e]=n<=1?0:e/(n-1);d.setAttribute(`nodeAlong`,new j(f,1));let p=new b({uniforms:{uWidth:{value:90},uMetersPerPixel:{value:20},uMinPixels:{value:3.2},uTime:{value:0},uOpacity:{value:0}},vertexShader:Fa,fragmentShader:Ia,transparent:!0,depthWrite:!1,depthTest:!1,toneMapped:!1});p.defines={USE_INSTANCING:``};let m=new ye(d,p,n);m.frustumCulled=!1,m.renderOrder=5;let g=new h;for(let t=0;t<n;t++)g.position.set(e[t*2],1.7999999999999998,e[t*2+1]),g.updateMatrix(),m.setMatrixAt(t,g.matrix);return m.instanceMatrix.needsUpdate=!0,m.count=n,{ribbon:u,nodes:m,pathMaterial:l,nodeMaterial:p}}function Eo(e,t){let n=1/0,r=0;for(let e of t)e>0&&(n=Math.min(n,e),r=Math.max(r,e));if(!(r>0))return;let[i,a]=Aa,o=Math.log(n*i),s=Math.log(r*a);e.uThicknessLogRange.value.set(o,Math.max(s,o+.01))}function Do(e,t,n,r){if(e.particleCount<1)return null;let i=new de(1,1,1,1);i.rotateX(-Math.PI/2);let a=new P(i,n);a.frustumCulled=!1,a.renderOrder=3;let o=po(n).uDensity.value,s=o.image.data,c=ao(e,t),l=vo(c),u=(Math.max(l.maxX-l.minX,l.maxZ-l.minZ,1)+3200)/$,d=(l.minX+l.maxX)*.5,f=(l.minZ+l.maxZ)*.5,p=$*u,m=d-p*.5,h=f-p*.5;a.position.set(d,za,f),a.scale.set(p,1,p);let g=po(n);g.uFieldOrigin.value.set(m,h),g.uFieldSize.value.set(p,p),g.uTexel.value.set(1/$,1/$),g.uThreshold.value=Wa,Eo(g,e.surface.thicknessMm);let _=yo(c,e.particleCount,e.frameCount),v=To(_),y=_a(Oo(wt)),b=Oa(y,new Float32Array([1]));b.renderOrder=6;let x=new ee(.58,1,36);x.rotateX(-Math.PI/2);let S=new Ce({color:8316807,transparent:!0,opacity:.92,depthTest:!1,depthWrite:!1,toneMapped:!1,side:2}),C=new ye(x,S,e.particleCount);C.frustumCulled=!1,C.renderOrder=8,C.visible=!1,C.count=e.particleCount;let w={mesh:a,local:c,particleCount:e.particleCount,frameCount:e.frameCount,surface:e.surface,density:new Float32Array($*$),stamp:new Float32Array($*$),rgba:s,scratchX:new Float32Array(e.particleCount),scratchZ:new Float32Array(e.particleCount),prevX:new Float32Array(e.particleCount),prevZ:new Float32Array(e.particleCount),velX:new Float32Array(e.particleCount),velZ:new Float32Array(e.particleCount),hasPrev:!1,flowX:new Float32Array($*$),flowZ:new Float32Array($*$),stampFlowX:new Float32Array($*$),stampFlowZ:new Float32Array($*$),texture:o,lastFrame:NaN,lastKernel:NaN,trailStrength:.85,paintedTrail:NaN,replaySeconds:0,paintOriginX:m,paintOriginZ:h,paintCell:u,pathRibbon:v.ribbon,pathNodes:v.nodes,pathMaterial:v.pathMaterial,nodeMaterial:v.nodeMaterial,centreline:_,stem:b,stemMaterial:y,particles:C,particleMaterial:S,particleMeters:80};return Ro(w,n,0,r,0),w}function Oo(e){return{color:Ja,stemMinHeightMeters:e.stemHeightMeters,stemMaxHeightMeters:e.stemHeightMeters,stemWidthPixels:e.stemWidthPixels,stemFadeStartZoom:e.stemFadeStartZoom,stemFadeEndZoom:e.stemFadeEndZoom}}var ko=new h;function Ao(e,t){let n=e.length/2;if(n<1)return{x:0,z:0};let r=Math.min(n-1,Math.max(0,t)),i=Math.floor(r),a=Math.min(i+1,n-1),o=r-i;return{x:e[i*2]+(e[a*2]-e[i*2])*o,z:e[i*2+1]+(e[a*2+1]-e[i*2+1])*o}}function jo(e,t){let n=Ao(e.centreline,t);ko.position.set(n.x,za,n.z),ko.scale.set(1,1,1),ko.rotation.set(0,0,0),ko.updateMatrix(),e.stem.setMatrixAt(0,ko.matrix),e.stem.instanceMatrix.needsUpdate=!0}function Mo(e){let t=Math.max(e.particleMeters,8);for(let n=0;n<e.particleCount;n++)ko.position.set(e.scratchX[n],2.4,e.scratchZ[n]),ko.scale.set(t,1,t),ko.rotation.set(0,0,0),ko.updateMatrix(),e.particles.setMatrixAt(n,ko.matrix);e.particles.instanceMatrix.needsUpdate=!0,e.particles.count=e.particleCount}function No(e,t){if(!e.particles.visible)return;let n=Math.max(t*7,8);Math.abs(n-e.particleMeters)<e.particleMeters*.12||(e.particleMeters=n,Mo(e))}function Po(e,t,n){ya(e.stemMaterial,t,n)}function Fo(e,t){e.trailStrength=Math.min(1,Math.max(0,t.trailStrength)),e.particles.visible=t.showParticles;let n=t.showPathway?Math.min(1,Math.max(0,t.pathwayOpacity)):0;e.pathMaterial.uniforms.uOpacity.value=n,e.nodeMaterial.uniforms.uOpacity.value=n,e.pathRibbon.visible=n>.01,e.pathNodes.visible=n>.01,va(e.stemMaterial,Oo(t)),e.stem.visible=t.showStem}function Io(e,t){let n=Math.max(t,1e-6);e.pathMaterial.uniforms.uMetersPerPixel.value=n,e.nodeMaterial.uniforms.uMetersPerPixel.value=n}function Lo(e,t){e.pathMaterial.uniforms.uTime.value=t,e.nodeMaterial.uniforms.uTime.value=t}function Ro(e,t,n,r,i=0){let a=Math.max(r,1),o=So({trailStrength:e.trailStrength,dtSeconds:i,frame:n,previousFrame:e.lastFrame,replaySeconds:e.replaySeconds});e.replaySeconds=o.replaySeconds;let s=!Number.isFinite(e.lastFrame)||a!==e.lastKernel||n!==e.lastFrame||o.wrapped;if(!s&&i<=0&&e.trailStrength===e.paintedTrail)return;if(s){if(oo(e.local,e.particleCount,e.frameCount,n,e.scratchX,e.scratchZ),e.hasPrev&&!o.wrapped){let{scratchX:t,scratchZ:r,prevX:i,prevZ:a,velX:o,velZ:s}=e,c=Math.abs(n-e.lastFrame),l=Number.isFinite(c)?1-Math.exp(-c/Ka):1;for(let n=0;n<e.particleCount;n++){let e=t[n]-i[n],c=r[n]-a[n],u=Math.hypot(e,c);if(u<1e-6)continue;let d=o[n]+(e/u-o[n])*l,f=s[n]+(c/u-s[n])*l,p=Math.hypot(d,f);o[n]=p>1e-6?d/p:0,s[n]=p>1e-6?f/p:0}}else e.velX.fill(0),e.velZ.fill(0);e.prevX.set(e.scratchX),e.prevZ.set(e.scratchZ),e.hasPrev=!0,jo(e,n),e.particles.visible&&Mo(e),e.stamp.fill(0),e.stampFlowX.fill(0),e.stampFlowZ.fill(0),bo({x:e.scratchX,z:e.scratchZ,count:e.particleCount,kernel:a,grid:$,originX:e.paintOriginX,originZ:e.paintOriginZ,cell:e.paintCell,target:e.stamp,vx:e.velX,vz:e.velZ,flowX:e.stampFlowX,flowZ:e.stampFlowZ}),xo(e.stamp,e.stampFlowX,e.stampFlowZ),e.lastFrame=n,e.lastKernel=a}Co(e.density,e.stamp,o.decay,Ua,{x:e.flowX,z:e.flowZ,sx:e.stampFlowX,sz:e.stampFlowZ}),wo(e.stamp,e.density,e.rgba,e.texture,e.flowX,e.flowZ),e.paintedTrail=e.trailStrength;let c=po(t),l=Math.min(e.frameCount-1,Math.max(0,n)),u=Math.floor(l),d=Math.min(u+1,e.frameCount-1),f=l-u,p=e.surface.fSurface[u]+(e.surface.fSurface[d]-e.surface.fSurface[u])*f,m=e.surface.thicknessMm[u]+(e.surface.thicknessMm[d]-e.surface.thicknessMm[u])*f;c.uSurface.value=p,c.uThicknessNm.value=Math.max(m,0)*1e6}function zo(e){if(!e)return;let t=po(e);t.uDensity.value.dispose(),t.uSheenRamp.value.dispose(),e.userData.waterMaskTexture?.dispose(),e.dispose()}function Bo(e){e&&(e.mesh.geometry.dispose(),e.mesh.parent?.remove(e.mesh),e.pathRibbon.geometry.dispose(),e.pathRibbon.parent?.remove(e.pathRibbon),e.pathMaterial.dispose(),e.pathNodes.geometry.dispose(),e.pathNodes.parent?.remove(e.pathNodes),e.nodeMaterial.dispose(),e.stem.geometry.dispose(),e.stem.parent?.remove(e.stem),e.stemMaterial.dispose(),e.particles.geometry.dispose(),e.particles.parent?.remove(e.particles),e.particleMaterial.dispose())}var Vo={minFilter:R,magFilter:R,format:N,type:s,depthBuffer:!0,stencilBuffer:!1};function Ho(){let e=new t;return e.setAttribute(`position`,new D([-1,-1,0,3,-1,0,-1,3,0],3)),e.setAttribute(`uv`,new D([0,0,2,0,0,2],2)),e}var Uo=class{capture;blurA;blurB;blurScene=new y;blurCamera=new F(-1,1,1,-1,0,1);blurMaterial;compositeScene=new y;compositeCamera=new F(-1,1,1,-1,0,1);compositeMaterial;width=1;height=1;constructor(){this.capture=new n(1,1,Vo),this.blurA=new n(1,1,{...Vo,depthBuffer:!1}),this.blurB=new n(1,1,{...Vo,depthBuffer:!1}),this.blurCamera.matrixWorldAutoUpdate=!1,this.compositeCamera.matrixWorldAutoUpdate=!1,this.blurMaterial=new b({uniforms:{tDiffuse:{value:null},direction:{value:new O(1,0)},resolution:{value:new O(1,1)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform vec2 direction;
        uniform vec2 resolution;
        varying vec2 vUv;
        vec4 tap(vec2 uv) {
          vec4 c = texture2D(tDiffuse, uv);
          return vec4(c.rgb * c.a, c.a);
        }
        void main() {
          // A wide kernel blends the black core into the sheen and leaves a
          // drop shadow on the contour. One texel is enough to hide the grid.
          vec2 stepUv = direction * 0.65 / resolution;
          vec4 acc = vec4(0.0);
          acc += tap(vUv) * 0.5;
          acc += tap(vUv + stepUv) * 0.25;
          acc += tap(vUv - stepUv) * 0.25;
          float a = max(acc.a, 0.0001);
          gl_FragColor = vec4(acc.rgb / a, acc.a);
        }
      `,depthTest:!1,depthWrite:!1,toneMapped:!1});let e=new P(Ho(),this.blurMaterial);e.frustumCulled=!1,this.blurScene.add(e),this.compositeMaterial=new b({uniforms:{tOil:{value:this.blurB.texture}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tOil;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tOil, vUv);
          if (c.a < 0.004) discard;
          gl_FragColor = c;
        }
      `,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1});let t=new P(Ho(),this.compositeMaterial);t.frustumCulled=!1,this.compositeScene.add(t)}resize(e){let t=e.domElement,n=Math.max(1,t.width),r=Math.max(1,t.height);(n!==this.width||r!==this.height)&&(this.width=n,this.height=r,this.capture.setSize(n,r),this.blurA.setSize(n,r),this.blurB.setSize(n,r),this.blurMaterial.uniforms.resolution.value.set(n,r))}present(e,t,n){if(n.children.length===0)return;let r=e.getContext(),i=U(r),a=e.getRenderTarget(),o=e.autoClear;this.resize(e),e.autoClear=!0,e.setClearColor(0,0),e.setRenderTarget(this.capture),e.clear(),e.render(n,t),this.compositeMaterial.uniforms.tOil.value=this.capture.texture,e.setRenderTarget(a),at(r,i),e.autoClear=!1,e.render(this.compositeScene,this.compositeCamera),e.autoClear=o}dispose(){this.capture.dispose(),this.blurA.dispose(),this.blurB.dispose(),this.blurMaterial.dispose(),this.compositeMaterial.dispose()}},Wo=`
uniform sampler2DArray uField;
uniform sampler2DArray uWind;
uniform float uFrameA;
uniform float uFrameB;
uniform float uFrameMix;
uniform float uRows;
uniform float uCols;
uniform float uSignal;
uniform float uNormMode;
uniform float uClipLow;
uniform float uClipHigh;
uniform float uHeightExponent;
uniform float uMaxHeight;
uniform float uTurbulence;
uniform float uWindAmplitude;
uniform float uWindFrom;
uniform float uLocked;
uniform float uTime;
uniform float uFlat;
uniform float uBlurCells;
uniform float uPointSize;
uniform float uCellMeters;
uniform float uMaxPointPixels;
uniform vec2 uViewport;
uniform float uOpacity;
uniform float uSizeFromIntensity;
uniform float uOpacityFromIntensity;
uniform float uOpacityExponent;
uniform float uGroundOffset;
uniform vec4 uColor0;
uniform vec4 uColor1;
uniform vec4 uColor2;
uniform vec4 uColor3;

vec2 dustCellUv(vec2 uv) {
  return (uv * vec2(uCols - 1.0, uRows - 1.0) + 0.5) / vec2(uCols, uRows);
}

float dustHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float dustNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = dustHash(i);
  float b = dustHash(i + vec2(1.0, 0.0));
  float c = dustHash(i + vec2(0.0, 1.0));
  float d = dustHash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float dustFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * dustNoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 dustSample(vec2 uv, float layer) {
  return texture(uField, vec3(dustCellUv(uv), layer)).rgb;
}

float dustRaw(vec2 uv) {
  vec3 a = dustSample(uv, uFrameA);
  vec3 b = dustSample(uv, uFrameB);
  vec3 mixed = mix(a, b, uFrameMix);
  float pm10 = mixed.r;
  float pm25 = mixed.g;
  float coarse = max(pm10 - pm25, 0.0);
  float raw = pm10;
  if (uSignal > 1.5) raw = coarse;
  else if (uSignal > 0.5) raw = pm25;
  return raw;
}

float dustSpeed(vec2 uv) {
  float a = dustSample(uv, uFrameA).b;
  float b = dustSample(uv, uFrameB).b;
  return mix(a, b, uFrameMix);
}

float dustIntensity(vec2 uv) {
  float raw = dustRaw(uv);
  float hi = max(uClipHigh, uClipLow + 0.0001);
  if (uNormMode > 0.5) {
    float lo = log(max(uClipLow, 0.001));
    float high = log(max(hi, exp(lo) + 0.001));
    return clamp((log(max(raw, 0.001)) - lo) / max(high - lo, 0.0001), 0.0, 1.0);
  }
  return clamp((raw - uClipLow) / (hi - uClipLow), 0.0, 1.0);
}

float dustHeight(vec2 uv, float intensity, float seed) {
  float baseHeight = pow(intensity, uHeightExponent) * uMaxHeight;
  float n = dustFbm(uv * 5.0 + vec2(uTime * 0.035, seed * 3.1)) * 2.0 - 1.0;
  float visual = baseHeight + n * intensity * uTurbulence * uMaxHeight;
  visual = max(visual, 0.0);
  if (uFlat > 0.5) visual = 0.0;
  return visual;
}

vec2 dustDrift(vec2 uv, float seed) {
  if (uLocked > 0.5) return vec2(0.0);
  vec2 a = texture(uWind, vec3(dustCellUv(uv), uFrameA)).xy;
  vec2 b = texture(uWind, vec3(dustCellUv(uv), uFrameB)).xy;
  vec2 dir = mix(a, b, uFrameMix);
  float len = length(dir);
  dir = len > 0.0001 ? dir / len : vec2(0.0, 1.0);
  if (uWindFrom > 0.5) dir = -dir;
  float phase = sin(uTime * 0.65 + seed * 6.2831853);
  float amp = dustSpeed(uv) * uWindAmplitude * phase;
  return vec2(dir.x * amp, -dir.y * amp);
}

vec4 dustRamp(float t) {
  if (t < 0.33) return mix(uColor0, uColor1, t / 0.33);
  if (t < 0.66) return mix(uColor1, uColor2, (t - 0.33) / 0.33);
  return mix(uColor2, uColor3, clamp((t - 0.66) / 0.34, 0.0, 1.0));
}

float dustPresence(float intensity) {
  float shaped = pow(max(intensity, 0.0), uOpacityExponent);
  float presence = mix(1.0, shaped, uOpacityFromIntensity);
  return uOpacity * presence;
}
`,Go=`
attribute float aSeed;
varying vec2 vUv;
varying float vIntensity;
uniform sampler2D uSoftField;

${Wo}

void main() {
  vUv = uv;
  float intensity = texture(uSoftField, dustCellUv(uv)).r;
  vIntensity = intensity;
  vec3 pos = position;
  pos.y += uGroundOffset + dustHeight(uv, intensity, aSeed);
  vec2 drift = dustDrift(uv, aSeed);
  pos.x += drift.x;
  pos.z += drift.y;
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  float sizeMeters = uPointSize * mix(1.0, mix(0.45, 1.3, intensity), uSizeFromIntensity);
  // Only a high reading grows toward the next cell. The cap still wins,
  // so zoomed-in dots stay at Max particle px.
  float spill = smoothstep(0.02, 0.18, intensity);
  float coverMeters = mix(sizeMeters, max(sizeMeters, uCellMeters * 1.85), spill);
  vec4 clipEast = projectionMatrix * modelViewMatrix * vec4(pos + vec3(coverMeters, 0.0, 0.0), 1.0);
  float ndc = abs(
    clipEast.x / max(abs(clipEast.w), 0.0001) - clip.x / max(abs(clip.w), 0.0001)
  );
  gl_PointSize = clamp(ndc * uViewport.x * 0.5, 1.25, uMaxPointPixels);
  gl_Position = clip;
}
`,Ko=`
varying vec2 vUv;
varying float vIntensity;

${Wo}

void main() {
  vec2 pc = gl_PointCoord * 2.0 - 1.0;
  float radius = dot(pc, pc);
  if (radius > 1.0) discard;
  float falloff = exp(-1.7 * radius);
  vec4 ramp = dustRamp(vIntensity);
  float alpha = dustPresence(vIntensity) * ramp.a * falloff;
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(ramp.rgb, alpha);
}
`,qo=`
const vec3 DUST_LIGHT = vec3(0.4082, 0.8165, 0.4082);
`,Jo=`
attribute vec2 aCenter;
attribute vec2 aSize;
attribute vec2 aCellUv;
uniform float uCoverage;
uniform float uColumnHeight;
varying float vIntensity;
varying vec2 vLocal;
varying float vShade;
varying float vTop;

${Wo}
${qo}

void main() {
  float intensity = dustIntensity(aCellUv);
  vIntensity = intensity;
  vec2 xz = aCenter + position.xz * aSize * uCoverage;
  vLocal = xz;
  vTop = normal.y;
  float side = 0.62 + 0.3 * max(dot(normal, DUST_LIGHT), 0.0);
  vShade = normal.y > 0.5 ? 1.0 : side;
  vec3 pos = vec3(xz.x, uGroundOffset + position.y * intensity * uColumnHeight, xz.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`,Yo=`
uniform float uPattern;
uniform float uPatternSpacing;
uniform float uPatternStroke;
uniform float uPatternMeters;

float dustPatternCover(float distMeters, float halfWidthMeters, float aa) {
  float band = max(aa, 0.0001);
  return 1.0 - smoothstep(halfWidthMeters - band, halfWidthMeters + band, distMeters);
}

float dustPattern(vec2 localMeters, float intensity) {
  if (uPattern < 0.5) return 1.0;
  float spacingPx = max(uPatternSpacing, 2.0);
  float metersPerPixel = max(uPatternMeters, 0.0001);
  float aa = max(fwidth(localMeters.x), fwidth(localMeters.y));
  float strokePx = min(max(uPatternStroke, 0.0) * clamp(intensity, 0.0, 1.0), spacingPx * 0.85);
  if (strokePx < 0.12) return 0.0;
  float spacing = spacingPx * metersPerPixel;
  float halfStroke = 0.5 * strokePx * metersPerPixel;
  vec2 cell = fract(localMeters / spacing) - 0.5;
  vec2 p = cell * spacing;

  if (uPattern < 1.5) {
    float along = dot(localMeters, vec2(0.70710678, -0.70710678));
    float dist = abs(fract(along / spacing) - 0.5) * spacing;
    return dustPatternCover(dist, halfStroke, aa);
  }
  float arm = spacing * 0.36;
  if (uPattern < 2.5) {
    float horiz = dustPatternCover(abs(p.y), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(p.x)));
    float vert = dustPatternCover(abs(p.x), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(p.y)));
    return max(horiz, vert);
  }
  if (uPattern < 3.5) {
    vec2 r = vec2(p.x - p.y, p.x + p.y) * 0.70710678;
    float horiz = dustPatternCover(abs(r.y), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(r.x)));
    float vert = dustPatternCover(abs(r.x), halfStroke, aa)
      * (1.0 - smoothstep(arm, arm + aa, abs(r.y)));
    return max(horiz, vert);
  }
  if (uPattern < 4.5) {
    float dist = abs(length(p) - spacing * 0.30);
    return dustPatternCover(dist, halfStroke, aa);
  }
  float radius = min(strokePx, spacingPx * 0.42) * metersPerPixel;
  return dustPatternCover(length(p), radius, aa);
}
`,Xo=`
uniform float uContourOn;
uniform float uContourLog;
uniform float uContourStep;
uniform float uContourMajor;
uniform float uContourWidth;
uniform float uContourStyle;
uniform vec4 uContourColor;
uniform float uContourOpacity;
uniform float uContourLinesOnly;

float dustContourIndex(float raw) {
  if (uContourLog > 0.5) {
    float v = max(raw, 0.0001);
    float decade = floor(log(v) * 0.4342944819 + 0.000001);
    float m = v / pow(10.0, decade);
    float f = m < 2.0 ? m - 1.0 : (m < 5.0 ? 1.0 + (m - 2.0) / 3.0 : 2.0 + (m - 5.0) / 5.0);
    return decade * 3.0 + f;
  }
  return raw / max(uContourStep, 0.0001);
}

float dustContourCover(float raw, out float major) {
  major = 0.0;
  float index = dustContourIndex(raw);
  float fw = max(fwidth(index), 0.00001);
  if (uContourOn < 0.5) return 0.0;
  float level = floor(index + 0.5);
  if (uContourLog > 0.5 ? level < -0.5 : level < 0.5) return 0.0;
  if (uContourLog > 0.5) major = abs(mod(level, 3.0)) < 0.5 ? 1.0 : 0.0;
  else if (uContourMajor > 0.5) major = abs(mod(level, uContourMajor)) < 0.5 ? 1.0 : 0.0;
  float width = uContourWidth * (major > 0.5 ? 1.8 : 1.0);
  float distPx = abs(index - level) / fw;
  float cover = 1.0 - smoothstep(0.5 * width - 0.5, 0.5 * width + 0.5, distPx);
  float spacingPx = 1.0 / fw;
  return cover * smoothstep(2.0 * width, 4.0 * width, spacingPx);
}

vec4 dustApplyContours(vec4 fill, float raw, float intensity) {
  vec4 base = uContourLinesOnly > 0.5 && uContourOn > 0.5 ? vec4(fill.rgb, 0.0) : fill;
  float major;
  float cover = dustContourCover(raw, major);
  if (cover <= 0.0) return base;
  vec3 ramp = dustRamp(intensity).rgb;
  vec3 darker = ramp * 0.38;
  vec3 lighter = mix(ramp, vec3(1.0), 0.45);
  vec3 line = ramp;
  float lineAlpha = uOpacity * uContourOpacity;
  if (uContourStyle > 2.5) {
    line = uContourColor.rgb;
    lineAlpha *= uContourColor.a;
  } else if (uContourStyle > 1.5) {
    line = lighter;
  } else if (uContourStyle > 0.5) {
    line = darker;
  } else if (base.a >= 0.35) {
    float lum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
    line = lum > 0.45 ? darker : lighter;
  }
  float a = cover * lineAlpha;
  float outA = a + base.a * (1.0 - a);
  vec3 rgb = (line * a + base.rgb * base.a * (1.0 - a)) / max(outA, 0.0001);
  return vec4(rgb, outA);
}
`,Zo=`
varying float vIntensity;
varying vec2 vLocal;
varying float vShade;
varying float vTop;

${Wo}
${Yo}

void main() {
  vec4 ramp = dustRamp(vIntensity);
  float pattern = vTop > 0.5 ? dustPattern(vLocal, vIntensity) : 1.0;
  float alpha = dustPresence(vIntensity) * ramp.a * pattern;
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(ramp.rgb * vShade, alpha);
}
`,Qo=`
uniform sampler2D uSoftField;
uniform float uColumnHeight;
/** Signed meters per column (x) and per row (z). */
uniform vec2 uCellStep;
varying vec2 vUv;
varying vec2 vLocal;
varying float vIntensity;
varying float vShade;

${Wo}
${qo}

float dustSoftAt(vec2 uv) {
  return texture(uSoftField, dustCellUv(uv)).r;
}

void main() {
  vUv = uv;
  vLocal = position.xz;
  float intensity = dustSoftAt(uv);
  vIntensity = intensity;
  vec2 du = vec2(1.0 / max(uCols - 1.0, 1.0), 0.0);
  vec2 dv = vec2(0.0, 1.0 / max(uRows - 1.0, 1.0));
  float dhdx = (dustSoftAt(uv + du) - dustSoftAt(uv - du)) * uColumnHeight
    / (2.0 * (abs(uCellStep.x) > 0.001 ? uCellStep.x : 1.0));
  float dhdz = (dustSoftAt(uv + dv) - dustSoftAt(uv - dv)) * uColumnHeight
    / (2.0 * (abs(uCellStep.y) > 0.001 ? uCellStep.y : 1.0));
  vec3 n = normalize(vec3(-dhdx, 1.0, -dhdz));
  vShade = clamp(0.35 + 0.8 * dot(n, DUST_LIGHT), 0.35, 1.05);
  vec3 pos = position;
  pos.y += uGroundOffset + intensity * uColumnHeight;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`,$o=`
uniform sampler2D uSoftField;
varying vec2 vUv;
varying vec2 vLocal;
varying float vIntensity;
varying float vShade;

${Wo}
${Yo}
${Xo}

void main() {
  vec2 soft = texture(uSoftField, dustCellUv(vUv)).rg;
  vec4 ramp = dustRamp(soft.r);
  float alpha = dustPresence(soft.r) * ramp.a * dustPattern(vLocal, soft.r);
  vec4 color = dustApplyContours(vec4(ramp.rgb * vShade, alpha), soft.g, soft.r);
  if (color.a < 0.02) discard;
  gl_FragColor = color;
}
`,es=`
varying vec2 vUv;
varying vec2 vLocal;
uniform float uGroundOffset;

void main() {
  vUv = uv;
  vLocal = position.xz;
  vec3 pos = position;
  pos.y += uGroundOffset;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`,ts=`
varying vec2 vUv;
varying vec2 vLocal;
uniform sampler2D uSoftField;
uniform sampler2D uFrost;
uniform float uReadFrost;

${Wo}
${Yo}
${Xo}

void main() {
  if (uReadFrost > 0.5) {
    vec2 screenUv = gl_FragCoord.xy / max(uViewport, vec2(1.0));
    vec4 frosted = texture(uFrost, screenUv);
    vec2 soft = texture(uSoftField, dustCellUv(vUv)).rg;
    float intensity = soft.r;
    vec4 fill = frosted;
    if (uPattern > 0.5) {
      vec4 ramp = dustRamp(intensity);
      float cover = dustPresence(intensity) * ramp.a;
      // Frost alpha matches cover inside the sheet and falls off at the blur edge.
      float fade = clamp(frosted.a / max(cover, 0.02), 0.0, 1.0);
      fill = vec4(ramp.rgb, cover * dustPattern(vLocal, intensity) * fade);
    }
    vec4 color = dustApplyContours(fill, soft.g, intensity);
    if (color.a < 0.004) discard;
    gl_FragColor = color;
    return;
  }
  float intensity = texture(uSoftField, dustCellUv(vUv)).r;
  vec4 ramp = dustRamp(intensity);
  float alpha = dustPresence(intensity) * ramp.a;
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(ramp.rgb, alpha);
}
`,ns=.55,rs={minFilter:R,magFilter:R,wrapS:L,wrapT:L,format:N,type:c,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,colorSpace:``},is={minFilter:R,magFilter:R,wrapS:L,wrapT:L,format:N,type:s,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,colorSpace:``};function as(){let e=new t;return e.setAttribute(`position`,new D([-1,-1,0,3,-1,0,-1,3,0],3)),e.setAttribute(`uv`,new D([0,0,2,0,0,2],2)),e}function os(e){e.texture.colorSpace=``,e.texture.generateMipmaps=!1}var ss=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,cs=`
  varying vec2 vUv;
  ${Wo}
  void main() {
    vec2 denom = max(vec2(uCols - 1.0, uRows - 1.0), vec2(1.0));
    vec2 cell = clamp((vUv * vec2(uCols, uRows) - 0.5) / denom, 0.0, 1.0);
    gl_FragColor = vec4(dustIntensity(cell), dustRaw(cell), 0.0, 1.0);
  }
`,ls=`
  uniform sampler2D tDiffuse;
  uniform vec2 uStep;
  uniform float uSigma;
  varying vec2 vUv;
  void main() {
    float sigma = max(uSigma, 0.0001);
    float support = min(ceil(sigma * 3.0), 8.0);
    vec2 sum = vec2(0.0);
    float weight = 0.0;
    for (int i = -8; i <= 8; i++) {
      float x = float(i);
      float keep = abs(x) <= support + 0.001 ? 1.0 : 0.0;
      float w = exp(-0.5 * (x * x) / (sigma * sigma)) * keep;
      sum += w * texture(tDiffuse, vUv + uStep * x).rg;
      weight += w;
    }
    gl_FragColor = vec4(sum / max(weight, 0.0001), 0.0, 1.0);
  }
`,us=class{intensity;blurA;blurB;bakeScene=new y;bakeCamera=new F(-1,1,1,-1,0,1);bakeMaterial;blurScene=new y;blurCamera=new F(-1,1,1,-1,0,1);blurMaterial;geometry;clearColor=new M;horizontal;vertical;output;disposed=!1;constructor(e,t,r){let i=Math.max(1,t),a=Math.max(1,r);this.intensity=new n(i,a,rs),this.blurA=new n(i,a,rs),this.blurB=new n(i,a,rs),os(this.intensity),os(this.blurA),os(this.blurB),this.output=this.intensity.texture,this.horizontal=new O(1/i,0),this.vertical=new O(0,1/a),this.bakeCamera.matrixWorldAutoUpdate=!1,this.blurCamera.matrixWorldAutoUpdate=!1,this.bakeMaterial=new b({uniforms:e,vertexShader:ss,fragmentShader:cs,depthTest:!1,depthWrite:!1,blending:0,toneMapped:!1}),this.geometry=as();let o=new P(this.geometry,this.bakeMaterial);o.frustumCulled=!1,this.bakeScene.add(o),this.blurMaterial=new b({uniforms:{tDiffuse:{value:this.intensity.texture},uStep:{value:new O(1/i,0)},uSigma:{value:1}},vertexShader:ss,fragmentShader:ls,depthTest:!1,depthWrite:!1,blending:0,toneMapped:!1});let s=new P(as(),this.blurMaterial);s.frustumCulled=!1,this.blurScene.add(s)}get texture(){return this.output}update(e,t){if(this.disposed)return;let n=e.getContext(),r=U(n),i=e.getRenderTarget(),a=e.autoClear,o=e.getClearAlpha();e.getClearColor(this.clearColor),n.disable(n.SCISSOR_TEST),e.autoClear=!0,e.setClearColor(0,0),e.setRenderTarget(this.intensity),e.clear(),e.render(this.bakeScene,this.bakeCamera);let s=Math.max(0,t)*ns;s<.02?this.output=this.intensity.texture:(this.blur(e,this.intensity.texture,this.blurA,this.horizontal,s),this.blur(e,this.blurA.texture,this.blurB,this.vertical,s),this.output=this.blurB.texture),e.setRenderTarget(i),e.autoClear=a,e.setClearColor(this.clearColor,o),at(n,r)}blur(e,t,n,r,i){this.blurMaterial.uniforms.tDiffuse.value=t,this.blurMaterial.uniforms.uStep.value.copy(r),this.blurMaterial.uniforms.uSigma.value=i,e.setRenderTarget(n),e.clear(),e.render(this.blurScene,this.blurCamera)}dispose(){this.disposed||(this.disposed=!0,this.intensity.dispose(),this.blurA.dispose(),this.blurB.dispose(),this.bakeMaterial.dispose(),this.blurMaterial.dispose(),this.geometry.dispose(),this.blurScene.children[0]?.geometry.dispose())}},ds=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,fs=`
  uniform sampler2D tDiffuse;
  uniform vec2 direction;
  uniform vec2 resolution;
  varying vec2 vUv;
  vec4 tap(vec2 uv) {
    vec4 c = texture(tDiffuse, uv);
    return vec4(c.rgb * c.a, c.a);
  }
  void main() {
    vec2 stepUv = direction * 1.15 / resolution;
    vec4 acc = vec4(0.0);
    acc += tap(vUv) * 0.227027;
    acc += tap(vUv + stepUv * 1.38) * 0.316216;
    acc += tap(vUv - stepUv * 1.38) * 0.316216;
    acc += tap(vUv + stepUv * 3.23) * 0.070270;
    acc += tap(vUv - stepUv * 3.23) * 0.070270;
    float a = max(acc.a, 0.0001);
    gl_FragColor = vec4(acc.rgb / a, acc.a);
  }
`,ps=class{capture;blurA;blurB;blurScene=new y;blurCamera=new F(-1,1,1,-1,0,1);blurMaterial;geometry;clearColor=new M;horizontal=new O(1,0);vertical=new O(0,1);width=1;height=1;disposed=!1;constructor(){this.capture=new n(1,1,is),this.blurA=new n(1,1,is),this.blurB=new n(1,1,is),os(this.capture),os(this.blurA),os(this.blurB),this.blurCamera.matrixWorldAutoUpdate=!1,this.blurMaterial=new b({uniforms:{tDiffuse:{value:this.capture.texture},direction:{value:new O(1,0)},resolution:{value:new O(1,1)}},vertexShader:ds,fragmentShader:fs,depthTest:!1,depthWrite:!1,blending:0,toneMapped:!1}),this.geometry=as();let e=new P(this.geometry,this.blurMaterial);e.frustumCulled=!1,this.blurScene.add(e)}get texture(){return this.blurB.texture}captureAndBlur(e,t,n){if(this.disposed||t.children.length===0)return;let r=e.getContext(),i=U(r),a=e.getRenderTarget(),o=e.autoClear,s=e.getClearAlpha();e.getClearColor(this.clearColor),this.resize(e),r.disable(r.SCISSOR_TEST),e.autoClear=!0,e.setClearColor(0,0),e.setRenderTarget(this.capture),e.clear(),e.render(t,n),this.blur(e,this.capture.texture,this.blurA,this.horizontal),this.blur(e,this.blurA.texture,this.blurB,this.vertical),e.setRenderTarget(a),e.autoClear=o,e.setClearColor(this.clearColor,s),at(r,i)}resize(e){let t=e.domElement,n=Math.max(1,Math.floor(t.width*.85)),r=Math.max(1,Math.floor(t.height*.85));(n!==this.width||r!==this.height)&&(this.width=n,this.height=r,this.capture.setSize(n,r),this.blurA.setSize(n,r),this.blurB.setSize(n,r),os(this.capture),os(this.blurA),os(this.blurB),this.blurMaterial.uniforms.resolution.value.set(n,r))}blur(e,t,n,r){this.blurMaterial.uniforms.tDiffuse.value=t,this.blurMaterial.uniforms.direction.value.copy(r),e.setRenderTarget(n),e.clear(),e.render(this.blurScene,this.blurCamera)}dispose(){this.disposed||(this.disposed=!0,this.capture.dispose(),this.blurA.dispose(),this.blurB.dispose(),this.blurMaterial.dispose(),this.geometry.dispose())}};function ms(e,t){let n=e.levels,r=e.values;if(!n.length||n.length!==r.length)return 0;let i=Math.min(100,Math.max(0,t));if(i<=n[0])return r[0];let a=n.length-1;if(i>=n[a])return r[a];for(let e=1;e<n.length;e+=1){let t=n[e];if(i<=t){let a=n[e-1],o=t-a,s=o===0?0:(i-a)/o;return r[e-1]+s*(r[e]-r[e-1])}}return r[a]}function hs(e){let t=Math.max(1,Math.round(e)),n=1,r=t,i=t;for(let e=1;e<=t;e+=1){if(t%e!==0)continue;let a=t/e,o=Math.abs(e-a);o<i&&(i=o,n=e,r=a)}if(n===1&&t>1){let e=Math.ceil(Math.sqrt(t));return{columns:e,rows:e}}return{columns:n,rows:r}}function gs(e){let{columns:t,rows:n}=hs(e);return t*n}function _s(e,t){let{columns:n,rows:r}=hs(t),i=n*r,a=(Math.round(e)%i+i)%i,o=a%n,s=Math.floor(a/n);return[(o+.5)/n,(s+.5)/r]}function vs(e){let t=e.trim().replace(`#`,``),n=t.length===3||t.length===4?t.split(``).map(e=>e+e).join(``):t;if(n.length!==6&&n.length!==8)return[1,1,1,1];let r=Number.parseInt(n.slice(0,6),16),i=n.length===8?Number.parseInt(n.slice(6,8),16)/255:1;return!Number.isFinite(r)||!Number.isFinite(i)?[1,1,1,1]:[(r>>16&255)/255,(r>>8&255)/255,(r&255)/255,Math.min(1,Math.max(0,i))]}var ys=2*Math.sin(Math.PI/3),bs=1.5;function xs(e,t,n){let r=t/n/bs,i=Math.round(r),a=e/n/ys-(i&1)/2,o=Math.round(a),s=r-i;if(Math.abs(s)*3>1){let e=a-o,t=o+(a<o?-.5:.5),n=i+(r<i?-1:1),c=a-t,l=r-n,u=ys*ys,d=bs*bs;e*e*u+s*s*d>c*c*u+l*l*d&&(o=t+(i&1?.5:-.5),i=n)}return[o+0,i+0]}function Ss(e,t,n){return[(e+(t&1?.5:0))*n*ys,t*n*bs]}function Cs(e,t,n){let r=e.length,i=t.length,a=new Int32Array(i*r),o=new Int32Array(i*r),s=1/0,c=-1/0,l=1/0,u=-1/0;for(let d=0;d<i;d+=1)for(let i=0;i<r;i+=1){let[f,p]=xs(e[i],t[d],n),m=d*r+i;a[m]=f,o[m]=p,f<s&&(s=f),f>c&&(c=f),p<l&&(l=p),p>u&&(u=p)}if(i*r===0)return{radius:n,width:0,height:0,iMin:0,jMin:0,cellToTexel:new Int32Array,counts:new Uint32Array};let d=c-s+1,f=u-l+1,p=new Int32Array(i*r),m=new Uint32Array(d*f);for(let e=0;e<i*r;e+=1){let t=(o[e]-l)*d+(a[e]-s);p[e]=t,m[t]+=1}return{radius:n,width:d,height:f,iMin:s,jMin:l,cellToTexel:p,counts:m}}function ws(e,t,n,r){let i=e.cellToTexel.length,a=e.width*e.height,o=new Float32Array(n*a*r);for(let s=0;s<n;s+=1){let n=s*i*r,c=s*a*r;for(let a=0;a<i;a+=1){let i=e.cellToTexel[a];for(let e=0;e<r;e+=1)o[c+i*r+e]+=t[n+a*r+e]}for(let t=0;t<a;t+=1){let n=e.counts[t];if(n!==0)for(let e=0;e<r;e+=1)o[c+t*r+e]/=n}}return o}var Ts=15360;function Es(e){return e===`particles`}function Ds(e,t){if(!Es(t.view??`particles`))return e;let n=Math.max(1,Math.round(t.particlesPerCell));return e*(t.placement===`locked`?gs(n):n)}function Os(e){let t=e;return{levels:Array.isArray(t?.levels)?t.levels.map(Number):[],values:Array.isArray(t?.values)?t.values.map(Number):[]}}async function ks(e){let t=await fetch(Cr(e));if(!t.ok)throw Error(`Dust storm header failed (${t.status})`);let n=await t.json(),r=n.binary.startsWith(`/`)?n.binary:new URL(n.binary,new URL(e,location.origin)).pathname,i=await fetch(Cr(r));if(!i.ok)throw Error(`Dust storm frames failed (${i.status})`);let a=await i.arrayBuffer(),o=n.rows*n.cols,s=n.frames*o*5*2;if(a.byteLength!==s)throw Error(`Dust storm binary is ${a.byteLength} bytes, expected ${s}`);let c=new Uint16Array(a),l=new Uint16Array(n.frames*o*4),u=new Uint16Array(n.frames*o*4);for(let e=0;e<n.frames*o;e+=1){let t=e*5,n=e*4;l[n]=c[t],l[n+1]=c[t+1],l[n+2]=c[t+2],l[n+3]=Ts,u[n]=c[t+3],u[n+1]=c[t+4],u[n+3]=Ts}return{rows:n.rows,cols:n.cols,frameCount:n.frames,lats:Float64Array.from(n.lats),lons:Float64Array.from(n.lons),timestamps:n.timestamps,bounds:n.bounds,percentiles:{pm10:Os(n.percentiles.pm10),pm25:Os(n.percentiles.pm25),coarse:Os(n.percentiles.coarse)},fieldRgba:l,windRgba:u}}function As(e,t){let{bounds:n}=e;return t((n.west+n.east)*.5,(n.south+n.north)*.5)}function js(e,t){return As(e,t)}function Ms(e){let t=e.length,n=new Float64Array(t+1);if(t===1)return n[0]=e[0]-.5,n[1]=e[0]+.5,n;n[0]=e[0]-(e[1]-e[0])*.5;for(let r=1;r<t;r+=1)n[r]=(e[r-1]+e[r])*.5;return n[t]=e[t-1]+(e[t-1]-e[t-2])*.5,n}function Ns(e,t){let n=new Float64Array(e.cols),r=new Float64Array(e.rows),i=e.lats[e.rows>>1]??t.lat,a=e.lons[e.cols>>1]??t.lng;for(let r=0;r<e.cols;r+=1)n[r]=pn(t,e.lons[r],i).x;for(let n=0;n<e.rows;n+=1)r[n]=pn(t,a,e.lats[n]).z;return{xs:n,zs:r}}function Ps(e){let t=Math.sin(e*127.1)*43758.5453;return t-Math.floor(t)}function Fs(e,n,r,i){let a=Math.max(1,Math.round(r)),o=i===`locked`,s=o?gs(a):a,{xs:c,zs:l}=Ns(e,n),u=Ms(c),d=Ms(l),f=e.rows*e.cols*s,p=new Float32Array(f*3),m=new Float32Array(f*2),h=new Float32Array(f),g=Math.max(1,e.cols-1),_=Math.max(1,e.rows-1),v=0;for(let t=0;t<e.rows;t+=1){let n=d[t],r=d[t+1];for(let i=0;i<e.cols;i+=1){let e=u[i],c=u[i+1];for(let l=0;l<s;l+=1){let s=Ps(v+1.7),u=o?_s(l,a):null,d=u?u[0]:Ps(v*1.13+4.2),f=u?u[1]:Ps(v*2.91+8.6);p[v*3]=e+d*(c-e),p[v*3+1]=0,p[v*3+2]=n+f*(r-n),m[v*2]=(i+d-.5)/g,m[v*2+1]=(t+f-.5)/_,h[v]=s,v+=1}}}let y=new t;return y.setAttribute(`position`,new x(p,3)),y.setAttribute(`uv`,new x(m,2)),y.setAttribute(`aSeed`,new x(h,1)),y.computeBoundingSphere(),y}function Is(e){return e?new ne(1,1,1).translate(0,.5,0):new de(1,1).rotateX(-Math.PI/2)}function Ls(e){let n=[];for(let e=0;e<6;e+=1){let t=e*Math.PI/3;n.push([Math.sin(t),-Math.cos(t)])}let r=[],i=(e,t,n)=>{r.push(...e,...t,...n)},a=n.map(([t,n])=>[t,+!!e,n]),o=n.map(([e,t])=>[e,0,t]);for(let e=1;e<5;e+=1)i(a[0],a[e+1],a[e]);if(e){for(let e=1;e<5;e+=1)i(o[0],o[e],o[e+1]);for(let e=0;e<6;e+=1){let t=(e+1)%6;i(o[e],a[e],a[t]),i(o[e],a[t],o[t])}}let s=new t;return s.setAttribute(`position`,new D(r,3)),s.computeVertexNormals(),s}function Rs(e,t,n,r){let i=new I;return i.index=e.index,i.setAttribute(`position`,e.getAttribute(`position`)),i.setAttribute(`normal`,e.getAttribute(`normal`)),i.setAttribute(`aCenter`,new j(t,2)),i.setAttribute(`aSize`,new j(n,2)),i.setAttribute(`aCellUv`,new j(r,2)),i.instanceCount=t.length/2,i}function zs(e,t,n){let{xs:r,zs:i}=Ns(e,t),a=Ms(r),o=Ms(i),s=e.rows*e.cols,c=new Float32Array(s*2),l=new Float32Array(s*2),u=new Float32Array(s*2),d=0;for(let t=0;t<e.rows;t+=1){let n=e.rows===1?0:t/(e.rows-1),r=o[t],i=o[t+1];for(let t=0;t<e.cols;t+=1){let o=a[t],s=a[t+1];c[d*2]=(o+s)*.5,c[d*2+1]=(r+i)*.5,l[d*2]=s-o,l[d*2+1]=i-r,u[d*2]=e.cols===1?0:t/(e.cols-1),u[d*2+1]=n,d+=1}}return Rs(Is(n),c,l,u)}function Bs(e,t){return Math.max(1,t)*Xs(e)}var Vs=new WeakMap;function Hs(e){let t=Vs.get(e);if(t)return t;let n=new Float32Array(e.fieldRgba.length);for(let t=0;t<n.length;t+=1)n[t]=m.fromHalfFloat(e.fieldRgba[t]);return Vs.set(e,n),n}function Us(e,t,n){let{xs:r,zs:i}=Ns(e,t),a=Cs(r,i,n),o=ws(a,Hs(e),e.frameCount,4),s=new Uint16Array(o.length);for(let e=0;e<o.length;e+=1)s[e]=m.toHalfFloat(o[e]);return{layout:a,texture:Js(s,Math.max(1,a.width),Math.max(1,a.height),e.frameCount)}}function Ws(e,t){let n=0;for(let t=0;t<e.counts.length;t+=1)e.counts[t]>0&&(n+=1);let r=new Float32Array(n*2),i=new Float32Array(n*2),a=new Float32Array(n*2),o=Math.max(1,e.width-1),s=Math.max(1,e.height-1),c=0;for(let t=0;t<e.height;t+=1)for(let n=0;n<e.width;n+=1){if(e.counts[t*e.width+n]===0)continue;let[l,u]=Ss(n+e.iMin,t+e.jMin,e.radius);r[c*2]=l,r[c*2+1]=u,i[c*2]=e.radius,i[c*2+1]=e.radius,a[c*2]=e.width===1?0:n/o,a[c*2+1]=e.height===1?0:t/s,c+=1}return Rs(Ls(t),r,i,a)}function Gs(e,t){return{...e,uField:{value:t.texture},uCols:{value:Math.max(1,t.layout.width)},uRows:{value:Math.max(1,t.layout.height)}}}function Ks(e,n){let{xs:r,zs:i}=Ns(e,n),a=Ms(r),o=Ms(i),s=e.cols+1,c=e.rows+1,l=new Float32Array(s*c*3),u=new Float32Array(s*c*2),d=Math.max(1,e.cols-1),f=Math.max(1,e.rows-1),p=0;for(let e=0;e<c;e+=1){let t=(e-.5)/f;for(let n=0;n<s;n+=1){let r=(n-.5)/d;l[p*3]=a[n],l[p*3+1]=0,l[p*3+2]=o[e],u[p*2]=r,u[p*2+1]=t,p+=1}}let m=new Uint32Array(e.rows*e.cols*6),h=0;for(let t=0;t<e.rows;t+=1)for(let n=0;n<e.cols;n+=1){let e=t*s+n;m[h]=e,m[h+1]=e+1,m[h+2]=e+1+s,m[h+3]=e,m[h+4]=e+1+s,m[h+5]=e+s,h+=6}let g=new t;return g.setAttribute(`position`,new x(l,3)),g.setAttribute(`uv`,new x(u,2)),g.setIndex(new x(m,1)),g.computeBoundingSphere(),g}function qs(){let e=new v(new Uint8Array([0,0,0,0]),1,1);return e.colorSpace=``,e.needsUpdate=!0,e}function Js(e,t,n,r){let i=new d(e,t,n,r);return i.format=N,i.type=c,i.magFilter=E,i.minFilter=E,i.wrapS=L,i.wrapT=L,i.generateMipmaps=!1,i.colorSpace=``,i.needsUpdate=!0,i}function Ys(e){return{fieldTex:Js(e.fieldRgba,e.cols,e.rows,e.frameCount),windTex:Js(e.windRgba,e.cols,e.rows,e.frameCount)}}function Xs(e){let t=Math.max(0,Math.min(e.rows-2,e.rows>>1)),n=Math.max(0,Math.min(e.cols-2,e.cols>>1)),r=e.lats[t]??0,i=e.rows>1?Math.abs((e.lats[t+1]??r)-r):0,a=e.lons[n]??0,o=e.cols>1?Math.abs((e.lons[n+1]??a)-a):0,s=i*111320,c=o*111320*Math.cos(r*Math.PI/180);return Math.max(s,c,1)}function Zs(e,t){let{xs:n,zs:r}=Ns(e,t),i=n.length>1?(n[n.length-1]-n[0])/(n.length-1):1,a=r.length>1?(r[r.length-1]-r[0])/(r.length-1):1;return new O(i,a)}function Qs(e,t,n,r){return{uField:{value:t},uWind:{value:n},uFrameA:{value:0},uFrameB:{value:0},uFrameMix:{value:0},uRows:{value:e.rows},uCols:{value:e.cols},uSignal:{value:0},uNormMode:{value:0},uClipLow:{value:0},uClipHigh:{value:1},uHeightExponent:{value:.65},uMaxHeight:{value:28e3},uTurbulence:{value:.22},uWindAmplitude:{value:450},uWindFrom:{value:1},uLocked:{value:0},uTime:{value:0},uFlat:{value:0},uBlurCells:{value:1.5},uPointSize:{value:2400},uCellMeters:{value:Xs(e)},uMaxPointPixels:{value:28},uViewport:{value:new O(1,1)},uOpacity:{value:.72},uSizeFromIntensity:{value:.65},uOpacityFromIntensity:{value:.85},uOpacityExponent:{value:.8},uGroundOffset:{value:40},uColor0:{value:new _(.96,.89,.77,1)},uColor1:{value:new _(.89,.63,.29,1)},uColor2:{value:new _(.88,.42,.11,1)},uColor3:{value:new _(.48,.2,.07,1)},uSoftField:{value:qs()},uFrost:{value:qs()},uReadFrost:{value:0},uPattern:{value:0},uPatternSpacing:{value:8},uPatternStroke:{value:3},uPatternMeters:{value:1},uCoverage:{value:1},uColumnHeight:{value:0},uCellStep:{value:Zs(e,r)},uContourOn:{value:0},uContourLog:{value:1},uContourStep:{value:5},uContourMajor:{value:5},uContourWidth:{value:1.5},uContourStyle:{value:0},uContourColor:{value:new _(1,1,1,.8)},uContourOpacity:{value:.7},uContourLinesOnly:{value:0}}}function $s(e){return new b({uniforms:e,vertexShader:Go,fragmentShader:Ko,transparent:!0,depthWrite:!1,depthTest:!0,toneMapped:!1})}function ec(e){return new b({uniforms:e,vertexShader:Jo,fragmentShader:Zo,transparent:!0,depthWrite:!1,depthTest:!0,side:2,toneMapped:!1})}function tc(e,t){e.depthWrite=t}function nc(e){return new b({uniforms:e,vertexShader:Qo,fragmentShader:$o,transparent:!0,depthWrite:!0,depthTest:!0,side:2,toneMapped:!1})}function rc(e){return new b({uniforms:e,vertexShader:es,fragmentShader:ts,transparent:!0,depthWrite:!1,depthTest:!0,side:2,toneMapped:!1})}function ic(e,t,n,r,i,a,o,s,c=1){let l=Math.max(1,t.frameCount),u=(r%l+l)%l,d=Math.floor(u)%l,f=u-Math.floor(u),p=f<1e-4?d:(d+1)%l,m=t.percentiles[n.signal]??t.percentiles.pm10,h=ms(m,n.lowerPercentile),g=Math.max(ms(m,n.upperPercentile),h+.01);e.uFrameA.value=d,e.uFrameB.value=p,e.uFrameMix.value=p===d?0:f,e.uSignal.value=n.signal===`coarse`?2:+(n.signal===`pm25`),e.uNormMode.value=+(n.normalization===`log`),e.uClipLow.value=h,e.uClipHigh.value=g,e.uHeightExponent.value=n.heightExponent,e.uMaxHeight.value=n.maxHeightMeters,e.uTurbulence.value=n.turbulence,e.uWindAmplitude.value=n.windAmplitude,e.uWindFrom.value=+(n.windConvention===`from`),e.uLocked.value=+(n.placement===`locked`),e.uTime.value=i,e.uFlat.value=+(n.particlesExtruded===!1),e.uBlurCells.value=n.blurCells,e.uPointSize.value=n.pointSizeMeters,e.uMaxPointPixels.value=n.maxPointPixels,e.uViewport.value.set(a,o),e.uOpacity.value=n.opacity,e.uSizeFromIntensity.value=n.sizeFromIntensity,e.uOpacityFromIntensity.value=n.opacityFromIntensity,e.uOpacityExponent.value=n.opacityExponent,e.uColor0.value.set(...vs(n.colorLow)),e.uColor1.value.set(...vs(n.colorMid)),e.uColor2.value.set(...vs(n.colorHigh)),e.uColor3.value.set(...vs(n.colorExtreme)),e.uPattern.value=sc(n.pattern),e.uPatternSpacing.value=n.patternSpacing,e.uPatternStroke.value=n.patternStroke,e.uPatternMeters.value=Number.isFinite(s)&&s>0?s:1,e.uCoverage.value=n.coverage??1,e.uColumnHeight.value=n.heatmapExtruded?n.heatmapHeightMeters:0;let _=n.view===`soft`&&n.contourEnabled;e.uContourOn.value=+!!_,e.uContourLog.value=n.contourSpacing===`linear`?0:1,e.uContourStep.value=n.contourStep,e.uContourMajor.value=n.contourMajorEvery,e.uContourWidth.value=n.contourWidth*(Number.isFinite(c)&&c>0?c:1),e.uContourStyle.value=ac[n.contourStyle]??0,e.uContourColor.value.set(...vs(n.contourColor)),e.uContourOpacity.value=n.contourOpacity,e.uContourLinesOnly.value=+!!n.contourLinesOnly}var ac={auto:0,darker:1,lighter:2,custom:3},oc={solid:0,diagonal:1,plus:2,x:3,circle:4,dot:5};function sc(e){return oc[e]??0}function cc(e,t){if(!e.timestamps.length)return``;let n=e.frameCount,r=(t%n+n)%n,i=Math.floor(r)%e.timestamps.length;return e.timestamps[i]??``}var lc=`building`;function uc(e){return Math.log(Math.tan(Math.PI/4+Math.max(-85.05112878,Math.min(85.05112878,e))*Math.PI/360))}function dc(e,t,n){let r=(t-e.west)/(e.east-e.west),i=(uc(n)-uc(e.south))/(uc(e.north)-uc(e.south));return[r*e.cols,i*e.rows]}function fc(e,t,n=new Float32Array(e.cols*e.rows)){return mc(e,t,(e,t)=>{t>n[e]&&(n[e]=t)}),n}function pc(e,t,n,r=4,i=new Uint8Array(e.cols*r*e.rows*r*2)){let a={...e,cols:e.cols*r,rows:e.rows*r};mc(a,t,e=>{i[e*2]=255});let o=a.cols;for(let t=0;t<e.rows;t+=1)for(let a=0;a<e.cols;a+=1)if(n[t*e.cols+a]>0)for(let e=0;e<r;e+=1){let n=((t*r+e)*o+a*r)*2+1;for(let e=0;e<r;e+=1)i[n+e*2]=255}return i}function mc(e,t,n){let r=[];for(let i of t){if(!(i.height>0))continue;let t=i.rings.filter(e=>e.length>=3).map(t=>t.map(([t,n])=>dc(e,t,n)));if(t.length===0)continue;let a=1/0,o=-1/0;for(let e of t)for(let[,t]of e)a=Math.min(a,t),o=Math.max(o,t);let s=Math.max(0,Math.ceil(a-.5)),c=Math.min(e.rows-1,Math.floor(o-.5));for(let a=s;a<=c;a+=1){let o=a+.5;r.length=0;for(let e of t)for(let t=0,n=e.length-1;t<e.length;n=t,t+=1){let[i,a]=e[t],[s,c]=e[n];a>o!=c>o&&r.push(i+(o-a)/(c-a)*(s-i))}r.sort((e,t)=>e-t);for(let t=0;t+1<r.length;t+=2){let o=Math.max(0,Math.ceil(r[t]-.5)),s=Math.min(e.cols-1,Math.floor(r[t+1]-.5)),c=a*e.cols;for(let e=o;e<=s;e+=1)n(c+e,i.height)}}}}function hc(e){let t=e.getStyle(),n=new Set,r=[];for(let e of t?.layers??[]){let t=`source-layer`in e&&typeof e[`source-layer`]==`string`?e[`source-layer`]:void 0;t===lc&&`source`in e&&typeof e.source==`string`&&(n.has(e.source)||(n.add(e.source),r.push({source:e.source,sourceLayer:t})))}return r.length===0&&t?.sources?.composite&&r.push({source:`composite`,sourceLayer:lc}),r}function gc(e){let t=e?.height??e?.render_height,n=typeof t==`number`?t:Number(t);return Number.isFinite(n)&&n>0?n:0}function _c(e,t,n){if(!(!e||t<=0)){if(e.type===`Polygon`)n.push({rings:e.coordinates,height:t});else if(e.type===`MultiPolygon`)for(let r of e.coordinates)n.push({rings:r,height:t})}}function vc(e){let t=[];for(let n of hc(e)){let r=[];try{r=e.querySourceFeatures(n.source,{sourceLayer:n.sourceLayer})}catch{continue}for(let e of r)_c(e.geometry,gc(e.properties),t)}return t}var yc={storm:{colorLow:Ot.colorLow,colorMid:Ot.colorMid,colorHigh:Ot.colorHigh,colorExtreme:Ot.colorExtreme},"yellow-red":{colorLow:`#ffffb2`,colorMid:`#fecc5c`,colorHigh:`#f03b20`,colorExtreme:`#bd0026`},inferno:{colorLow:`#2a0b54`,colorMid:`#9c2964`,colorHigh:`#ed6925`,colorExtreme:`#fcffa4`},magma:{colorLow:`#2c115f`,colorMid:`#b5367a`,colorHigh:`#fb8761`,colorExtreme:`#fcfdbf`},viridis:{colorLow:`#440154`,colorMid:`#31688e`,colorHigh:`#35b779`,colorExtreme:`#fde725`},turbo:{colorLow:`#466be3`,colorMid:`#2ef19c`,colorHigh:`#fb8022`,colorExtreme:`#900c00`},blues:{colorLow:`#eff3ff`,colorMid:`#9ecae1`,colorHigh:`#3182bd`,colorExtreme:`#08519c`},flood:{colorLow:`#bfe9f2`,colorMid:`#3fb2d8`,colorHigh:`#1f5fae`,colorExtreme:`#1b1f6b`}};function bc(e){return Object.hasOwn(yc,e)?yc[e]:null}var xc=`
uniform sampler2D uGrid;
uniform sampler2D uBuildings;
uniform sampler2D uSimState;
uniform float uCols;
uniform float uRows;
uniform float uCellMeters;
uniform float uSource;
uniform float uLevel;
uniform float uClassScale;
uniform vec3 uClassDepths;
uniform float uHarborRest;
uniform float uFlatRest;
uniform float uShowHarbor;
uniform float uTerrain;
uniform float uExaggeration;
uniform sampler2D uDisplay;
uniform float uUseDisplay;
/** Depth over which water fades in above FLOOD_DRY. */
uniform float uShallowFade;
/** Footprints at uBuildingMaskScale pixels per cell: r inside, g authoritative cell. */
uniform sampler2D uBuildingMask;
uniform float uBuildingMaskOn;
uniform float uBuildingMaskScale;

const float FLOOD_DRY = 0.02;
/** Depth above FLOOD_DRY over which a cell ramps from dry to fully wet. */
const float FLOOD_WET_RAMP = 0.04;
/** Coverage level the drawn shoreline follows; a lone wet cell blurs to 0.25. */
const float FLOOD_EDGE = 0.35;

ivec2 floodClampCell(ivec2 c) {
  return clamp(c, ivec2(0), ivec2(int(uCols) - 1, int(uRows) - 1));
}

float floodClassOf(float code) {
  return mod(floor((code + 0.5) / uClassScale), 4.0);
}

/** x depth, y water surface (NAVD88), z open water, w roof height. */
vec4 floodCell(ivec2 c) {
  c = floodClampCell(c);
  vec4 g = texelFetch(uGrid, c, 0);
  float harbor = mod(floor(g.a + 0.5), 2.0);
  float depth = 0.0;
  if (uSource > 1.5) {
    depth = texelFetch(uSimState, c, 0).r;
  } else if (uSource > 0.5) {
    if (harbor > 0.5) {
      depth = max(uHarborRest - g.r, 0.0);
    } else {
      float cls = floodClassOf(g.a);
      depth = cls < 0.5 ? 0.0 : (cls < 1.5 ? uClassDepths.x : (cls < 2.5 ? uClassDepths.y : uClassDepths.z));
    }
  } else if (uLevel >= g.g) {
    depth = max(uLevel - g.r, 0.0);
  }
  if (harbor > 0.5 && uShowHarbor < 0.5) depth = 0.0;
  return vec4(depth, g.r + depth, harbor, texelFetch(uBuildings, c, 0).r);
}

/** Smoothed wet coverage of a cell from the display pass. */
float floodCoverage(ivec2 c) {
  return texelFetch(uDisplay, floodClampCell(c), 0).r;
}

/** 1 where the footprint mask, not the grid, decides this cell's wall position. */
float floodMaskAuthority(ivec2 c) {
  if (uBuildingMaskOn < 0.5) return 0.0;
  ivec2 p = floodClampCell(c) * int(uBuildingMaskScale) + ivec2(int(uBuildingMaskScale) / 2);
  return texelFetch(uBuildingMask, p, 0).g;
}

/** Sim flow in local x/z. The sim stores east and north; local z points south. */
vec2 floodFlow(ivec2 c) {
  if (uSource < 1.5) return vec2(0.0);
  vec2 eastNorth = texelFetch(uSimState, floodClampCell(c), 0).gb;
  return vec2(eastNorth.x, -eastNorth.y);
}

struct FloodSample {
  float depth;
  float height;
  float harbor;
  /** Bilinear building presence: 0 street, 1 inside a footprint. */
  float building;
  /** Smoothed wet coverage; the shoreline is drawn where it crosses FLOOD_EDGE. */
  float coverage;
  /** Bilinear weight of wet cells; 0 where no wet cell reaches. */
  float wet;
  vec2 flow;
};

/**
 * Fades water out where the wet weight runs to zero. The water level is
 * normalized over wet cells, so without this the reach of a barely wet cell
 * ends in a hard cell-sized rectangle.
 */
float floodWetFade(float wet) {
  return smoothstep(0.0, 0.2, wet);
}

/**
 * Shoreline-aware sample over the four cells around uv. Blending depth directly
 * pins the edge to the dry cells and stair-steps it along the 4 m grid, so the
 * water level is taken from wet cells only and carried flat over dry ones, and
 * depth is that level minus bilinear ground. The edge then lands where water
 * meets ground between cells. Roof cells get a mirrored ground that puts the
 * wall halfway between cell centers, unless the footprint mask is
 * authoritative there: then the water carries under the cell and the 1 m
 * footprint decides where it stops.
 *
 * Outline fields (coverage, building) use smoothstep-eased weights, as the oil
 * slick's field does; plain bilinear contours kink at 45 degrees on the grid.
 */
FloodSample floodSample(vec2 uv) {
  vec2 p = uv * vec2(uCols, uRows) - 0.5;
  vec2 b = floor(p);
  vec2 f = p - b;
  ivec2 c = ivec2(b);
  vec4 a = floodCell(c);
  vec4 bx = floodCell(c + ivec2(1, 0));
  vec4 by = floodCell(c + ivec2(0, 1));
  vec4 bxy = floodCell(c + ivec2(1, 1));
  vec4 w = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
  vec4 depth4 = vec4(a.x, bx.x, by.x, bxy.x);
  vec4 wse4 = vec4(a.y, bx.y, by.y, bxy.y);
  vec4 ground4 = wse4 - depth4;
  vec4 roof4 = step(0.5, vec4(a.w, bx.w, by.w, bxy.w));
  vec4 auth4 = roof4 * vec4(floodMaskAuthority(c), floodMaskAuthority(c + ivec2(1, 0)),
    floodMaskAuthority(c + ivec2(0, 1)), floodMaskAuthority(c + ivec2(1, 1)));
  vec4 gridWall4 = roof4 * (1.0 - auth4);
  vec4 wet = smoothstep(FLOOD_DRY, FLOOD_DRY + FLOOD_WET_RAMP, depth4) * (1.0 - roof4);
  vec4 wetW = w * wet;
  float wetWeight = wetW.x + wetW.y + wetW.z + wetW.w;
  vec2 fe = f * f * (3.0 - 2.0 * f);
  vec4 we = vec4((1.0 - fe.x) * (1.0 - fe.y), fe.x * (1.0 - fe.y), (1.0 - fe.x) * fe.y, fe.x * fe.y);

  FloodSample s;
  s.harbor = dot(w, vec4(a.z, bx.z, by.z, bxy.z));
  float footprint = uBuildingMaskOn > 0.5 ? texture2D(uBuildingMask, uv).r : 0.0;
  s.building = max(dot(we, gridWall4), footprint);
  s.coverage = uUseDisplay > 0.5
    ? dot(we, vec4(floodCoverage(c), floodCoverage(c + ivec2(1, 0)),
        floodCoverage(c + ivec2(0, 1)), floodCoverage(c + ivec2(1, 1))))
    : 1.0;
  s.wet = wetWeight;
  if (wetWeight < 1e-5) {
    s.depth = 0.0;
    s.height = uTerrain > 0.5 ? dot(w, ground4) * uExaggeration : 0.0;
  } else {
    float wse = dot(wetW, wse4) / wetWeight;
    float wetDepth = dot(wetW, depth4) / wetWeight;
    ground4 = mix(ground4, vec4(wse + max(wetDepth, FLOOD_DRY)), gridWall4);
    ground4 = mix(ground4, vec4(wse - wetDepth), auth4);
    float ground = dot(w, ground4);
    s.depth = max(wse - ground, 0.0);
    if (uTerrain > 0.5) {
      s.height = (ground + s.depth) * uExaggeration;
    } else {
      float harborHeight = s.depth > FLOOD_DRY ? max(wse - uFlatRest, 0.0) : 0.0;
      s.height = mix(s.depth, harborHeight, s.harbor);
    }
  }
  s.flow = mix(
    mix(floodFlow(c), floodFlow(c + ivec2(1, 0)), f.x),
    mix(floodFlow(c + ivec2(0, 1)), floodFlow(c + ivec2(1, 1)), f.x),
    f.y);
  return s;
}

ivec2 floodNearestCell(vec2 uv) {
  return floodClampCell(ivec2(floor(uv * vec2(uCols, uRows))));
}
`,Sc=`
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Cc=`
uniform float uSmoothing;
uniform sampler2D uPrevCoverage;
/** Share of this frame's coverage mixed over the previous one; 1 is no easing. */
uniform float uBlend;

${xc}

// A ramp, not a step: shallow sim water ripples by a centimeter between
// steps, and a hard cutoff flips whole cells wet and dry every frame.
float floodWetness(float depth) {
  return smoothstep(0.01, 0.06, depth);
}

void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  vec4 self = floodCell(c);
  bool roof = self.w > 0.5;
  float selfWet = roof ? 0.0 : floodWetness(self.x);
  const float K[3] = float[3](1.0, 2.0, 1.0);
  float sum = 0.0;
  float weight = 0.0;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec4 n = floodCell(c + ivec2(dx, dy));
      if (n.w > 0.5) continue;
      float w = K[dx + 1] * K[dy + 1];
      sum += w * floodWetness(n.x);
      weight += w;
    }
  }
  float blurred = weight > 0.0 ? sum / weight : selfWet;
  float coverage = roof ? blurred : mix(selfWet, blurred, uSmoothing);
  float previous = texelFetch(uPrevCoverage, c, 0).r;
  gl_FragColor = vec4(mix(previous, coverage, uBlend), 0.0, 0.0, 1.0);
}
`,wc=`
/** 0 outside the smoothed shoreline, 1 inside, anti-aliased over about a pixel. */
float floodEdgeMask(float coverage) {
  if (uUseDisplay < 0.5) return 1.0;
  float aa = max(fwidth(coverage), 1e-4);
  return smoothstep(FLOOD_EDGE - aa, FLOOD_EDGE + aa, coverage);
}

/** 1 in the street, 0 inside a building, anti-aliased at the wall. */
float floodOpenMask(float building) {
  float aa = max(fwidth(building), 1e-4);
  return 1.0 - smoothstep(0.5 - aa, 0.5 + aa, building);
}
`,Tc=`
varying vec2 vUv;
varying vec3 vLocal;

${xc}

void main() {
  vUv = uv;
  FloodSample s = floodSample(uv);
#ifdef FLOOD_HEATMAP
  float y = uTerrain > 0.5 ? s.height + 0.15 : 0.35;
#else
  float y = s.height + 0.03;
#endif
  vec3 pos = vec3(position.x, y, position.z);
  vLocal = pos;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`,Ec=`
uniform float uHeatmapAlpha;
uniform float uHeatmapOpacity;
uniform float uMaxDepth;
uniform float uBands;
uniform float uBandStep;
uniform vec3 uClassColor1;
uniform vec3 uClassColor2;
uniform vec3 uClassColor3;
varying vec2 vUv;
varying vec3 vLocal;

${xc}

uniform vec4 uColor0;
uniform vec4 uColor1;
uniform vec4 uColor2;
uniform vec4 uColor3;

vec3 floodRamp(float t) {
  t = clamp(t, 0.0, 1.0);
  if (t < 0.3333) return mix(uColor0.rgb, uColor1.rgb, t / 0.3333);
  if (t < 0.6667) return mix(uColor1.rgb, uColor2.rgb, (t - 0.3333) / 0.3333);
  return mix(uColor2.rgb, uColor3.rgb, (t - 0.6667) / 0.3333);
}

${wc}

void main() {
  if (uHeatmapAlpha < 0.001) discard;
  FloodSample s = floodSample(vUv);
  if (s.harbor > 0.5) discard;
  float edge = floodEdgeMask(s.coverage) * floodOpenMask(s.building);
  if (edge <= 0.0) discard;
  float depth = s.depth;
  if (depth < FLOOD_DRY) discard;
  ivec2 cell = floodNearestCell(vUv);
  vec3 color;
  if (uSource > 0.5 && uSource < 1.5) {
    float cls = floodClassOf(texelFetch(uGrid, cell, 0).a);
    color = cls < 1.5 ? uClassColor1 : (cls < 2.5 ? uClassColor2 : uClassColor3);
  } else {
    float shown = uBands > 0.5 ? (floor(depth / uBandStep) + 0.5) * uBandStep : depth;
    color = floodRamp(shown / max(uMaxDepth, 0.01));
  }
  if (uBands > 0.5 && uSource != 1.0) {
    float index = depth / max(uBandStep, 0.01);
    float fw = max(fwidth(index), 0.0001);
    float line = 1.0 - smoothstep(0.6, 1.6, abs(fract(index + 0.5) - 0.5) / fw);
    color = mix(color, color * 0.4, line * 0.85);
  }
  float alpha = uHeatmapOpacity * uHeatmapAlpha * edge * floodWetFade(s.wet) * smoothstep(FLOOD_DRY, FLOOD_DRY + uShallowFade, depth);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
}
`,Dc=`
uniform float uSurfaceAlpha;
uniform float uSurfaceOpacity;
uniform vec3 uShallowColor;
uniform vec3 uDeepColor;
uniform float uAbsorption;
uniform float uWaveStrength;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uCameraPos;
uniform float uFlowScale;
varying vec2 vUv;
varying vec3 vLocal;

${xc}
${wc}

float floodHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float floodNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(floodHash(i), floodHash(i + vec2(1.0, 0.0)), u.x),
    mix(floodHash(i + vec2(0.0, 1.0)), floodHash(i + vec2(1.0, 1.0)), u.x),
    u.y);
}

/** Slope of a few crossing wave trains, in local meters. */
vec2 floodWaveSlope(vec2 p, float t) {
  vec2 slope = vec2(0.0);
  vec2 dirs[4];
  dirs[0] = normalize(vec2(1.0, 0.35));
  dirs[1] = normalize(vec2(-0.6, 1.0));
  dirs[2] = normalize(vec2(0.2, -1.0));
  dirs[3] = normalize(vec2(-1.0, -0.45));
  float lengths[4];
  lengths[0] = 9.0;
  lengths[1] = 5.5;
  lengths[2] = 3.2;
  lengths[3] = 1.9;
  for (int i = 0; i < 4; i++) {
    float k = 6.2831853 / lengths[i];
    float speed = sqrt(9.81 / k);
    float amp = 0.035 * lengths[i] / 9.0;
    float phase = dot(dirs[i], p) * k - t * speed;
    slope += dirs[i] * (k * amp * cos(phase));
  }
  return slope;
}

void main() {
  if (uSurfaceAlpha < 0.001) discard;
  FloodSample s = floodSample(vUv);
  if (s.depth < FLOOD_DRY) discard;

  vec2 flow = s.flow * uFlowScale;
  vec2 p = vLocal.xz - flow * uTime * 0.6;
  float chop = 0.55 + 0.45 * floodNoise(vLocal.xz * 0.06 + uTime * 0.05);
  vec2 slope = floodWaveSlope(p, uTime) * uWaveStrength * chop;
  slope += flow * 0.04 * uWaveStrength;
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));

  vec3 viewDir = normalize(uCameraPos - vLocal);
  vec3 sun = normalize(uSunDir);
  float facing = max(dot(n, viewDir), 0.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
  vec3 r = reflect(-viewDir, n);
  vec3 sky = mix(vec3(0.62, 0.70, 0.76), vec3(0.24, 0.38, 0.55), clamp(r.y, 0.0, 1.0));
  float glint = pow(max(dot(r, sun), 0.0), 220.0) * 2.2;

  float transmit = exp(-uAbsorption * s.depth);
  vec3 body = mix(uDeepColor, uShallowColor, transmit);
  body *= 0.6 + 0.4 * max(dot(n, sun), 0.0);
  vec3 color = mix(body, sky, fresnel) + vec3(1.0, 0.96, 0.88) * glint;

  float alpha = uSurfaceOpacity * clamp(0.5 + 0.5 * (1.0 - transmit) + fresnel * 0.4, 0.0, 1.0);
  alpha *= smoothstep(FLOOD_DRY, FLOOD_DRY + uShallowFade, s.depth) * floodWetFade(s.wet) * uSurfaceAlpha;
  alpha *= floodEdgeMask(s.coverage) * floodOpenMask(s.building);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
}
`,Oc=4,kc=[.18,.55,.35],Ac=[`#8fd3f4`,`#1f5fae`,`#7b4fc9`];async function jc(e){let t=await fetch(Cr(e));if(!t.ok)throw Error(`Flood header failed (${t.status})`);let n=await t.json(),r=n.binary.startsWith(`/`)?n.binary:new URL(n.binary,new URL(e,location.origin)).pathname,i=await fetch(Cr(r));if(!i.ok)throw Error(`Flood grid failed (${i.status})`);return Mc(n,await i.arrayBuffer())}function Mc(e,t){let n=e.cols*e.rows*Oc*2;if(t.byteLength!==n)throw Error(`Flood grid is ${t.byteLength} bytes, expected ${n}`);return{name:e.name,cols:e.cols,rows:e.rows,cellMeters:e.cellMeters,bounds:e.bounds,datum:e.datum??`NAVD88`,datums:e.datums??{},station:e.station??null,validation:e.validation??null,scenarios:e.scenarios??[],stormwaterClasses:e.stormwaterClasses??{},breach:e.breach??null,rain:e.rain?.mmPerHour.length?e.rain:null,cells:new Uint16Array(t)}}function Nc(e,t){let n=Math.floor(t/(e.frameHours*3600));return n>=0?e.mmPerHour[n]??0:0}function Pc(e,t){let n=e.frameHours*3600,r=Math.max(0,t),i=0;return e.mmPerHour.forEach((e,t)=>{let a=Math.min(n,Math.max(0,r-t*n));i+=e*a/3600}),i}function Fc(e){return e.mmPerHour.length*e.frameHours*3600}function Ic(e,t){let n=new Date(e.start).getTime();return Number.isNaN(n)?``:new Date(n+t*1e3).toLocaleString(`en-US`,{timeZone:e.timeZone,month:`short`,day:`numeric`,hour:`numeric`,minute:`2-digit`})}function Lc(e,t){let n=e.cols*e.rows,r=new Float32Array(n);for(let i=0;i<n;i+=1)r[i]=m.fromHalfFloat(e.cells[i*Oc+t]);return r}function Rc(e,t){return t===`sim`?null:e.scenarios.find(e=>e.id===t)??null}function zc(e,t,n=0){let r=e?.levels??[];if(r.length===0)return{frameA:0,frameB:0,mix:0,level:n,label:``};let i=r.length-1,a=Math.min(i,Math.max(0,Number.isFinite(t)?t:0)),o=Math.floor(a),s=Math.min(i,o+1),c=s===o?0:a-o,l=r[o]+(r[s]-r[o])*c,u=e?.labels[Math.round(a)]??e?.labels[o]??``;return{frameA:o,frameB:s,mix:c,level:l+n,label:u}}function Bc(e,t,n,r,i){let a=e+(r>0?t*n/r:0);return a>Math.max(0,i-1)?0:a}function Vc(e){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(e))return e;let t=new Date(e);return Number.isNaN(t.getTime())?e:`${t.toLocaleString(`en-US`,{timeZone:`America/New_York`,month:`short`,day:`numeric`,hour:`numeric`,minute:`2-digit`})} EDT`}function Hc(e,t,n,r){if(e===`heatmap`)return{heatmap:1,surface:0};if(e===`surface`)return{heatmap:0,surface:1};let i=Math.max(.001,r-n),a=Math.min(1,Math.max(0,(t-n)/i)),o=a*a*(3-2*a);return{heatmap:1-o,surface:o}}function Uc(e,t){let{bounds:n}=e;return t((n.west+n.east)*.5,(n.south+n.north)*.5)}function Wc(e,t){let n=pn(t,e.bounds.west,e.bounds.south),r=pn(t,e.bounds.east,e.bounds.north);return{x0:n.x,z0:n.z,dx:r.x-n.x,dz:r.z-n.z}}function Gc(e,t,n){let r=e=>Math.log(Math.tan(Math.PI/4+e*Math.PI/360)),i=(t-e.bounds.west)/(e.bounds.east-e.bounds.west),a=(r(n)-r(e.bounds.south))/(r(e.bounds.north)-r(e.bounds.south));return i>=0&&i<1&&a>=0&&a<1?{col:Math.floor(i*e.cols),row:Math.floor(a*e.rows)}:null}function Kc(e,t,n){let r={...e};return r.scenario!==`sim`&&!n.includes(r.scenario)&&(r.scenario=`sim`),t.breach&&!Gc(t,r.simBreachLng,r.simBreachLat)&&(r.simBreachLng=t.breach.lng,r.simBreachLat=t.breach.lat),r}function qc(e,n,r=2){let i=Math.max(1,Math.round(r)),a=Math.ceil(e.cols/i)+1,o=Math.ceil(e.rows/i)+1,s=new Float32Array(a*o*3),c=new Float32Array(a*o*2),l=0;for(let t=0;t<o;t+=1){let r=Math.min(1,t*i/e.rows);for(let t=0;t<a;t+=1){let a=Math.min(1,t*i/e.cols);s[l*3]=n.x0+a*n.dx,s[l*3+1]=0,s[l*3+2]=n.z0+r*n.dz,c[l*2]=a,c[l*2+1]=r,l+=1}}let u=new Uint32Array((a-1)*(o-1)*6),d=0;for(let e=0;e<o-1;e+=1)for(let t=0;t<a-1;t+=1){let n=e*a+t;u[d]=n,u[d+1]=n+1,u[d+2]=n+1+a,u[d+3]=n,u[d+4]=n+1+a,u[d+5]=n+a,d+=6}let f=new t;return f.setAttribute(`position`,new x(s,3)),f.setAttribute(`uv`,new x(c,2)),f.setIndex(new x(u,1)),f.computeBoundingSphere(),f}function Jc(e){let t=new v(e.cells,e.cols,e.rows,N,c);return Zc(t),t}function Yc(e,t,n){let r=new v(e,t,n,A,a);return Zc(r),r}function Xc(e,t,n){let r=new v(e,t,n,ce,s);return Zc(r),r.magFilter=R,r.minFilter=R,r.unpackAlignment=1,r}function Zc(e){e.magFilter=E,e.minFilter=E,e.wrapS=L,e.wrapT=L,e.generateMipmaps=!1,e.colorSpace=``,e.needsUpdate=!0}function Qc(){let e=new v(new Float32Array([0,0,0,0]),1,1,N,a);return Zc(e),e}var $c={levels:0,classes:1,sim:2};function el(e,t,n){return{uGrid:{value:t},uBuildings:{value:n},uSimState:{value:Qc()},uCols:{value:e.cols},uRows:{value:e.rows},uCellMeters:{value:e.cellMeters},uSource:{value:$c.levels},uLevel:{value:e.datums.MHHW??.7},uClassScale:{value:2},uClassDepths:{value:new u(...kc)},uHarborRest:{value:e.datums.MHHW??.7},uFlatRest:{value:e.datums.MSL??0},uShowHarbor:{value:1},uTerrain:{value:0},uExaggeration:{value:1},uHeatmapAlpha:{value:1},uSurfaceAlpha:{value:1},uHeatmapOpacity:{value:.8},uMaxDepth:{value:3},uBands:{value:0},uBandStep:{value:.5},uColor0:{value:new _},uColor1:{value:new _},uColor2:{value:new _},uColor3:{value:new _},uClassColor1:{value:nl(Ac[0])},uClassColor2:{value:nl(Ac[1])},uClassColor3:{value:nl(Ac[2])},uSurfaceOpacity:{value:.9},uShallowColor:{value:new u},uDeepColor:{value:new u},uAbsorption:{value:.9},uWaveStrength:{value:.5},uTime:{value:0},uSunDir:{value:new u(.4,.8,.4).normalize()},uCameraPos:{value:new u},uFlowScale:{value:0},uDisplay:{value:Qc()},uUseDisplay:{value:0},uShallowFade:{value:.07},uBuildingMask:{value:Qc()},uBuildingMaskOn:{value:0},uBuildingMaskScale:{value:4}}}function tl(e,t){let[n,r,i]=vs(e);t.set(n,r,i)}function nl(e){let t=new u;return tl(e,t),t}function rl(e,t){let{grid:n,settings:r}=t,i=Rc(n,r.scenario),a=zc(i,t.frame,r.levelOffset);t.simActive?e.uSource.value=$c.sim:i?.kind===`classes`?(e.uSource.value=$c.classes,e.uClassScale.value=2**(i.shift??1)):e.uSource.value=$c.levels,e.uLevel.value=a.level,e.uShowHarbor.value=+!!r.showHarbor,e.uTerrain.value=+!!r.terrain,e.uExaggeration.value=r.terrainExaggeration;let o=Hc(r.view,t.zoom,r.surfaceFadeStartZoom,r.surfaceFadeEndZoom);e.uHeatmapAlpha.value=o.heatmap,e.uSurfaceAlpha.value=o.surface,e.uHeatmapOpacity.value=r.heatmapOpacity,e.uMaxDepth.value=r.maxDepthMeters,e.uBands.value=+!!r.depthBands,e.uBandStep.value=r.bandStepMeters;let s=bc(r.palette)??bc(`flood`);return e.uColor0.value.set(...vs(s.colorLow)),e.uColor1.value.set(...vs(s.colorMid)),e.uColor2.value.set(...vs(s.colorHigh)),e.uColor3.value.set(...vs(s.colorExtreme)),e.uSurfaceOpacity.value=r.surfaceOpacity,tl(r.shallowColor,e.uShallowColor.value),tl(r.deepColor,e.uDeepColor.value),e.uAbsorption.value=r.absorption,e.uWaveStrength.value=r.waveStrength,e.uTime.value=t.timeSeconds*r.waveSpeed,e.uFlowScale.value=+!!t.simActive,e.uShallowFade.value=r.shallowFadeMeters,a}function il(e){return new b({uniforms:e,vertexShader:Tc,fragmentShader:Ec,defines:{FLOOD_HEATMAP:1},transparent:!0,depthWrite:!1,depthTest:!0,side:2,toneMapped:!1})}function al(e){return new b({uniforms:e,vertexShader:Tc,fragmentShader:Dc,transparent:!0,depthWrite:!0,depthTest:!0,side:2,toneMapped:!1})}function ol(e){return Lc(e,2)}function sl(e,t,n,r){for(let i=0;i<r.length;i+=1){let a=e[i]??0,o=t?.[i]??0;r[i]=n===`baked`?a:n===`mapbox`?t?o:a:Math.max(a,o)}return r}var cl=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,ll=`
uniform sampler2D uGrid;
uniform sampler2D uBuildings;
uniform float uCols;
uniform float uRows;
uniform float uCell;
uniform float uDt;
uniform float uHarborLevel;

bool simInside(ivec2 c) {
  return c.x >= 0 && c.y >= 0 && c.x < int(uCols) && c.y < int(uRows);
}

bool simWall(ivec2 c) {
  return texelFetch(uBuildings, c, 0).r > 0.5;
}

bool simHarbor(ivec2 c) {
  return mod(floor(texelFetch(uGrid, c, 0).a + 0.5), 2.0) > 0.5;
}

float simGround(ivec2 c) {
  return texelFetch(uGrid, c, 0).r;
}
`,ul=`
${ll}

void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float depth = simHarbor(c) ? max(uHarborLevel - simGround(c), 0.0) : 0.0;
  gl_FragColor = vec4(depth, 0.0, 0.0, 1.0);
}
`,dl=`
${ll}
uniform sampler2D uState;
uniform sampler2D uFlux;
uniform float uDamping;

float simHead(ivec2 c) {
  return simGround(c) + texelFetch(uState, c, 0).r;
}

float simPipe(float previous, float head, ivec2 n) {
  if (!simInside(n) || simWall(n)) return 0.0;
  return max(0.0, previous * uDamping + uDt * 9.81 * uCell * (head - simHead(n)));
}

void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float depth = texelFetch(uState, c, 0).r;
  if (simWall(c) || depth <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  float head = simGround(c) + depth;
  vec4 f = texelFetch(uFlux, c, 0);
  vec4 next = vec4(
    simPipe(f.x, head, c + ivec2(-1, 0)),
    simPipe(f.y, head, c + ivec2(1, 0)),
    simPipe(f.z, head, c + ivec2(0, -1)),
    simPipe(f.w, head, c + ivec2(0, 1)));
  float outflow = (next.x + next.y + next.z + next.w) * uDt;
  float volume = depth * uCell * uCell;
  if (outflow > volume) next *= volume / outflow;
  gl_FragColor = next;
}
`,fl=`
${ll}
uniform sampler2D uState;
uniform sampler2D uFlux;
/** Rain in meters per second. */
uniform float uRain;
/** Cubic meters per second spread over the breach disc. */
uniform float uBreachFlow;
uniform vec2 uBreachCell;
uniform float uBreachRadius;
uniform float uBreachCells;

vec4 simFluxAt(ivec2 c) {
  return simInside(c) ? texelFetch(uFlux, c, 0) : vec4(0.0);
}

void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  if (simWall(c)) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  float depth = texelFetch(uState, c, 0).r;
  vec4 f = texelFetch(uFlux, c, 0);
  float inWest = simFluxAt(c + ivec2(-1, 0)).y;
  float inEast = simFluxAt(c + ivec2(1, 0)).x;
  float inSouth = simFluxAt(c + ivec2(0, -1)).w;
  float inNorth = simFluxAt(c + ivec2(0, 1)).z;
  float net = inWest + inEast + inSouth + inNorth - (f.x + f.y + f.z + f.w);
  float area = uCell * uCell;
  float next = max(0.0, depth + uDt * net / area);
  next += uRain * uDt;
  if (uBreachFlow > 0.0 && distance(vec2(c), uBreachCell) <= uBreachRadius) {
    next += uBreachFlow * uDt / (area * max(uBreachCells, 1.0));
  }
  if (simHarbor(c)) next = max(uHarborLevel - simGround(c), 0.0);
  float mean = max(0.5 * (depth + next), 0.05);
  float east = 0.5 * ((inWest - f.x) + (f.y - inEast)) / (uCell * mean);
  float north = 0.5 * ((inSouth - f.z) + (f.w - inNorth)) / (uCell * mean);
  gl_FragColor = vec4(next, clamp(east, -8.0, 8.0), clamp(north, -8.0, 8.0), 1.0);
}
`,pl=.25,ml=.999,hl=3;function gl(e,t){return e.simSource===`surge`?t+e.simSurgeMeters:t}function _l(e,t){let n=Math.sqrt(9.81*Math.max(.1,e));return Math.min(pl,.5*t/n)}function vl(e,t,n,r=pl){let i=Math.max(0,e)*Math.max(0,t);if(i<=0||r<=0)return{dt:0,steps:0};let a=Math.max(1,Math.min(Math.max(1,Math.round(n))*4,Math.ceil(i/r)));return{dt:Math.min(r,i/a),steps:a}}function yl(e){let t=0,n=Math.ceil(e);for(let r=-n;r<=n;r+=1)for(let i=-n;i<=n;i+=1)Math.hypot(i,r)<=e&&(t+=1);return t}function bl(e,t){let n=e.getContext(),r=U(n),i=e.getRenderTarget(),a=e.autoClear,o=e.getClearColor(new M),s=e.getClearAlpha();try{e.resetState(),e.autoClear=!1,t()}finally{e.setRenderTarget(i),e.autoClear=a,e.setClearColor(o,s),at(n,r)}}function xl(e,t,r){return new n(t,r,{type:e.extensions.has(`EXT_color_buffer_float`)?a:c,format:N,minFilter:E,magFilter:E,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1})}var Sl=class{cols;rows;minGround;cell;state;flux;scene=new y;camera=new F(-1,1,1,-1,0,1);quad;initMaterial;fluxMaterial;stateMaterial;current=0;needsReset=!0;simSeconds=0;floatPrecision;constructor(e,t,n,r){this.cols=t.cols,this.rows=t.rows,this.cell=t.cellMeters;let i=1/0;for(let e of Lc(t,0))e<i&&(i=e);this.minGround=Number.isFinite(i)?i:0,this.floatPrecision=e.extensions.has(`EXT_color_buffer_float`);let a=()=>xl(e,this.cols,this.rows);this.state=[a(),a()],this.flux=[a(),a()];let o=()=>({uGrid:{value:n},uBuildings:{value:r},uCols:{value:this.cols},uRows:{value:this.rows},uCell:{value:this.cell},uDt:{value:pl},uHarborLevel:{value:t.datums.MHHW??.7}}),s=(e,t)=>new b({uniforms:{...o(),...t},vertexShader:cl,fragmentShader:e,depthTest:!1,depthWrite:!1,blending:0});this.initMaterial=s(ul,{}),this.fluxMaterial=s(dl,{uState:{value:null},uFlux:{value:null},uDamping:{value:ml}}),this.stateMaterial=s(fl,{uState:{value:null},uFlux:{value:null},uRain:{value:0},uBreachFlow:{value:0},uBreachCell:{value:new O(-1e3,-1e3)},uBreachRadius:{value:hl},uBreachCells:{value:yl(hl)}}),this.quad=new P(new de(2,2),this.initMaterial),this.quad.frustumCulled=!1,this.scene.add(this.quad)}stableDt(e){return _l(e-this.minGround,this.cell)}get texture(){return this.state[this.current].texture}reset(){this.needsReset=!0}setBuildings(e){for(let t of[this.initMaterial,this.fluxMaterial,this.stateMaterial])t.uniforms.uBuildings.value=e}draw(e,t,n){this.quad.material=t,e.setRenderTarget(n),e.render(this.scene,this.camera)}step(e,t,n,r){!this.needsReset&&(r<=0||n<=0)||bl(e,()=>{for(let e of[this.initMaterial,this.fluxMaterial,this.stateMaterial])e.uniforms.uHarborLevel.value=t.harborLevel,e.uniforms.uDt.value=n;if(this.needsReset){e.setClearColor(0,0);for(let t of[...this.flux,...this.state])e.setRenderTarget(t),e.clear(!0,!1,!1);this.current=0,this.draw(e,this.initMaterial,this.state[0]),this.needsReset=!1,this.simSeconds=0}let i=this.stateMaterial.uniforms;i.uRain.value=t.rainMetersPerSecond,i.uBreachFlow.value=t.breachCell?t.breachFlow:0,i.uBreachCell.value.set(t.breachCell?.col??-1e3,t.breachCell?.row??-1e3);for(let t=0;t<r;t+=1){let t=1-this.current;this.fluxMaterial.uniforms.uState.value=this.state[this.current].texture,this.fluxMaterial.uniforms.uFlux.value=this.flux[this.current].texture,this.draw(e,this.fluxMaterial,this.flux[t]),i.uState.value=this.state[this.current].texture,i.uFlux.value=this.flux[t].texture,this.draw(e,this.stateMaterial,this.state[t]),this.current=t,this.simSeconds+=n}})}dispose(){for(let e of[...this.state,...this.flux])e.dispose();this.initMaterial.dispose(),this.fluxMaterial.dispose(),this.stateMaterial.dispose(),this.quad.geometry.dispose()}},Cl=`
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,wl=`
uniform sampler2D uParticles;
uniform sampler2D uSimState;
uniform sampler2D uBuildings;
uniform float uCols;
uniform float uRows;
uniform float uCell;
/** Sim seconds to advance; ages and lifetimes are sim seconds too. */
uniform float uStep;
uniform float uLifeMin;
uniform float uLifeSpan;
uniform float uSeed;

const float FLOW_MIN_DEPTH = 0.05;
const float FLOW_MIN_SPEED = 0.03;

float flowHash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

ivec2 flowCell(vec2 uv) {
  return clamp(ivec2(floor(uv * vec2(uCols, uRows))), ivec2(0), ivec2(int(uCols) - 1, int(uRows) - 1));
}

vec2 flowVelocity(vec2 uv) {
  vec2 p = uv * vec2(uCols, uRows) - 0.5;
  vec2 b = floor(p);
  vec2 f = p - b;
  ivec2 c = ivec2(b);
  ivec2 hi = ivec2(int(uCols) - 1, int(uRows) - 1);
  vec2 a = texelFetch(uSimState, clamp(c, ivec2(0), hi), 0).gb;
  vec2 bx = texelFetch(uSimState, clamp(c + ivec2(1, 0), ivec2(0), hi), 0).gb;
  vec2 by = texelFetch(uSimState, clamp(c + ivec2(0, 1), ivec2(0), hi), 0).gb;
  vec2 bxy = texelFetch(uSimState, clamp(c + ivec2(1, 1), ivec2(0), hi), 0).gb;
  return mix(mix(a, bx, f.x), mix(by, bxy, f.x), f.y);
}

bool flowMoving(vec2 uv) {
  if (uv.x <= 0.0 || uv.y <= 0.0 || uv.x >= 1.0 || uv.y >= 1.0) return false;
  ivec2 c = flowCell(uv);
  if (texelFetch(uBuildings, c, 0).r > 0.5) return false;
  vec4 s = texelFetch(uSimState, c, 0);
  return s.r > FLOW_MIN_DEPTH && length(s.gb) > FLOW_MIN_SPEED;
}

void main() {
  vec2 id = gl_FragCoord.xy;
  vec4 p = texelFetch(uParticles, ivec2(id), 0);
  bool respawn = p.w <= 0.0 || p.z >= p.w;
  if (!respawn) {
    vec2 domain = vec2(uCols, uRows) * uCell;
    // Midpoint step keeps trails on the curve through bends.
    vec2 mid = p.xy + flowVelocity(p.xy) * uStep * 0.5 / domain;
    p.xy += flowVelocity(mid) * uStep / domain;
    p.z += uStep;
    respawn = !flowMoving(p.xy);
  }
  if (respawn) {
    vec4 next = vec4(0.0);
    for (int i = 0; i < 6; i++) {
      vec2 seed = id + vec2(uSeed * 7.31 + float(i) * 13.7, uSeed * 3.17 - float(i) * 5.3);
      vec2 uv = vec2(flowHash(seed), flowHash(seed.yx + 19.19));
      if (flowMoving(uv)) {
        next = vec4(uv, 0.0, uLifeMin + uLifeSpan * flowHash(seed + 41.0));
        break;
      }
    }
    p = next;
  }
  gl_FragColor = p;
}
`,Tl=`
uniform sampler2D uParticles;
uniform float uSlotOffset;

void main() {
  ivec2 c = ivec2(gl_FragCoord.x, gl_FragCoord.y - uSlotOffset);
  gl_FragColor = texelFetch(uParticles, c, 0);
}
`,El=`
// position carries the particle texel x, y, and segment * 2 + endpoint.
// Point 0 is the live particle; point k reads the trail slot written k - 1
// intervals before the latest one.
uniform sampler2D uParticles;
uniform sampler2D uTrail;
uniform float uHead;
uniform float uTrailLength;
uniform float uSide;
uniform float uInterval;
uniform float uSinceWrite;
uniform vec4 uFrame;
varying float vAlpha;

${xc}

float flowPointAge(float back) {
  return back < 0.5 ? 0.0 : uSinceWrite + (back - 1.0) * uInterval;
}

vec4 flowTrailPoint(ivec2 pc, float back) {
  float slot = mod(uHead - back + 1.0 + uTrailLength, uTrailLength);
  return texelFetch(uTrail, ivec2(pc.x, pc.y + int(slot) * int(uSide)), 0);
}

void main() {
  ivec2 pc = ivec2(position.xy);
  vec4 particle = texelFetch(uParticles, pc, 0);
  float segment = floor(position.z * 0.5);
  float back = segment + mod(position.z, 2.0);
  // A trail slot older than the particle belongs to its previous life;
  // a zero lifetime marks a slot that was never written.
  if (particle.w <= 0.0 || flowPointAge(segment + 1.0) >= particle.z ||
      flowTrailPoint(pc, segment + 1.0).w <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vAlpha = 0.0;
    return;
  }
  vec2 uv = back > 0.5 ? flowTrailPoint(pc, back).xy : particle.xy;
  FloodSample s = floodSample(uv);
  vec3 pos = vec3(uFrame.x + uv.x * uFrame.z, s.height + 0.25, uFrame.y + uv.y * uFrame.w);
  float span = max((uTrailLength - 1.0) * uInterval, 1e-3);
  float tail = 1.0 - flowPointAge(back) / span;
  float life = min(1.0, particle.z / (0.05 * span)) * min(1.0, (particle.w - particle.z) / (0.15 * span));
  vAlpha = tail * tail * life * smoothstep(0.02, 0.12, s.depth) * floodWetFade(s.wet);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`,Dl=`
uniform vec3 uLineColor;
uniform float uLineOpacity;
varying float vAlpha;

void main() {
  float alpha = vAlpha * uLineOpacity;
  if (alpha < 0.005) discard;
  gl_FragColor = vec4(uLineColor, alpha);
}
`,Ol=128,kl=16;function Al(e,t=kl){return Math.max(e,.05)/(t-1)}var jl=32;function Ml(e,t,n,r=jl){let i=[],a=Math.max(0,e),o=t;for(;a>0&&i.length<r;){let e=Math.max(n-o,0);e<=a?(i.push({seconds:e,write:!0}),a-=e,o=0):(i.push({seconds:a,write:!1}),o=Math.min(o+a,n),a=0)}return{passes:i,sinceWrite:o}}function Nl(e,t=Ol,n=kl){return Math.floor(Math.min(1,Math.max(0,e))*t*t)*(n-1)*2}function Pl(e=Ol,t=kl){let n=t-1,r=new Float32Array(e*e*n*2*3),i=0;for(let t=0;t<e*e;t+=1){let a=t%e,o=Math.floor(t/e);for(let e=0;e<n;e+=1)for(let t=0;t<2;t+=1)r[i]=a,r[i+1]=o,r[i+2]=e*2+t,i+=3}return r}var Fl=class{mesh;particles;trail;scene=new y;camera=new F(-1,1,1,-1,0,1);quad;advectMaterial;writeMaterial;lineMaterial;current=0;head=0;frame=0;sinceWrite=0;interval=Al(8);needsClear=!0;constructor(e,n,r,i){this.particles=[xl(e,Ol,Ol),xl(e,Ol,Ol)],this.trail=xl(e,Ol,2048);let a=(e,t)=>new b({uniforms:t,vertexShader:Cl,fragmentShader:e,depthTest:!1,depthWrite:!1,blending:0});this.advectMaterial=a(wl,{uParticles:{value:null},uSimState:r.uSimState,uBuildings:r.uBuildings,uCols:{value:n.cols},uRows:{value:n.rows},uCell:{value:n.cellMeters},uStep:{value:0},uLifeMin:{value:0},uLifeSpan:{value:0},uSeed:{value:0}}),this.writeMaterial=a(Tl,{uParticles:{value:null},uSlotOffset:{value:0}}),this.quad=new P(new de(2,2),this.advectMaterial),this.quad.frustumCulled=!1,this.scene.add(this.quad),this.lineMaterial=new b({uniforms:{...r,uParticles:{value:this.particles[0].texture},uTrail:{value:this.trail.texture},uHead:{value:0},uTrailLength:{value:kl},uSide:{value:Ol},uInterval:{value:this.interval},uSinceWrite:{value:0},uFrame:{value:new _(i.x0,i.z0,i.dx,i.dz)},uLineColor:{value:new u(1,1,1)},uLineOpacity:{value:.75}},vertexShader:El,fragmentShader:Dl,transparent:!0,depthTest:!0,depthWrite:!1,toneMapped:!1});let o=new t;o.setAttribute(`position`,new x(Pl(),3)),this.mesh=new C(o,this.lineMaterial),this.mesh.frustumCulled=!1,this.mesh.renderOrder=3}reset(){this.needsClear=!0}applySettings(e){let[t,n,r]=vs(e.flowLineColor);this.lineMaterial.uniforms.uLineColor.value.set(t,n,r),this.lineMaterial.uniforms.uLineOpacity.value=e.flowLineOpacity,this.mesh.geometry.setDrawRange(0,Nl(e.flowLineDensity));let i=Al(e.flowLineSeconds);i!==this.interval&&(this.needsClear=!0),this.interval=i,this.lineMaterial.uniforms.uInterval.value=this.interval;let a=this.advectMaterial.uniforms;a.uLifeMin.value=e.flowLineSeconds*1.2,a.uLifeSpan.value=e.flowLineSeconds*1.5}draw(e,t,n){this.quad.material=t,e.setRenderTarget(n),e.render(this.scene,this.camera)}advect(e,t){let n=1-this.current;this.frame+=1;let r=this.advectMaterial.uniforms;r.uParticles.value=this.particles[this.current].texture,r.uStep.value=t,r.uSeed.value=this.frame%9973,this.draw(e,this.advectMaterial,this.particles[n]),this.current=n}writeSlot(e){this.head=(this.head+1)%kl;let t=this.head*Ol;this.trail.viewport.set(0,t,Ol,Ol),this.trail.scissor.set(0,t,Ol,Ol),this.trail.scissorTest=!0,this.writeMaterial.uniforms.uParticles.value=this.particles[this.current].texture,this.writeMaterial.uniforms.uSlotOffset.value=t,this.draw(e,this.writeMaterial,this.trail),this.trail.viewport.set(0,0,Ol,2048),this.trail.scissorTest=!1}update(e,t){t<=0&&!this.needsClear||(bl(e,()=>{if(this.needsClear){e.setClearColor(0,0);for(let t of[...this.particles,this.trail])t.scissorTest=!1,e.setRenderTarget(t),e.clear(!0,!1,!1);this.needsClear=!1,this.head=0,this.sinceWrite=0}let n=Ml(t,this.sinceWrite,this.interval);for(let t of n.passes)t.seconds>0&&this.advect(e,t.seconds),t.write&&this.writeSlot(e);this.sinceWrite=n.sinceWrite}),this.lineMaterial.uniforms.uParticles.value=this.particles[this.current].texture,this.lineMaterial.uniforms.uHead.value=this.head,this.lineMaterial.uniforms.uSinceWrite.value=this.sinceWrite)}dispose(){for(let e of[...this.particles,this.trail])e.dispose();this.advectMaterial.dispose(),this.writeMaterial.dispose(),this.lineMaterial.dispose(),this.quad.geometry.dispose(),this.mesh.geometry.dispose()}},Il=.35;function Ll(e,t){let n=e.uBuildings.value;return[e.uSource.value,e.uLevel.value,e.uClassScale.value,e.uHarborRest.value,e.uShowHarbor.value,t,n.uuid,n.version].join(`|`)}function Rl(e,t=Il){return!(e>0)||!(t>0)?1:1-Math.exp(-e/t)}var zl=class{targets;scene=new y;camera=new F(-1,1,1,-1,0,1);material;quad;placeholder;current=0;key=``;easing=!1;constructor(e,t,n){this.targets=[xl(e,t.cols,t.rows),xl(e,t.cols,t.rows)],this.placeholder=new v(new Uint8Array(4),1,1),this.placeholder.needsUpdate=!0,this.material=new b({uniforms:{...n,uDisplay:{value:this.placeholder},uUseDisplay:{value:0},uSmoothing:{value:1},uPrevCoverage:{value:this.targets[1].texture},uBlend:{value:1}},vertexShader:Sc,fragmentShader:Cc,depthTest:!1,depthWrite:!1,blending:0}),this.quad=new P(new de(2,2),this.material),this.quad.frustumCulled=!1,this.scene.add(this.quad)}get texture(){return this.targets[this.current].texture}update(e,t,n,r,i){let a=Ll(t,n),o=r?Rl(i):1;if(o>=1&&a===this.key&&!this.easing)return;this.key=a,this.easing=o<1;let s=1-this.current,c=this.material.uniforms;c.uSmoothing.value=n,c.uPrevCoverage.value=this.targets[this.current].texture,c.uBlend.value=o,bl(e,()=>{e.setRenderTarget(this.targets[s]),e.render(this.scene,this.camera)}),this.current=s,t.uDisplay.value=this.texture}dispose(){for(let e of this.targets)e.dispose();this.placeholder.dispose(),this.material.dispose(),this.quad.geometry.dispose()}},Bl=`flood-terrain-dem`,Vl={none:0,linear:1,reinhard:2,cineon:3,aces:4,agx:6,neutral:7},Hl={basic:0,pcf:1,pcfsoft:2,vsm:3},Ul={srgb:r,"srgb-linear":l,linear:l};function Wl(e){let t=new be,n=new y,i=on();n.add(i.ambient,i.directional,i.directional2,i.cameraFill,i.cameraFill.target,i.hemisphere,i.point,i.spot,i.spot.target);let a=null,o=null,s=[],c=null,l=null,d=null,f=null,p=[],m=[],h=[],g=[],v=new _,b={...et},x={...je},S=``,C={full3d:0,lod2d:0},w=null,T=null,E=null,D=null,ee=wt.radiusMeters,te=1,O=0,ne=0,re=wt.playing,ie=wt.hoursPerSecond,k=null,A=null,ae=null,se=!1,ce=null,j=!1,M=null,le=NaN,N=null,de=null,fe=null,pe=null,me=null,ge=null,F=null,ye=null,Se=null,I=null,Ce=0,we=0,L=Ot.playing,R=Ot.hoursPerSecond,De=1,Oe=Ot.frame,ke=Ot.particlesPerCell,Ae=Ot.placement,z={...Ot},Me=!0,B=null,V={...ht},H=null,Fe=null,ze=null,Ve=null,Ue=null,Ge=null,qe=null,Ze=null,Qe=0,at=null,ot=null,st=ht.frame,vt=ht.frame,bt=0,kt=null,U=null,Nt=null,Pt=null,Ft=0,It=``,Lt=0,Rt=0,zt=null,Bt=0,Vt=!1,Ht=!1,Ut=0,W=Zt(),G=ha(ct),Wt=_a(ct),K=fo(wt),Yt=new y,en=new y,tn=new Uo,nn=new y,an=new ps,cn=null,dn=Le(et),mn=Ie(et),gn=nt(et),_n=Je(et),yn=wi(),bn=Ei(ct.radiusMeters,oa),q=fn(0,0,0),xn=vn(q),J=!0,Y=0,Sn=null,Cn=null,Tn=null,X={enabled:!1,minPixels:8,maxPixels:64,collisionAware:!0},En=``,Dn=new $r,On=new u,kn=new u,An=new u,jn=new u,Mn=[],Nn=[],Pn=ct.radiusMeters,Fn=`idle`,Ln=``,Rn=!1,zn=0,Z=new wn(un($t));n.add(Z.group);let Bn=new pt,Q=new Ai,Vn=new xe,Hn=new xe;function Un(e,t){if(a){if(e){if(Cn||=new he(a),!Sn){let e=new ve;Sn=Cn.fromScene(e,.04).texture}n.environment=Sn,n.environmentIntensity=t}else n.environment=null,n.environmentIntensity=1}}function Wn(e){Z.applySettings(un(e)),Z.setSunDirection(rn(e,On))}function Gn(t=!1){let n=Re(e.getZoom(),q.lat,X),r=[+!!n.enabled,n.metersPerPixel,n.minPixels,n.maxPixels,+!!n.collisionAware].join(`:`);(t||r!==En)&&(En=r,Jt(W,n),At(dn,n),At(mn,n),At(gn,n),At(_n,n),Ti(yn,n),Z.setAdaptiveZoomState(n),E&&ya(Wt,e.getZoom(),n.metersPerPixel))}function Kn(){wa(T),T=null,Ta(E),E=null,Nn=[],Mn=[],Fn=`idle`,wr(),ba(G,aa())}function qn(){A&&=(n.remove(A),A.geometry.dispose(),null),ae&&=(n.remove(ae),ae.geometry.dispose(),null),$n(),N&&=(nn.remove(N),N.geometry.dispose(),null),de&&=(n.remove(de),de.geometry.dispose(),null),cn?.dispose(),cn=null,fe?.dispose(),pe?.dispose(),ge?.dispose(),F?.dispose(),fe=null,pe=null,ge=null,F=null,ye?.dispose(),Se?.dispose(),ye=null,Se=null,I=null,k=null,Ce=0,we=0,De=1}function $n(){ce&&=(n.remove(ce),ce.geometry.dispose(),null),me?.dispose(),me=null,M?.texture.dispose(),M=null,le=NaN}function er(e,t,r){e&&(n.remove(e),e.geometry.dispose());let i=new P(t,r);return i.frustumCulled=!1,i.renderOrder=1,n.add(i),i}function tr(e){if(!k||!I||!pe)return;let t=e.heatmapExtruded,n=e.view===`squares`;if(ae&&se===t||(ae=er(ae,zs(k,q,t),pe),se=t),n&&e.cellShape===`hex`){let n=Bs(k,e.hexSizeCells);(!M||Math.abs(n-le)>.001)&&($n(),M=Us(k,q,n),me=ec(Gs(I,M)),le=n),ce&&j===t||(ce=er(ce,Ws(M.layout,t),me),j=t)}tc(pe,t),me&&tc(me,t)}function nr(e){let t=e.view===`particles`,n=e.view===`squares`,r=e.cellShape===`hex`,i=e.view===`soft`;A&&(A.visible=t),ae&&(ae.visible=n&&!r),ce&&(ce.visible=n&&r),N&&(N.visible=i&&!e.heatmapExtruded),de&&(de.visible=i&&e.heatmapExtruded)}function rr(){Bo(D),D=null,te=1,O=0,ne=0,qn(),ir()}function ir(){lr();for(let e of[Ve,Ue])e&&(n.remove(e),e.geometry.dispose(),e.material.dispose());Ve=null,Ue=null;let e=H?.uSimState.value;e&&e!==U?.texture&&e.dispose(),Nt&&=(n.remove(Nt.mesh),Nt.dispose(),null),U?.dispose(),U=null,Pt?.dispose(),Pt=null,It=``,Lt=0,H=null,Fe?.dispose(),ze?.dispose(),Fe=null,ze=null,Ge=null,qe=null,ot?.dispose(),ot=null,at=null,Ze=null,Qe=0,B=null,kt=null,bt=0,zt=null,ar(!1,1)}function ar(t,n){t?(e.getSource(Bl)||e.addSource(Bl,{type:`raster-dem`,url:`mapbox://mapbox.mapbox-terrain-dem-v1`,tileSize:512,maxzoom:14}),e.setTerrain({source:Bl,exaggeration:n}),Ht=!0):Ht&&=(e.setTerrain(null),!1)}function or(){if(B&&Ge&&Ze&&ze){if(V.buildingSource!==`baked`){let t=vc(e);if(t.length>0){let e={cols:B.cols,rows:B.rows,...B.bounds};qe??=new Float32Array(Ze.length),fc(e,t,qe),Qe=0;for(let e of qe)e>0&&(Qe+=1);let n=B.cols*4,r=B.rows*4;at??=new Uint8Array(n*r*2),pc(e,t,qe,4,at),ot||(ot=Xc(at,n,r),H.uBuildingMask.value=ot),ot.needsUpdate=!0}}H&&(H.uBuildingMaskOn.value=ot&&V.buildingSource!==`baked`?1:0),sl(Ge,qe,V.buildingSource,Ze),ze.needsUpdate=!0,e.triggerRepaint()}}function sr(){B&&(Bt&&window.clearTimeout(Bt),Bt=window.setTimeout(()=>{Bt=0,or()},300))}function cr(){Vt||(Vt=!0,e.on(`idle`,sr))}function lr(){Bt&&=(window.clearTimeout(Bt),0),Vt&&(Vt=!1,e.off(`idle`,sr))}function ur(){return V.simSource===`rain`&&V.simRainRecorded?B?.rain??null:null}function dr(){let e=B?.datums.MHHW??.7,t=V.simSource,n=ur(),r=n?Nc(n,Rt)*V.simRainTimeLapse:V.simRainMmPerHour;return{harborLevel:gl(V,e),rainMetersPerSecond:t===`rain`?r/1e3/3600:0,breachFlow:t===`breach`?V.simBreachFlow:0,breachCell:t===`breach`?zt:null}}function fr(){if(!B)return;let t=e.getCenter();zt=Gc(B,V.simBreachLng,V.simBreachLat)??Gc(B,t.lng,t.lat)??{col:Math.floor(B.cols/2),row:Math.floor(B.rows/2)},U?.reset(),Nt?.reset(),Lt=0,Rt=0,e.triggerRepaint()}function pr(e){if(!B||!H||!Fe||!ze)return;if(Ft=0,V.scenario!==`sim`){Lt=0;return}U||(U=new Sl(e,B,Fe,ze),It=``);let t=V.simSource===`breach`?`breach:${V.simBreachLng}:${V.simBreachLat}`:V.simSource===`rain`?`rain:${ur()?`recorded`:`constant`}`:V.simSource;t!==It&&(It=t,fr());let r=performance.now(),i=Lt>0&&V.playing?Math.min(.1,(r-Lt)/1e3):0;Lt=r;let a=dr(),{dt:o,steps:s}=vl(i,V.simSpeed,V.simSubsteps,U.stableDt(a.harborLevel));U.step(e,a,o,s),Rt+=o*s*V.simRainTimeLapse,Ft=s>0?i:0,H.uSimState.value=U.texture,V.flowLines&&(Nt||(Nt=new Fl(e,B,H,Wc(B,q)),Nt.applySettings(V),n.add(Nt.mesh)),Nt.update(e,o*s))}function mr(e){if(!B||!H||(Pt||=new zl(e,B,H),H.uUseDisplay.value=+(V.edgeSmoothing>0),V.edgeSmoothing<=0))return;let t=V.scenario===`sim`&&U!==null;Pt.update(e,H,V.edgeSmoothing,t,Ft)}function hr(t){if(!B||!H)return;let n=bt>0&&V.playing?Math.min(.1,(t-bt)/1e3):0;bt=t;let r=V.scenario===`sim`&&U!==null,i=Rc(B,V.scenario);!r&&i&&i.levels.length>1&&n>0&&(st=Bc(st,n,V.hoursPerSecond,i.frameHours,i.levels.length)),kt=rl(H,{grid:B,settings:V,frame:st,zoom:e.getZoom(),timeSeconds:t*.001,simActive:r}),H.uCameraPos.value.copy(kn),rn(Tn??$t,H.uSunDir.value),Ve&&(Ve.visible=H.uHeatmapAlpha.value>.001),Ue&&(Ue.visible=H.uSurfaceAlpha.value>.001),Nt&&(Nt.mesh.visible=r&&V.flowLines)}function br(){if(!B)return null;let e=Rc(B,V.scenario),t=V.scenario===`sim`,n=U?.simSeconds??0,r=Math.floor(n/3600),i=Math.floor(n%3600/60),a=Math.floor(n%60),o=r>0?`${r}:${String(i).padStart(2,`0`)}:${String(a).padStart(2,`0`)}`:`${i}:${String(a).padStart(2,`0`)}`,s=t?ur():null;return{label:t?`Sim +${o}`:Vc(kt?.label??``),level:t?dr().harborLevel:kt?.level??0,datum:B.datum,frame:st,frameCount:e?.levels.length??1,simSeconds:n,mapboxBuildingCells:Qe,validationIou:B.validation?.iou??null,rain:s?{label:s.label,clock:Ic(s,Rt),mmPerHour:Nc(s,Rt),totalMm:Pc(s,Rt),done:Rt>=Fc(s)}:null}}function xr(){if(!T&&!D||!Nn.length){Fn=`idle`;return}let t=Ea(q,Nn,Pn);if(!t){Fn=`empty`;let t=aa();D?_o(K,t):ba(G,t),e.triggerRepaint();return}let n=Mn.length>0?{polygons:[Mn],tiles:[]}:Yi(e),r=n.tiles.map(e=>`${e.z}/${e.x}/${e.y}`).sort().join(`|`),i=[t.minX.toFixed(0),t.minZ.toFixed(0),t.maxX.toFixed(0),t.maxZ.toFixed(0),r].join(`:`);if(i===Ln&&Fn===`ready`)return;Ln=i;let a=ra(n.polygons,q,t,void 0,n.tiles.map(e=>Wi(e.z,e.x,e.y))),o=ia(a);D?_o(K,o):ba(G,o),Fn=a.hasWater?`ready`:`empty`,e.triggerRepaint()}function Sr(){(T||D)&&(zn&&window.clearTimeout(zn),zn=window.setTimeout(()=>{zn=0,xr()},250))}function Cr(){Rn||(Rn=!0,e.on(`idle`,Sr))}function wr(){Rn&&(Rn=!1,e.off(`idle`,Sr),zn&&=(window.clearTimeout(zn),0))}let Tr={id:`three-instanced-markers`,type:`custom`,renderingMode:`3d`,onAdd(t,n){a=new oe({canvas:e.getCanvas(),context:n,antialias:!0}),a.autoClear=!1,a.outputColorSpace=r,a.toneMapping=4,a.toneMappingExposure=1,a.transmissionResolutionScale=.5,a.shadowMap.enabled=!1,a.shadowMap.type=2,Tn&&(Un(Tn.environmentEnabled,Tn.environmentIntensity),Wn(Tn))},prerender(){a&&(Gn(),Ir(),Z.prerender(a,n,Nr(),e,q),pr(a),mr(a),a.resetState())},render(r,o){if(!a)return;if(Gn(),Ir(),hn(e,q,kn),Xt(W,kn),lt(dn,kn),lt(mn,kn),i.cameraFill.visible){let t=e.getCenter();pn(q,t.lng,t.lat,0,An),ln(i.cameraFill,kn,An)}if(Vn.fromArray(o),Hn.copy(Vn).multiply(xn),t.projectionMatrix.copy(Hn),T&&Sa(G)&&xa(G,performance.now()*.001),D){let t=performance.now(),n=ne>0&&re?Math.min(.1,(t-ne)/1e3):0;n>0&&ie>0&&(O=(O+n*ie)%Math.max(1,te)),ne=t,Ro(D,K,O,ee,n),ho(K,t*.001),go(K,kn),Lo(D,t*.001);let r=Ye(e.getZoom(),q.lat);Io(D,r),Po(D,e.getZoom(),r),No(D,r)}if(k&&I){let n=performance.now(),r=we>0&&L?Math.min(.1,(n-we)/1e3):0;r>0&&R>0&&(Ce=(Ce+r*R)%Math.max(1,De)),we=n;let i=e.getCanvas();ic(I,k,z,Ce,n*.001,i.width,i.height,Ye(e.getZoom(),e.getCenter().lat),i.width/Math.max(1,i.clientWidth)),nr(z);let o=z.view===`particles`;if((o||z.view===`soft`)&&cn){let e=o?z.blurCells*3.2:z.blurCells;cn.update(a,e),I.uSoftField.value=cn.texture}z.view===`soft`&&!z.heatmapExtruded&&N&&cn&&ge&&(I.uReadFrost.value=0,ge.depthTest=!1,ge.blending=0,an.captureAndBlur(a,nn,t),I.uFrost.value=an.texture,I.uReadFrost.value=1,ge.depthTest=Me,ge.blending=1)}B&&hr(performance.now());let s=Wr();l&&(l.visible=!s&&b.animation!==`pillar`),Jr();let c=!s&&b.animation===`pillar`;d&&(d.visible=c),f&&(f.visible=c);let u=performance.now()*.001;if(!s&&l&&jt(b)&&(xt(dn,u),xt(mn,u),xt(gn,u)),c){let t=e.getCanvas();Et(mn,b.pillarBeaconSize,b.pillarStemSize??64,t.width,t.height,t.clientWidth),ft(gn,b.pillarStemSize??64)}!s&&l&&b.bloomEnabled?Bn.captureAndBlur(a,n,t,!0,b.bloomStrength,b.bloomRadius,b.bloomResolution):Bn.disable(),s?(Di(bn,Pn),Q.captureAndBlur(a,t,qr(),b,u,e.getZoom())):Q.disable(),a.resetState(),a.autoClear=!1,a.render(n,t),z.view===`soft`&&!z.heatmapExtruded&&N&&cn&&I&&(a.autoClear=!1,a.render(nn,t)),D&&(tn.present(a,t,Yt),a.autoClear=!1,a.render(en,t)),s?Q.composite(a):l&&b.bloomEnabled&&Bn.composite(a),a.resetState(),Dn.tick(),(T&&Sa(G)||D!==null||k!==null||B!==null||!s&&l&&jt(b)||s&&gt(b))&&e.triggerRepaint()},onRemove(){wr(),Jn(o),o=null,jr(),vr(c),c=null,Te(l),l=null,Te(d),d=null,Te(f),f=null,p=[],m=[],h=[],g=[],li(w),w=null,wa(T),T=null,Ta(E),E=null,rr(),Ca(G),zo(K),tn.dispose(),an.dispose(),cn?.dispose(),cn=null,Wt.dispose(),dn.dispose(),mn.dispose(),gn.dispose(),_n.dispose(),yn.dispose(),bn.dispose(),W.dispose(),Z.dispose(),Bn.dispose(),Q.dispose(),Sn?.dispose(),Sn=null,Cn?.dispose(),Cn=null,a=null}};function Er(){Te(d),d=null,Te(f),f=null}function Dr(){Te(l),l=null,Er(),g=[]}function Or(e){if(g=[],!b.enabled||b.animation!==`pillar`)return;let t=b.coverage??1;for(let n of e){let e=p[n],r=m[n],i=h[n];e&&r&&i&&Tt(r.id,t)&&g.push({lng:i.lng,lat:i.lat,x:e.x,y:e.y,z:e.z,sy:e.sy,adaptiveSize:e.adaptiveSize,scaleCap:e.scaleCap})}}function kr(n,r){if(!b.enabled||b.animation!==`pillar`||g.length===0)return null;let i=e.getCanvas(),a=i.clientWidth||1,o=i.clientHeight||1,s=Re(e.getZoom(),q.lat,X),c=mn.uniforms.uObjectTop?.value??1,l=b.pillarBeaconSize,u=b.pillarStemSize??64,d=null,f=1/0;for(let e of g){let i=Ne(Ke(e.adaptiveSize,s.metersPerPixel,X),e.scaleCap,s.collisionAware),p=fi(e.y,e.sy,c,i);v.set(e.x,p,e.z,1),v.applyMatrix4(t.projectionMatrix);let m=di(v.x,v.y,v.w,a,o);if(!m||!ui(n,r,m.x,m.y,l,u))continue;let h=Math.max(1,l)*.5,g=m.y-(Math.max(0,u)+h),_=(n-m.x)**2+(r-g)**2;_<f&&(f=_,d={lng:e.lng,lat:e.lat})}return d}function Ar(e){if(!b.enabled||!o||p.length===0||m.length===0){Dr();return}Pe(dn,b);let t=o.instanceMatrix.count,r=dt(o.geometry.uuid,b.animation);if(l&&l.instanceMatrix.count===t&&l.userData.sourceGeometryUuid===r||(Dr(),l=Dt(dn,t,J&&!X.enabled,o.geometry,b.animation),l&&n.add(l)),l&&St(l,p,m,e,b),Or(e),b.animation===`pillar`&&l){let r=dn.uniforms;tt(mn,b),$e(gn,b);let i=o?.userData.useWorldBevel?1:r.uObjectTop.value;Mt(mn,i,r.uPillarRadius.value),ut(gn,i,r.uPillarRadius.value),d&&f&&d.instanceMatrix.count===t||(Er(),d=rt(mn,t,J&&!X.enabled),f=it(gn,t,J&&!X.enabled),d&&n.add(d),f&&n.add(f)),d&&(St(d,p,m,e,b),d.computeBoundingSphere()),f&&(St(f,p,m,e,b),f.computeBoundingSphere())}else Er(),g=[]}function jr(){for(let e of s)Jn(e);s=[]}function Mr(){return o?[o,...s]:s}function Nr(){for(let e of Mr())if(e.count>0)return e;return w}function Pr(e){for(let t of Mr())Qn(t,e)}function Fr(){Jn(o),o=null,jr(),vr(c),c=null,Dr(),p=[],m=[],h=[],g=[],S=``,C={full3d:0,lod2d:0}}function Ir(t=!1){if(!o||p.length===0)return;let n=e.getCenter();pn(q,n.lng,n.lat,0,jn);let r=Re(e.getZoom(),q.lat,X),i=e.getCanvas(),a=i.clientWidth||i.width||1,l=i.clientHeight||i.height||1,u=yt(x.viewportCoverage,a,l,r.metersPerPixel),d=Ee(jn.x,jn.z,r.metersPerPixel,x,Math.min(a,l),u);if(!t&&d===S)return;S=d;let f=_t(p,jn.x,jn.z,x,u),h=s.length===0?[f.full3d]:He(f.full3d,e=>{let t=p[e];return t?We(Be(t.adaptiveSize,r.metersPerPixel,X,t.scaleCap)):s.length},s.length+1),g=Mr();for(let e=0;e<g.length;e++){let t=g[e],n=h[e]??[];Zn(t,p,n),mt(t,m,n,b)}Ar(f.full3d),c&&yr(c,p,f.lod2d,r),C={full3d:f.full3d.length,lod2d:f.lod2d.length,...h.length>1?{geometry:h.map(e=>e.length)}:{}},Y=C.full3d+C.lod2d}function Lr(t){let r=++Ut;if(li(w),w=null,Kn(),rr(),!t.points.length){Fr(),Y=0,Z.markDirty(),e.triggerRepaint();return}let i=Br(t.points)??{lng:0,lat:0};q=fn(i.lng,i.lat,0),xn=vn(q),W.vertexColors=!1,Gt(W,t.bevelEnabled&&t.bevelSize>1e-4&&In(t.primitive)),qt(W,`point`);let a=i=>{if(r!==Ut){i?.forEach(e=>e.dispose());return}x={...t.lod},b={...t.flagAura??et};let a={points:t.points,origin:q,primitive:t.primitive,quality:t.quality,icosphereSubdivisions:t.icosphereSubdivisions,bevelEnabled:t.bevelEnabled,bevelSize:t.bevelSize,bevelSegments:t.bevelSegments,material:W,baseScale:t.baseScale,heightScale:t.heightScale,colorMode:t.colorMode,colorProperty:t.colorProperty,colorRamp:t.colorRamp,opacityRandomMin:t.opacityRandomMin,opacityRandomMax:t.opacityRandomMax,frustumCulled:J&&!X.enabled},l=Yn({...a,geometry:i?.[0]}),u=x.enabled?Math.min(x.maxFull3d,l.length):l.length,d=i?.length?i:[void 0],f=[];for(let e of d){let t=Xn({...a,geometry:e},u);t&&f.push(t)}let g=f[0]??null,_=x.enabled?_r(gr(`#${W.color.getHexString()}`),l.length,t.colorMode!==`none`):null;if(r!==Ut){for(let e of f)Jn(e);vr(_)}else{Fr(),p=l,m=Ct(t.points),h=t.points.map(e=>({lng:e.lng,lat:e.lat})),o=g,s=f.slice(1),c=_,Y=l.length;for(let e of f)n.add(e);c&&n.add(c),En=``,S=``,Gn(!0),Ir(!0),Z.markDirty(),e.triggerRepaint()}};Xe(t.primitive)?Qr(t.primitive).then(e=>a(e)).catch(e=>{console.error(`[map-3d] Failed to load marker model "${t.primitive}"`,e)}):a()}function Rr(t){if(Ut+=1,Fr(),li(w),w=null,Kn(),rr(),Y=0,!t.areas.length){Z.markDirty(),e.triggerRepaint();return}let r=Vr(t.areas)??{lng:0,lat:0};q=fn(r.lng,r.lat,0),xn=vn(q),Gt(W,!1),qt(W,`area`),w=ci({areas:t.areas,origin:q,material:W,baseHeight:t.baseHeight,extrusionScale:t.extrusionScale,bevelEnabled:t.bevelEnabled,bevelSize:t.bevelSize,bevelSegments:t.bevelSegments,colorMode:t.colorMode,colorProperty:t.colorProperty,colorRamp:t.colorRamp,opacityRandomMin:t.opacityRandomMin,opacityRandomMax:t.opacityRandomMax,frustumCulled:J&&!X.enabled}),w&&(n.add(w),Kr(),Y=t.areas.length),En=``,Gn(!0),Z.markDirty(),e.triggerRepaint()}function zr(t){if(Ut+=1,Fr(),li(w),w=null,wa(T),T=null,Ta(E),E=null,rr(),Y=0,Z.markDirty(),!t.points.length){Mn=[],Nn=[],Fn=`idle`,wr(),ba(G,aa()),e.triggerRepaint();return}let r=Br(t.points)??{lng:0,lat:0};q=fn(r.lng,r.lat,0),xn=vn(q),Nn=t.points,Pn=t.settings.radiusMeters,Mn=t.fallbackWater?Hi(t.fallbackWater):[],ga(G,t.settings),T=Da({points:t.points,origin:q,material:G,settings:t.settings,colorMode:t.colorMode,colorProperty:t.colorProperty,colorRamp:t.colorRamp,frustumCulled:J}),E=ka({points:t.points,origin:q,material:G,stemMaterial:Wt,settings:t.settings,colorMode:t.colorMode,colorProperty:t.colorProperty,colorRamp:t.colorRamp,frustumCulled:!1}),T&&(n.add(T),Kr(),Y=T.count),E&&n.add(E),En=``,Gn(!0),Cr(),xr(),e.triggerRepaint()}function Hr(t){ga(G,t),va(Wt,t);let n=t.radiusMeters!==Pn;Pn=t.radiusMeters,T&&n&&xr(),E&&ya(Wt,e.getZoom(),Ye(e.getZoom(),q.lat)),e.triggerRepaint()}function Ur(t){x={...t},S=``,Ir(!0),e.triggerRepaint()}function Wr(){return b.enabled&&b.animation===`outline`}function Gr(){let e=w?.userData.areaFlagSpans;return Array.isArray(e)?e:[]}function Kr(){w&&ki(w.geometry,Gr(),b),T&&Oi(T,Nn,b)}function qr(){let e=[];return o&&l&&l.count>0&&e.push({mesh:l,material:_n}),w&&Gr().length>0&&e.push({mesh:w,material:yn}),T&&T.count>0&&e.push({mesh:T,material:bn}),e}function Jr(){let e=-.5,t=.5,n=o?.geometry.boundingBox;if(o){n||o.geometry.computeBoundingBox();let r=o.geometry.boundingBox;r&&(e=r.min.y,t=r.max.y)}let r=b.enabled&&b.animation===`pillar`&&b.pillarBase!==!1&&!!o;Kt(W,{enabled:r,intensity:b.pillarLight??1.15,reach:b.pillarHeight,bottom:e,top:t})}function Yr(t){b={...t},Pe(dn,t),Jr(),Kr(),S=``,Ir(!0),e.triggerRepaint()}function Xr(t){if(Qt(W,t),c){let e=c.material;e.color.set(t.color),e.opacity=t.opacity,e.transparent=t.transparent||t.opacity<1}Z.setCasterObjectOpacity(t.opacity),Z.markDirty(),e.triggerRepaint()}function Zr(t){Tn=t,sn(i,t),Un(t.environmentEnabled,t.environmentIntensity),Wn(t),e.triggerRepaint()}function ei(t){a&&(a.toneMapping=Vl[t.toneMapping],a.toneMappingExposure=t.exposure,a.transmissionResolutionScale=ue.clamp(t.transmissionResolutionScale,.1,1),a.shadowMap.enabled=!1,a.shadowMap.type=Hl[t.shadowMapType],a.outputColorSpace=Ul[t.outputColorSpace],i.directional.castShadow=!1,J=t.frustumCulled,Pr(J&&!X.enabled),Qn(l,J&&!X.enabled),Qn(d,J&&!X.enabled),Qn(f,J&&!X.enabled),Qn(c,!1),w&&(w.frustumCulled=J&&!X.enabled),T&&(T.frustumCulled=J),e.triggerRepaint())}function ti(t){X={...t},En=``,S=``,Pr(J&&!X.enabled),Qn(l,J&&!X.enabled),Qn(d,J&&!X.enabled),Qn(f,J&&!X.enabled),w&&(w.frustumCulled=J&&!X.enabled),Gn(!0),e.triggerRepaint()}function ni(t){Ut+=1,Fr(),li(w),w=null,Kn(),rr(),Y=0,Z.markDirty();let n=t.tracks;if(n.particleCount<1){e.triggerRepaint();return}let r=ro(n),i=Br(r)??{lng:53.3,lat:25.3};q=fn(i.lng,i.lat,0),xn=vn(q),mo(K,t.settings),re=t.settings.playing,ie=t.settings.hoursPerSecond,ee=t.settings.radiusMeters,te=n.frameCount,O=0,ne=0,D=Do(n,q,K,t.settings.radiusMeters),D&&(Yt.add(D.mesh),en.add(D.pathRibbon,D.pathNodes,D.stem,D.particles),Fo(D,t.settings),Y=1),Nn=r,Pn=t.settings.radiusMeters,Mn=t.fallbackWater?Hi(t.fallbackWater):[],Cr(),xr(),e.triggerRepaint()}function ri(t){if(!D)return;let n=Math.max(0,te-1);O=Math.min(n,Math.max(0,t)),ne=performance.now(),Ro(D,K,O,ee,0),e.triggerRepaint()}function ii(t){mo(K,t),D&&t.showParticles&&!D.particles.visible&&(D.lastFrame=NaN),D&&Fo(D,t),re=t.playing,ie=t.hoursPerSecond,ee=t.radiusMeters;let n=t.radiusMeters!==Pn;Pn=t.radiusMeters,D&&n&&(D.lastKernel=NaN,xr()),e.triggerRepaint()}function ai(t){if(z=t,L=t.playing,R=t.hoursPerSecond,Math.abs(t.frame-Oe)>1e-4&&(Ce=t.frame,Oe=t.frame,we=0),k&&fe&&(t.particlesPerCell!==ke||t.placement!==Ae)){ke=t.particlesPerCell,Ae=t.placement;let e=Fs(k,q,ke,Ae);A&&(n.remove(A),A.geometry.dispose()),A=new _e(e,fe),A.frustumCulled=!1,A.renderOrder=2,n.add(A),Y=Ds(k.rows*k.cols,z)}if(tr(t),nr(t),k&&I){let t=e.getCanvas();ic(I,k,z,Ce,performance.now()*.001,t.width,t.height,Ye(e.getZoom(),e.getCenter().lat),t.width/Math.max(1,t.clientWidth))}}function oi(t){Ut+=1,Fr(),li(w),w=null,Kn(),rr(),Y=0,Z.markDirty();let r=t.field;if(r.frameCount<1||r.rows<1||r.cols<1){e.triggerRepaint();return}q=js(r,(e,t)=>fn(e,t,0)),xn=vn(q);let i=Ys(r);ye=i.fieldTex,Se=i.windTex,I=Qs(r,ye,Se,q),fe=$s(I),pe=ec(I),ge=rc(I),F=nc(I),cn=new us(I,r.cols,r.rows),k=r,De=r.frameCount,ke=t.settings.particlesPerCell,Ae=t.settings.placement,Ce=t.settings.frame,Oe=t.settings.frame,we=0;let a=new _e(Fs(r,q,ke,Ae),fe);a.frustumCulled=!1,a.renderOrder=2,A=a,n.add(a);let o=new P(Ks(r,q),ge);o.frustumCulled=!1,o.renderOrder=1,N=o,nn.add(o),de=er(null,Ks(r,q),F),ai(t.settings),Y=Ds(r.rows*r.cols,t.settings),e.triggerRepaint()}function si(t){k&&(ai(t),Y=Ds(k.rows*k.cols,t),e.triggerRepaint())}function pi(t){Ut+=1,Fr(),li(w),w=null,Kn(),rr(),Y=0,Z.markDirty();let r=t.grid;if(r.cols<1||r.rows<1){e.triggerRepaint();return}q=Uc(r,(e,t)=>fn(e,t,0)),xn=vn(q),B=r,Fe=Jc(r),Ge=ol(r),Ze=Float32Array.from(Ge),ze=Yc(Ze,r.cols,r.rows),H=el(r,Fe,ze);let i=Wc(r,q),a=new P(qc(r,i,2),il(H));a.frustumCulled=!1,a.renderOrder=1;let o=new P(qc(r,i,1),al(H));o.frustumCulled=!1,o.renderOrder=2,Ve=a,Ue=o,n.add(a,o),st=t.settings.frame,vt=t.settings.frame,Y=r.cols*r.rows,mi(t.settings),cr(),sr(),e.triggerRepaint()}function mi(t){if(!B)return;let n=V;if(V=t,Math.abs(t.frame-vt)>1e-4&&(st=t.frame,vt=t.frame,bt=0),t.scenario!==n.scenario){let e=Rc(B,t.scenario)?.levels.length??1;st=Math.min(st,Math.max(0,e-1))}t.buildingSource!==n.buildingSource&&or(),(t.terrain!==Ht||t.terrain&&t.terrainExaggeration!==n.terrainExaggeration)&&ar(t.terrain,t.terrainExaggeration),t.scenario===`sim`&&n.scenario!==`sim`&&(It=``),Nt?.applySettings(t),t.flowLines&&!n.flowLines&&Nt?.reset(),hr(performance.now()),e.triggerRepaint()}function hi(t){if(!B)return;let n=Rc(B,V.scenario)?.levels.length??1;st=Math.min(Math.max(0,n-1),Math.max(0,t)),vt=st,bt=0,e.triggerRepaint()}return{layer:Tr,setMarkers:Lr,setAreas:Rr,setWaterGradients:zr,setOilSpill:ni,setDustStorm:oi,setFlood:pi,applyMaterial:Xr,applyLighting:Zr,applyRenderer:ei,applyZoomScaling:ti,applyWaterGradient:Hr,applyOilSpill:ii,applyDustStorm:si,applyFlood:mi,seekFlood:hi,resetFloodSim:fr,getFloodReadout:br,applyMarkerLod:Ur,applyFlagAura:Yr,getFps:()=>Dn.value,getInstanceCount:()=>Y,getLodStats:()=>C,getContactShadowStats:()=>Z.getStats(),getFlagAuraBloomStats:()=>Bn.getStats(),getFlagOutlineStats:()=>Q.getStats(),getWaterMaskStatus:()=>!T&&!D?`idle`:Fn===`ready`?`ready`:`empty`,getOilSpillHour:()=>D?Math.min(te,Math.floor(O)+1):0,seekOilSpill:ri,refreshDustStorm:()=>{ye&&(ye.needsUpdate=!0,e.triggerRepaint())},clearDustStorm:()=>{qn(),e.triggerRepaint()},setDustDepthTest:t=>{Me=t,ge&&(ge.depthTest=t),e.triggerRepaint()},getDustStormFrame:()=>k?Ce:0,getDustStormLabel:()=>k?cc(k,Ce):``,pickBeacon:kr,dispose:()=>{Ut+=1,wr(),Jn(o),o=null,jr(),vr(c),c=null,Te(l),l=null,Te(d),d=null,Te(f),f=null,p=[],m=[],h=[],g=[],li(w),w=null,wa(T),T=null,Ta(E),E=null,e.getLayer(Tr.id)&&e.removeLayer(Tr.id),rr(),Ca(G),zo(K),tn.dispose(),an.dispose(),cn?.dispose(),cn=null,Wt.dispose(),dn.dispose(),mn.dispose(),gn.dispose(),_n.dispose(),yn.dispose(),bn.dispose(),W.dispose(),Z.dispose(),Bn.dispose(),Q.dispose(),Sn?.dispose(),Sn=null,Cn?.dispose(),Cn=null,a=null}}}export{eo as a,Hr as c,Ln as d,ks as i,Nr as l,Kc as n,Pr as o,jc as r,zr as s,Wl as t,Cr as u};