// motion-pro · After Effects helper library (ExtendScript, ES3).
// Use: #include "lib.jsx" at the top of a script run by ae_run.sh.
// Rules baked in: the 3-curve system, Gaussian Blur with Repeat Edge Pixels OFF, safe error text.
var MP = {};
MP.W = $.global.__MP_RUN || (Folder.temp.fsName + "/motion-pro-run");   // set by ae_run.sh

// ---------- io ----------
MP.log = function (s) { var d = new Folder(MP.W); if (!d.exists) d.create(); var f = new File(MP.W + "/_log.txt"); f.encoding = "UTF-8"; f.lineFeed = "Unix"; f.open("a"); f.writeln(String(s)); f.close(); };
// Never "text" + e (or + array): in ExtendScript it throws inside the catch and hides the real error.
MP.err = function (e) { if (e === null || e === undefined) return "unknown error"; if (typeof e === "string") return e; var m = "error"; try { m = e.toString(); } catch (x) {} try { if (e.line) m += " line " + e.line; } catch (y) {} return m; };
MP.read = function (p) { var f = new File(p); f.encoding = "UTF-8"; if (!f.open("r")) throw "cannot open " + p; var t = f.read(); f.close(); return eval("(" + t + ")"); };
MP.args = function () { var f = new File(MP.W + "/_args.json"); return f.exists ? MP.read(f.fsName) : {}; };

// ---------- lookup ----------
MP.item = function (name, type) {
  for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it.name != name) continue;
    if (!type) return it;
    if (type == "comp" && it instanceof CompItem) return it;
    if (type == "folder" && it instanceof FolderItem) return it;
    if (type == "foot" && it instanceof FootageItem) return it; }
  return null; };
MP.folder = function (name) { return MP.item(name, "folder") || app.project.items.addFolder(name); };
MP.layer = function (comp, prefix, optional) { for (var j = 1; j <= comp.numLayers; j++) if (comp.layer(j).name.indexOf(prefix) == 0) return comp.layer(j); if (optional) return null; throw "no layer '" + prefix + "' in " + comp.name; };
MP.t = function (layer, name) { return layer.property("ADBE Transform Group").property("ADBE " + name); };   // "Position", "Scale", "Opacity", "Rotate Z", "Anchor Point"
MP.hex = function (h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; };
MP.checkProject = function (fileName) { if (!app.project.file || app.project.file.name != fileName) throw "open project is " + (app.project.file ? app.project.file.name : "unsaved") + ", expected " + fileName; };

// ---------- curves ----------
// influence pairs: [out of the first key, in of the second key]
MP.CURVES = { enter: [0.1, 100], move: [50, 90], settle: [33, 85], exit: [100, 0.1], smooth: [50, 50] };
MP._ease = function (prop, k, inInf, outInf) {
  var n = 1; try { n = prop.keyInTemporalEase(k).length; } catch (x) {}
  var a = [], b = [], i;
  for (i = 0; i < n; i++) { a.push(new KeyframeEase(0, Math.max(0.1, Math.min(100, inInf)))); b.push(new KeyframeEase(0, Math.max(0.1, Math.min(100, outInf)))); }
  prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
  prop.setTemporalEaseAtKey(k, a, b); };
// curve of the stretch between key k and key k+1: "enter" | "move" | "settle" | "exit" | "smooth" | "linear" | "hold"
MP.curve = function (prop, k, name) {
  if (name == "hold") { prop.setInterpolationTypeAtKey(k, prop.keyInInterpolationType(k), KeyframeInterpolationType.HOLD); return; }
  if (name == "linear") { prop.setInterpolationTypeAtKey(k, prop.keyInInterpolationType(k), KeyframeInterpolationType.LINEAR); if (k < prop.numKeys) prop.setInterpolationTypeAtKey(k + 1, KeyframeInterpolationType.LINEAR, prop.keyOutInterpolationType(k + 1)); return; }
  var c = MP.CURVES[name]; if (!c) throw "unknown curve " + name;
  var keepIn = 33; try { keepIn = prop.keyInTemporalEase(k)[0].influence; } catch (x) {}
  MP._ease(prop, k, keepIn, c[0]);
  if (k < prop.numKeys) { var keepOut = 33; try { keepOut = prop.keyOutTemporalEase(k + 1)[0].influence; } catch (y) {} MP._ease(prop, k + 1, c[1], keepOut); } };
// keys: [[t, value, curveToNext], ...] relative to t0 (same format as scripts/web/tokens.json)
MP.recipe = function (prop, t0, keys) {
  var i, idx = [];
  for (i = 0; i < keys.length; i++) prop.setValueAtTime(t0 + keys[i][0], keys[i][1]);
  for (i = 0; i < keys.length; i++) idx.push(prop.nearestKeyIndex(t0 + keys[i][0]));
  for (i = 0; i < keys.length - 1; i++) if (keys[i][2]) MP.curve(prop, idx[i], keys[i][2]); };
MP.keys = function (prop, list) { for (var i = 0; i < list.length; i++) prop.setValueAtTime(list[i][0], list[i][1]); };
// moves key k by dt keeping value, interpolation and ease
MP.moveKey = function (p, k, dt) { var t = p.keyTime(k), v = p.keyValue(k), ii = p.keyInInterpolationType(k), oi = p.keyOutInterpolationType(k), ie = null, oe = null; try { ie = p.keyInTemporalEase(k); oe = p.keyOutTemporalEase(k); } catch (x) {}
  p.removeKey(k); var n = p.addKey(t + dt); p.setValueAtKey(n, v); try { p.setInterpolationTypeAtKey(n, ii, oi); } catch (x2) {} try { if (ie) p.setTemporalEaseAtKey(n, ie, oe); } catch (x3) {} return n; };
// every key after time T moves dt (skips markers and time remap: moving the only time-remap key turns it off)
MP.shiftAfter = function (group, T, dt) { for (var i = 1; i <= group.numProperties; i++) { var p = group.property(i); if (p.matchName == "ADBE Time Remapping" || p.matchName == "ADBE Marker") continue;
  if (p.propertyType == PropertyType.PROPERTY) { try { var ts = [], k, q; for (k = 1; k <= p.numKeys; k++) if (p.keyTime(k) > T) ts.push(p.keyTime(k)); if (dt > 0) ts.reverse();
      for (q = 0; q < ts.length; q++) for (k = 1; k <= p.numKeys; k++) if (Math.abs(p.keyTime(k) - ts[q]) < 0.0005) { MP.moveKey(p, k, dt); break; } } catch (x) {} }
  else if (p.numProperties) MP.shiftAfter(p, T, dt); } };

// ---------- effects ----------
MP.fx = function (layer, matchName, vals) {
  var e = layer.property("ADBE Effect Parade").addProperty(matchName), nm = e.name;
  e = layer.property("ADBE Effect Parade").property(nm);   // adding invalidates references: fetch again
  if (matchName == "ADBE Gaussian Blur 2") e.property("ADBE Gaussian Blur 2-0003").setValue(0);   // Repeat Edge Pixels OFF, always
  for (var k in (vals || {})) e.property(k).setValue(vals[k]);
  return e; };
MP.motionBlur = function (comp) { comp.motionBlur = true; comp.shutterAngle = 180; comp.shutterPhase = -90;
  for (var i = 1; i <= comp.numLayers; i++) { var l = comp.layer(i); if (l.nullLayer || l.adjustmentLayer || (l instanceof CameraLayer)) continue; try { l.motionBlur = true; } catch (e) {} } };
// expression-based overshoot (inertia after the last key): native stand-in for bounce plugins. Measure the result.
MP.BOUNCE = function (amp, freq, decay) {
  return "amp=" + amp + ";freq=" + freq + ";decay=" + decay + ";n=0;\nif(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}\n" +
    "t=(n==0)?0:time-key(n).time;\nif(n>0&&t<1.5){v=velocityAtTime(key(n).time-thisComp.frameDuration/10);value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);}else{value}"; };

// ---------- text ----------
// o: {props:{matchName:value}, basedOn:1 chars|3 words, shape:1 square|2 rampUp, easeHigh, easeLow, mode:1 add|2 subtract, expression:"..."}
MP.animator = function (layer, name, o) {
  var anims = function () { return layer.property("ADBE Text Properties").property("ADBE Text Animators"); };
  anims().addProperty("ADBE Text Animator").name = name;
  var A = function () { return anims().property(name); };
  for (var k in o.props) { A().property("ADBE Text Animator Properties").addProperty(k); A().property("ADBE Text Animator Properties").property(k).setValue(o.props[k]); }
  if (o.expression) {   // Expression Selector must return an array [a, a, a]
    A().property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
    var es = A().property("ADBE Text Selectors").property(1);
    es.property("ADBE Text Range Type2").setValue(o.basedOn || 1);
    es.property("ADBE Text Expressible Amount").expression = o.expression; return A(); }
  A().property("ADBE Text Selectors").addProperty("ADBE Text Selector");
  var adv = A().property("ADBE Text Selectors").property(1).property("ADBE Text Range Advanced");
  adv.property("ADBE Text Range Type2").setValue(o.basedOn || 1);
  if (o.shape) adv.property("ADBE Text Range Shape").setValue(o.shape);
  if (o.mode) adv.property("ADBE Text Selector Mode").setValue(o.mode);
  if (o.easeHigh !== undefined) adv.property("ADBE Text Levels Max Ease").setValue(o.easeHigh);
  if (o.easeLow !== undefined) adv.property("ADBE Text Levels Min Ease").setValue(o.easeLow);
  return A(); };
// title word by word on the speech: Opacity 0, Position (0,dy), Blur; Words, Ramp Up, Ease High -50 / Low 100; Offset -100 -> 100
MP.titleByWord = function (layer, t0, t1, dy, blur) {
  var A = MP.animator(layer, "by word", { props: { "ADBE Text Opacity": 0, "ADBE Text Position 3D": [0, dy || 100, 0], "ADBE Text Blur": [blur || 15, blur || 15] }, basedOn: 3, shape: 2, easeHigh: -50, easeLow: 100 });
  var off = A.property("ADBE Text Selectors").property(1).property("ADBE Text Percent Offset");
  off.setValueAtTime(t0, -100); off.setValueAtTime(t1, 100); return A; };
// colour a character range (keyword highlight by colour only)
MP.colorRange = function (layer, start, end, rgb) {
  var p = layer.property("ADBE Text Properties").property("ADBE Text Document"), d = p.value;
  d.characterRange(start, end).fillColor = rgb; p.setValue(d); };

// ---------- footage ----------
MP.importFile = function (path, sequence) { var f = new File(path); if (!f.exists) throw "missing file: " + path;
  for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (!sequence && it instanceof FootageItem && it.file && it.file.fsName == f.fsName) return it; }
  var io = new ImportOptions(f); if (sequence) { io.sequence = true; io.forceAlphabetical = true; }
  var r = app.project.importFile(io); r.parentFolder = MP.folder("motion-pro · media"); return r; };
// swap the media of a layer keeping keys and effects; refit to cover the comp; mute the new audio
MP.swap = function (layer, path) { var f = MP.importFile(path); layer.replaceSource(f, false); var c = layer.containingComp;
  var s = 100 * Math.max(c.width / f.width, c.height / f.height) + 0.02; MP.t(layer, "Anchor Point").setValue([f.width / 2, f.height / 2]);
  MP.t(layer, "Scale").setValue([s, s]); MP.t(layer, "Position").setValue([c.width / 2, c.height / 2]); try { if (layer.hasAudio) layer.audioEnabled = false; } catch (e) {} return f; };
// put a take so that its event frame lands on cueTime (sounds and graphics keep their times)
MP.alignTo = function (layer, eventFrame, cueTime) { var fps = layer.containingComp.frameRate; layer.startTime = cueTime - eventFrame / fps; };
// relink every footage item found under dir (by "folder/file", then unique file name)
MP.relink = function (dir) { var pair = {}, uniq = {}, n = 0, miss = [], N = function (f) { return decodeURI(f.name); };
  (function walk(d) { var l = d.getFiles(); for (var i = 0; i < l.length; i++) { if (l[i] instanceof Folder) { walk(l[i]); continue; } var b = N(l[i]); pair[N(d) + "/" + b] = l[i]; uniq[b] = uniq[b] === undefined ? l[i] : null; } })(new Folder(dir));
  for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (!(it instanceof FootageItem) || !it.file) continue;
    var nm = N(it.file), f = pair[N(it.file.parent) + "/" + nm] || uniq[nm]; if (!f) { if (it.footageMissing) miss.push(nm); continue; }
    if (f.fsName == it.file.fsName && !it.footageMissing) continue; it.replace(f); n++; }
  return "relinked " + n + (miss.length ? " | NOT FOUND: " + miss.join(", ") : ""); };

// ---------- render ----------
// full resolution (half-res thins text in PNG layers); clears the queue before and after; saves
MP.render = function (comp, outPath, from, to, template) {
  var rq = app.project.renderQueue, i; for (i = rq.numItems; i >= 1; i--) try { rq.item(i).remove(); } catch (x) {}
  var f = new File(outPath); if (f.exists) f.remove();
  var it = rq.items.add(comp); it.setSetting("Resolution", "Full");
  it.timeSpanStart = from || 0; it.timeSpanDuration = (to || comp.duration) - (from || 0);
  var m = it.outputModule(1); m.applyTemplate(template || "H.264 - Match Render Settings - 40 Mbps"); m.file = f; rq.render();
  for (i = rq.numItems; i >= 1; i--) try { rq.item(i).remove(); } catch (y) {}
  app.project.save(); return outPath; };
