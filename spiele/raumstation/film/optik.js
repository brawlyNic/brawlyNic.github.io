// Kamera-Optik der Zwischenszenen: Tiefenschärfe als Vorstufe der Nachbearbeitung (halb aufgelöst, damit sie am Handy flüssig bleibt).
import * as T from '../three.min.js';

export class Optik {
  constructor(renderer) {
    this.r = renderer; this.an = false; this.fokus = 3; this.blende = 0;      // blende: Unschärfe in Bildhöhen je Dioptrie
    const v = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const kopf = `uniform sampler2D b; uniform highp sampler2D tiefe; uniform float nah, fern, fokus, blende, seite; varying vec2 vU;
      float weit(vec2 u){ float z = texture2D(tiefe, u).r; return nah * fern / (fern - z * (fern - nah)); }
      float kreis(float d){ return clamp(blende * (1. / fokus - 1. / d), -.028, .022); }`;      // negativ: davor, positiv: dahinter
    const u = { b: { value: null }, tiefe: { value: null }, nah: { value: .1 }, fern: { value: 100 }, fokus: { value: 3 }, blende: { value: 0 }, seite: { value: 1 }, weich: { value: null } };
    const m = f => new T.ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: kopf + f, depthTest: false, depthWrite: false, blending: T.NoBlending });
    this.u = u;
    this.sammeln = m(`void main(){
      float hier = kreis(weit(vU)); vec3 s = vec3(0.); float g = 0., davor = 0.; const float N = 34.;
      float wurf = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283;
      for (float i = 0.; i < N; i++) { float r = sqrt((i + .5) / N) * .028, w = i * 2.39996 + wurf; vec2 u = vU + vec2(cos(w) / seite, sin(w)) * r;
        float k = kreis(weit(u)), gross = k < 0. ? -k : min(k, max(abs(hier), .0008));
        float a = smoothstep(r - .0035, r + .0005, gross) / (gross * gross * 9000. + .06); vec3 c = min(texture2D(b, u).rgb, vec3(14.));
        s += c * a; g += a; davor += k < 0. ? smoothstep(r - .0035, r + .0005, gross) : 0.; }
      float a0 = 1. / (hier * hier * 9000. + .06) * .12; s += min(texture2D(b, vU).rgb, vec3(14.)) * a0; g += a0;
      gl_FragColor = vec4(s / g, clamp(davor / N * 3.2, 0., 1.)); }`);
    this.mischen = m(`uniform sampler2D weich; void main(){ vec4 w = texture2D(weich, vU); float k = abs(kreis(weit(vU)));
      gl_FragColor = vec4(mix(texture2D(b, vU).rgb, w.rgb, clamp(max(smoothstep(.0009, .0034, k), w.a), 0., 1.)), 1.); }`);
  }
  // Wird von Nachbearbeitung.zeichne mit dem fertigen 3D-Bild gerufen und gibt das Bild für die nächsten Stufen zurück
  anwenden(post, kamera) {
    if (!this.an || this.blende <= 0) return post.bild;
    const b = post.bild.width, h = post.bild.height;
    if (this.halb?.width !== b >> 1 || this.halb?.height !== h >> 1) { this.weg(); this.halb = new T.WebGLRenderTarget(b >> 1, h >> 1, { type: T.HalfFloatType, depthBuffer: false }); this.ganz = new T.WebGLRenderTarget(b, h, { type: T.HalfFloatType, depthBuffer: false }); }
    const u = this.u; u.b.value = post.bild.texture; u.tiefe.value = post.bild.depthTexture; u.nah.value = kamera.near; u.fern.value = kamera.far; u.fokus.value = this.fokus; u.blende.value = this.blende; u.seite.value = b / h; u.weich.value = null;
    post.lauf(this.sammeln, this.halb); u.weich.value = this.halb.texture; post.lauf(this.mischen, this.ganz); return this.ganz;
  }
  weg() { this.halb?.dispose(); this.ganz?.dispose(); this.halb = this.ganz = null; }
}
