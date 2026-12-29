/* Kanpur - film look: bloom, warm haze, speed blur, vignette. Skipped on Low graphics. */
const FXP = { on: false };
function buildPost() {
  const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, un) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;' + f, uniforms: un, depthTest: false, depthWrite: false });
  FXP.s = new T.Scene(); FXP.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); FXP.q = new T.Mesh(new T.PlaneGeometry(2, 2)); FXP.q.frustumCulled = false; FXP.s.add(FXP.q);
  FXP.bright = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(t,u+vec2(x,y)*p).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.1,l),1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
  FXP.blur = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.38).rgb+texture2D(t,u-p*1.38).rgb)*.316;c+=(texture2D(t,u+p*3.23).rgb+texture2D(t,u-p*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
  FXP.fin = mk(`uniform sampler2D t,a,b;uniform float sp,tm,warm,wet;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec2 d=u-vec2(.5,.46);float r=length(d);vec3 c=texture2D(t,u).rgb;if(sp>.02){float m=sp*smoothstep(.2,.7,r);float j=h(u+tm);vec3 s=c;for(int i=1;i<8;i++)s+=texture2D(t,u-d*m*(float(i)+j)*.022).rgb;c=mix(c,s/8.,min(1.,m*3.));}
  c+=texture2D(a,u).rgb*.5+texture2D(b,u).rgb*.55;float l=dot(c,vec3(.21,.71,.08));c=mix(vec3(l),c,1.1-wet*.25);c*=mix(vec3(1.),vec3(1.07,1.,.89),warm);c+=vec3(.012,.006,-.004)*warm;c*=1.-smoothstep(.45,.98,r)*.42;gl_FragColor=vec4(max(c,0.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=mix(gl_FragColor.rgb,smoothstep(0.,1.,gl_FragColor.rgb),.22)+(h(u*3.+tm)-.5)*.014;}`, { t: { value: null }, a: { value: null }, b: { value: null }, sp: { value: 0 }, tm: { value: 0 }, warm: { value: 1 }, wet: { value: 0 } });
}
function sizePost() {
  if (!FXP.s) return; for (const k of ['m', 'a1', 'a2', 'b1', 'b2']) FXP[k] && FXP[k].dispose(); FXP.on = qual > 0 && G.set.film !== false && R.capabilities.isWebGL2; if (!FXP.on) return; const w = R.domElement.width, h = R.domElement.height, rt = (d, s) => new T.WebGLRenderTarget(Math.max(2, w / d | 0), Math.max(2, h / d | 0), { type: T.HalfFloatType, samples: s || 0, depthBuffer: !!s }); FXP.m = rt(1, qual > 1 ? 4 : 2); FXP.a1 = rt(4); FXP.a2 = rt(4); FXP.b1 = rt(12); FXP.b2 = rt(12);
}
function renderPost(dt) {
  if (!FXP.on) { R.setRenderTarget(null); R.render(scene, cam); return; } const go = (m, to) => { FXP.q.material = m; R.setRenderTarget(to); R.render(FXP.s, FXP.c); }, blur = (a, b, o) => { const f = FXP.blur.uniforms; f.t.value = a.texture; f.p.value.set(1 / a.width, 0); go(FXP.blur, b); f.t.value = b.texture; f.p.value.set(0, 1 / a.height); go(FXP.blur, o || a); };
  R.setRenderTarget(FXP.m); R.render(scene, cam); const b = FXP.bright.uniforms; b.t.value = FXP.m.texture; b.p.value.set(1 / FXP.m.width, 1 / FXP.m.height); go(FXP.bright, FXP.a1); blur(FXP.a1, FXP.a2); FXP.blur.uniforms.t.value = FXP.a1.texture; FXP.blur.uniforms.p.value.set(1 / FXP.a1.width, 0); go(FXP.blur, FXP.b1); blur(FXP.b1, FXP.b2); blur(FXP.b1, FXP.b2);
  const f = FXP.fin.uniforms, v = G.player.car, s = v && G.mode === 'play' && G.set.blur !== false ? clamp((Math.abs(v.vf) - 13) / 26, 0, 1) : 0; f.sp.value = damp(f.sp.value, s, 4, dt || .016); f.t.value = FXP.m.texture; f.a.value = FXP.a1.texture; f.b.value = FXP.b1.texture; f.tm.value = G.time % 10; f.warm.value = IN.cur ? .5 : lerp(1, .25, G.night); f.wet.value = G.wet || 0; go(FXP.fin, null);
}
