/* Kanpur - film look: contact shadows, wet-street reflections, sun shafts, haze towards the sun, bloom, focus in story scenes, colour. Skipped on Low graphics. */
const FXP = { on: false, dof: 0, foc: 3 };
function buildPost() {
  const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, un) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;' + f, uniforms: un, depthTest: false, depthWrite: false }), U = v => ({ value: v }), v2 = () => new T.Vector2();
  const DEP = `uniform sampler2D dp;uniform vec2 nf,th;float lz(vec2 q){float d=texture2D(dp,q).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}vec3 vp(vec2 q){float z=lz(q);return vec3((q*2.-1.)*th*z,-z);}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec3 nrm(vec2 q,vec3 P,vec2 px){vec3 a=vp(q+vec2(px.x,0.))-P,b=P-vp(q-vec2(px.x,0.)),c=vp(q+vec2(0.,px.y))-P,d=P-vp(q-vec2(0.,px.y));return normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));}`;
  const D = FXP.D = { dp: U(null), nf: U(v2()), th: U(v2()) }, dep = o => Object.assign(o, D);
  FXP.s = new T.Scene(); FXP.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); FXP.q = new T.Mesh(new T.PlaneGeometry(2, 2)); FXP.q.frustumCulled = false; FXP.s.add(FXP.q);
  FXP.bright = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(t,u+vec2(x,y)*p).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.3,l),1.);}', { t: U(null), p: U(v2()) });
  FXP.blur = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.38).rgb+texture2D(t,u-p*1.38).rgb)*.316;c+=(texture2D(t,u+p*3.23).rgb+texture2D(t,u-p*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: U(null), p: U(v2()) });
  FXP.down = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(t,u+vec2(x,y)*p).rgb,vec3(5.));gl_FragColor=vec4(c*.25,1.);}', { t: U(null), p: U(v2()) });
  /* Contact shadows: how much nearby geometry closes in on each point */
  FXP.ao = mk(DEP + `uniform vec2 px;void main(){vec2 u0=(floor(u/px)+.5)*px;vec3 P=vp(u0);float z=-P.z;if(z>170.){gl_FragColor=vec4(1.);return;}vec3 n=nrm(u0,P,px);float a=ign(gl_FragCoord.xy)*6.283,o=0.;float R=min(.85/(z*th.y*2.),.16);
  for(int i=0;i<12;i++){float f=(float(i)+.6)/12.;float t=a+float(i)*2.4;vec2 q=u+vec2(cos(t)*th.y/th.x,sin(t))*R*f;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec3 v=vp(q)-P;float d=dot(v,v);o+=max(0.,dot(v,n)-.012-z*.0022)/(d+.05)*(1.-smoothstep(.2,1.4,d));}
  float k=clamp(1.-o*.2,0.,1.);gl_FragColor=vec4(mix(k,1.,smoothstep(90.,170.,z)),0.,0.,1.);}`, dep({ px: U(v2()) }));
  FXP.aob = mk(DEP + 'uniform sampler2D t;uniform vec2 px;void main(){float z=lz(u),s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=u+(vec2(x,y)+.5)*px;float k=step(abs(lz(q)-z),.12+z*.03)+.001;s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(s/w);}', dep({ t: U(null), px: U(v2()) }));
  /* Wet roads mirror the street: march the reflected ray across the picture */
  FXP.ssr = mk(DEP + `uniform sampler2D t;uniform vec2 px;uniform mat4 cm;uniform float wet,tm;uniform vec3 top,hor;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){gl_FragColor=vec4(0.);vec2 u0=(floor(u/px)+.5)*px;vec3 P=vp(u0);float z=-P.z;if(z>130.)return;vec3 W=(cm*vec4(P,1.)).xyz;if(W.y>.4||W.y<-.5)return;vec3 n=nrm(u0,P,px),N=mat3(cm)*n;if(N.y<.93)return;
  float pd=smoothstep(.36,.62,ns(W.xz*.33)*.65+ns(W.xz*1.1)*.35);vec2 rp=vec2(ns(W.xz*9.+tm*1.5)-.5,ns(W.xz*9.-tm*1.5+7.)-.5)*mix(.09,.018,pd);vec3 up=normalize(transpose(mat3(cm))*vec3(rp.x,1.,rp.y));vec3 V=normalize(P),r=reflect(V,up);float F=.06+.94*pow(1.-max(dot(-V,up),0.),4.);
  float j=ign(gl_FragCoord.xy),s=.25,g=.25*j;vec3 c=mix(hor,top,clamp((mat3(cm)*r).y*1.4,0.,1.));float hit=0.;
  for(int i=0;i<26;i++){s*=1.23;g+=s;vec3 q=P+r*g;if(q.z>-.2)break;vec2 e=q.xy/(-q.z*th)*.5+.5;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float d=-q.z-lz(e);if(d>0.&&d<s*1.5+.35){vec2 k=smoothstep(vec2(0.),vec2(.09),e)*smoothstep(vec2(1.),vec2(.91),e);c=mix(c,min(texture2D(t,e).rgb,vec3(4.)),k.x*k.y);break;}}
  gl_FragColor=vec4(c,clamp(F*mix(.4,1.,pd)*wet*1.25,0.,.92)*(1.-smoothstep(60.,130.,z)));}`, dep({ t: U(null), px: U(v2()), cm: U(new T.Matrix4()), wet: U(0), tm: U(0), top: U(new T.Color()), hor: U(new T.Color()) }));
  FXP.rays = mk('uniform sampler2D dp,t;uniform vec2 sp;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 d=(sp-u)/22.;vec2 q=u+d*ign(gl_FragCoord.xy);float w=1.;vec3 s=vec3(0.);for(int i=0;i<22;i++){float k=step(.99999,texture2D(dp,q).x);s+=min(texture2D(t,q).rgb,vec3(1.6))*k*w*(1.-smoothstep(.05,.75,distance(q,sp)));w*=.94;q+=d;}gl_FragColor=vec4(s/15.,1.);}', { dp: D.dp, t: U(null), sp: U(v2()) });
  FXP.fin = mk(DEP + `uniform sampler2D t,a,b,o,r,g,f;uniform float sp,tm,wet,aoK,ssK,rayK,dof,foc,night,gold,ins;uniform vec3 sunD,sunC;uniform vec2 px;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec2 d=u-vec2(.5,.46);float rr=length(d);vec3 c=texture2D(t,u).rgb;
  if(aoK>0.){float k=texture2D(o,u).r;c*=mix(vec3(1.),mix(vec3(k*k*.25+k*.75,k,k),vec3(1.),smoothstep(.9,2.,max(c.r,max(c.g,c.b)))),aoK);}
  if(ssK>0.){vec4 m=texture2D(r,u);c=mix(c,m.rgb,m.a);}
  if(ins>0.){float z=lz(u);vec3 v=normalize(vec3((u*2.-1.)*th,-1.));float m=pow(max(dot(v,sunD),0.),6.);c+=sunC*m*(1.-exp(-z*.0035))*ins*step(z,1200.);}
  if(sp>.02){float m=sp*smoothstep(.2,.7,rr);float j=h(u+tm);vec3 s=c;for(int i=1;i<8;i++)s+=texture2D(t,u-d*m*(float(i)+j)*.022).rgb;c=mix(c,s/8.,min(1.,m*3.));}
  if(dof>.01){float z=lz(u);float k=clamp((abs(z-foc)-.55)/(foc*1.1),0.,1.)*dof;c=mix(c,texture2D(f,u).rgb,smoothstep(0.,.7,k));}
  if(rayK>0.)c+=texture2D(g,u).rgb*rayK;
  c+=texture2D(a,u).rgb*.42+texture2D(b,u).rgb*.5;float l=dot(c,vec3(.21,.71,.08));c=max(mix(vec3(l),c,1.07-wet*.08),0.);
  c*=mix(vec3(1.),vec3(1.05,.985,.97),gold);c*=1.-smoothstep(.5,1.05,rr)*.3;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 e=gl_FragColor.rgb;float y=dot(e,vec3(.3,.59,.11));e+=mix(mix(vec3(-.012,.004,.016),vec3(-.018,.0,.034),night),vec3(.014,.004,-.012),smoothstep(.1,.75,y));e=mix(e,smoothstep(0.,1.,e),.2);gl_FragColor.rgb=e+(h(u*3.+tm)-.5)*.01;}`, dep({ t: U(null), a: U(null), b: U(null), o: U(null), r: U(null), g: U(null), f: U(null), sp: U(0), tm: U(0), wet: U(0), aoK: U(0), ssK: U(0), rayK: U(0), dof: U(0), foc: U(3), night: U(0), gold: U(0), ins: U(0), sunD: U(new T.Vector3()), sunC: U(new T.Color()), px: U(v2()) }));
}
function sizePost() {
  if (!FXP.s) return; for (const k of ['m', 'a1', 'a2', 'b1', 'b2', 'o1', 'o2', 'r1', 'g1', 'f1', 'f2']) { if (FXP[k]) { FXP[k].depthTexture && FXP[k].depthTexture.dispose(); FXP[k].dispose(); FXP[k] = null; } } FXP.on = qual > 0 && G.set.film !== false && R.capabilities.isWebGL2; if (!FXP.on) return; const w = R.domElement.width, h = R.domElement.height, rt = (d, s) => new T.WebGLRenderTarget(Math.max(2, w / d | 0), Math.max(2, h / d | 0), { type: T.HalfFloatType, samples: s || 0, depthBuffer: !!s }); FXP.m = rt(1, qual > 1 ? 4 : 2); FXP.m.depthTexture = new T.DepthTexture(FXP.m.width, FXP.m.height, T.UnsignedIntType); FXP.a1 = rt(4); FXP.a2 = rt(4); FXP.b1 = rt(12); FXP.b2 = rt(12); FXP.o1 = rt(2); FXP.o2 = rt(2); if (qual > 1) FXP.r1 = rt(2); FXP.g1 = rt(4); FXP.f1 = rt(3); FXP.f2 = rt(3);
}
const sunV = new T.Vector3();
function renderPost(dt) {
  if (!FXP.on) { R.setRenderTarget(null); R.render(scene, cam); return; } const go = (m, to) => { FXP.q.material = m; R.setRenderTarget(to); R.render(FXP.s, FXP.c); }, blur = (a, b, o) => { const f = FXP.blur.uniforms; f.t.value = a.texture; f.p.value.set(1 / a.width, 0); go(FXP.blur, b); f.t.value = b.texture; f.p.value.set(0, 1 / a.height); go(FXP.blur, o || a); };
  R.setRenderTarget(FXP.m); R.render(scene, cam); const m = FXP.m, D = FXP.D, tH = Math.tan(cam.fov * Math.PI / 360), f = FXP.fin.uniforms, px = [1 / m.width, 1 / m.height]; D.dp.value = m.depthTexture; D.nf.value.set(cam.near, cam.far); D.th.value.set(tH * cam.aspect, tH);
  FXP.ao.uniforms.px.value.set(...px); go(FXP.ao, FXP.o1); FXP.aob.uniforms.t.value = FXP.o1.texture; FXP.aob.uniforms.px.value.set(1 / FXP.o1.width, 1 / FXP.o1.height); go(FXP.aob, FXP.o2); f.o.value = FXP.o2.texture; f.aoK.value = 1;
  const wet = IN.cur ? 0 : G.wet || 0, S = W.sky; f.ssK.value = 0; if (FXP.r1 && wet > .04) { const s = FXP.ssr.uniforms; s.t.value = m.texture; s.px.value.set(...px); s.cm.value.copy(cam.matrixWorld); s.wet.value = wet; s.tm.value = G.raining ? G.time % 50 : 0; s.top.value.copy(S.top.value); s.hor.value.copy(S.hor.value); go(FXP.ssr, FXP.r1); f.r.value = FXP.r1.texture; f.ssK.value = 1; }
  /* Sun: shafts between buildings and glowing haze, strongest near sunrise and sunset */
  sunV.copy(S.sun.value).normalize(); const low = clamp(1.25 - sunV.y * 1.5, .12, 1) * (1 - G.night) * (1 - wet * .7) * (IN.cur ? 0 : 1); f.gold.value = IN.cur ? 0 : low; f.sunC.value.copy(W.sun.color); sunV.transformDirection(cam.matrixWorldInverse); f.sunD.value.copy(sunV); f.ins.value = low * .5; f.rayK.value = 0;
  if (sunV.z < -.12 && low > .2) { const x = sunV.x / -sunV.z / (tH * cam.aspect) * .5 + .5, y = sunV.y / -sunV.z / tH * .5 + .5; if (x > -.6 && x < 1.6 && y > -.6 && y < 1.6) { const r = FXP.rays.uniforms; r.t.value = m.texture; r.sp.value.set(x, y); go(FXP.rays, FXP.g1); f.g.value = FXP.g1.texture; f.rayK.value = low * .34 * clamp((-sunV.z - .12) * 3, 0, 1); } }
  const b = FXP.bright.uniforms; b.t.value = m.texture; b.p.value.set(...px); go(FXP.bright, FXP.a1); blur(FXP.a1, FXP.a2); FXP.blur.uniforms.t.value = FXP.a1.texture; FXP.blur.uniforms.p.value.set(1 / FXP.a1.width, 0); go(FXP.blur, FXP.b1); blur(FXP.b1, FXP.b2); blur(FXP.b1, FXP.b2);
  f.dof.value = FXP.dof; f.foc.value = FXP.foc; if (FXP.dof > .01) { FXP.down.uniforms.t.value = m.texture; FXP.down.uniforms.p.value.set(...px); go(FXP.down, FXP.f1); blur(FXP.f1, FXP.f2); blur(FXP.f1, FXP.f2); f.f.value = FXP.f1.texture; }
  const v = G.player.car, s = v && G.mode === 'play' && G.set.blur !== false ? clamp((Math.abs(v.vf) - 13) / 26, 0, 1) : 0; f.sp.value = damp(f.sp.value, s, 4, dt || .016); f.t.value = m.texture; f.a.value = FXP.a1.texture; f.b.value = FXP.b1.texture; f.tm.value = G.time % 10; f.wet.value = wet; f.night.value = G.night; go(FXP.fin, null);
}
