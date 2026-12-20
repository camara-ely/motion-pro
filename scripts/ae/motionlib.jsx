{
"about": "motion-pro expression library. Import this file as footage, then in an expression: var L = footage('motionlib.jsx').sourceData; Times in seconds unless the argument says frames (nF). Keep the file name when copying comps between projects. Reduce Project deletes it.",
"F": 24,
"cb": function(x1, y1, x2, y2, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  var t = x;
  for (var i = 0; i < 14; i++) {
    var mt = 1 - t;
    var cx = 3*mt*mt*t*x1 + 3*mt*t*t*x2 + t*t*t - x;
    var dx = 3*mt*mt*x1 + 6*mt*t*(x2 - x1) + 3*t*t*(1 - x2);
    if (Math.abs(cx) < 1e-6 || Math.abs(dx) < 1e-6) break;
    t = t - cx/dx; if (t < 0) t = 0; if (t > 1) t = 1;
  }
  var m = 1 - t;
  return 3*m*m*t*y1 + 3*m*t*t*y2 + t*t*t;
},
"curve": function(name, u) {
  if (name === "enter") return this.cb(0.001, 0, 0, 1, u);
  if (name === "move") return this.cb(0.5, 0, 0.1, 1, u);
  if (name === "settle") return this.cb(0.333, 0, 0.15, 1, u);
  if (name === "exit") return this.cb(1, 0, 0.999, 1, u);
  if (name === "smooth") return u*u*(3 - 2*u);
  return u;
},
"tween": function(t, t0, dur, a, b, name) {
  var u = (t - t0)/dur; if (u <= 0) return a; if (u >= 1) return b;
  var e = this.curve(name, u);
  if (typeof a === "number") return a + (b - a)*e;
  var r = []; for (var i = 0; i < a.length; i++) r.push(a[i] + (b[i] - a[i])*e); return r;
},
"enter": function(t, t0, dur, a, b) { return this.tween(t, t0, dur, a, b, "enter"); },
"move": function(t, t0, dur, a, b) { return this.tween(t, t0, dur, a, b, "move"); },
"exit": function(t, t0, dur, a, b) { return this.tween(t, t0, dur, a, b, "exit"); },
"play": function(t, t0, keys) {
  var s = t - t0;
  if (s <= keys[0][0]) return keys[0][1];
  for (var i = 1; i < keys.length; i++) {
    if (s < keys[i][0]) return this.tween(s, keys[i-1][0], keys[i][0] - keys[i-1][0], keys[i-1][1], keys[i][1], keys[i-1][2]);
  }
  return keys[keys.length - 1][1];
},
"chipIn": function(t, t0) { return this.play(t, t0, [[0, 82, "enter"], [0.27, 100.9, "move"], [0.55, 100]]); },
"cardIn": function(t, t0) { return this.play(t, t0, [[0, 92, "enter"], [0.4, 101, "move"], [0.62, 100]]); },
"glassIn": function(t, t0) { return this.play(t, t0, [[0, 88, "settle"], [0.12, 86.5, "enter"], [0.45, 101, "settle"], [0.75, 100]]); },
"glassOut": function(t, t0) { return this.play(t, t0, [[0, 100, "settle"], [0.2, 98, "exit"], [0.75, 112]]); },
"pulse": function(t, t0, depth) { return this.play(t, t0, [[0, 100, "move"], [0.2, depth ? depth : 97, "move"], [0.55, 100]]); },
"fr": function(n) { return n/this.F; },
"typeOn": function(t, a, nF) {
  var u = (t - a)/this.fr(nF ? nF : 9);
  if (u <= 0) return 0; if (u >= 1) return 100;
  return 100*this.cb(0.25, 0.6, 0.4, 1, u);
},
"draw": function(t, a, nF) {
  var u = (t - a)/this.fr(nF ? nF : 12);
  if (u <= 0) return 0; if (u >= 1) return 100;
  return 100*this.curve("enter", u);
},
"countTo": function(t, a, v0, v1, nF, dec, pre, suf) {
  var u = (t - a)/this.fr(nF ? nF : 15);
  var e = u <= 0 ? 0 : (u >= 1 ? 1 : u);
  var v = v0 + (v1 - v0)*e;
  var s = Math.abs(v).toFixed(dec ? dec : 0);
  var z = parseFloat(s) === 0;
  var sg = z ? "" : (v < 0 ? "−" : ((pre === "+" && v1 > 0) ? "+" : ""));
  return sg + (pre && pre !== "+" ? pre : "") + s + (suf ? suf : "");
},
"flyIn": function(t, a, dx, dy, rot, nF) {
  var u = (t - a)/this.fr(nF ? nF : 7);
  if (u <= 0) return [dx, dy, rot, 0];
  if (u >= 1) return [0, 0, 0, 100];
  var e = this.curve("enter", u);
  return [dx*(1 - e), dy*(1 - e), rot*(1 - e), 100*Math.min(1, u*2.2)];
},
"push": function(t, a, dist, nF) {
  var u = (t - a)/this.fr(nF ? nF : 6);
  if (u <= 0) return 0; if (u >= 1) return dist;
  return dist*this.curve("move", u);
},
"impact": function(t, a, peak, nF) {
  var u = (t - a)/this.fr(nF ? nF : 8);
  if (u <= 0 || u >= 1) return 0;
  return peak*Math.sin(Math.PI*u);
},
"theme": function(t, S, nF) {
  var v = S.length ? S[0][1] : 0;
  for (var i = 1; i < S.length; i++) {
    var u = (t - S[i][0])/this.fr(nF ? nF : 6);
    if (u <= 0) break;
    v = S[i-1][1] + (S[i][1] - S[i-1][1])*(u >= 1 ? 1 : this.curve("move", u));
  }
  return v;
},
"mix": function(c0, c1, k) { return [c0[0]+(c1[0]-c0[0])*k, c0[1]+(c1[1]-c0[1])*k, c0[2]+(c1[2]-c0[2])*k, 1]; },
"arc3": function(t, a, A, B, y, d) {
  var u = (t - a)/d; if (u < 0) u = 0; if (u > 1) u = 1;
  var e = this.curve("move", u), m = 1 - e;
  return [m*m*m*A[0] + 3*m*m*e*A[0] + 3*m*e*e*B[0] + e*e*e*B[0],
          m*m*m*A[1] + 3*m*m*e*y + 3*m*e*e*y + e*e*e*B[1]];
},
"tilt": function(t, T, A, dur) {
  var r = 0, d = dur ? dur : 0.6;
  for (var i = 0; i < T.length; i++) { var u = (t - T[i])/d; if (u > 0 && u < 1) r += A*Math.sin(Math.PI*this.curve("move", u)); }
  return r;
},
"tick": function(t, base, amp, stepF, seed) {
  var k = Math.floor(t/this.fr(stepF ? stepF : 4));
  var x = Math.sin((k + (seed ? seed : 1))*12.9898)*43758.5453;
  return base + amp*(2*(x - Math.floor(x)) - 1);
},
"freezeWindow": function(t, a, b) { return t < a ? t : (t < b ? a : t - (b - a)); }
}
