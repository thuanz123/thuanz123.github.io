// Types the hobby words in the bio one after another, with the RGB-split layers in global.css
// flickering while it types; each new letter shows as a look-alike symbol before it settles,
// and three random typed letters show as look-alikes on every frame until the word is done.
// After a short hold the word glitches out (scrambles into random symbols and collapses) and
// the next word types in. With reduced motion the words simply swap.
(function () {
  var el = document.querySelector(".glitch-word");
  if (!el) return;

  var words;
  try { words = JSON.parse(el.getAttribute("data-words")); } catch (e) { return; }
  if (!words || !words.length) return;

  var START = 600;       // ms before the first word starts typing
  var TYPE = 150;        // ms per typed letter
  var FLICKER = 75;      // ms a new letter shows as a look-alike
  var MAX_CORRUPT = 3;   // typed letters shown as look-alikes on each frame
  var HOLD = 1200;       // ms the full word stays still
  var GLITCH = 650;      // ms of glitching out
  var GAP = 250;         // ms of empty space before the next word
  var FRAME = 90;        // ms per glitch frame
  var GLYPHS = "!<>-_\\/[]{}=+*^?#%&$@01".split("");
  var LOOKALIKES = {
    a: ["@", "4", "\u03b1", "\u03bb", "\u2202"],
    b: ["8", "\u00df", "6", "\u00fe"],
    c: ["(", "\u00a2", "\u00a9", "<"],
    d: ["\u2202", "\u00f0", "\u0111", "\u0257"],
    e: ["3", "\u20ac", "\u03b5", "\u00a3", "\u00eb"],
    f: ["\u0192", "\u03dd", "\u017f"],
    g: ["9", "6", "\u011f", "\u0260"],
    h: ["#", "\u0127", "\u043d", "\u0266"],
    i: ["1", "!", "|", "\u00ef", "\u00a1"],
    j: ["\u029d", "\u0249", "]"],
    k: ["\u03ba", "\u0137", "\u029e"],
    l: ["1", "|", "\u0142", "\u00a3"],
    m: ["\u0271", "\u20a5", "\u043c", "\u028d"],
    n: ["\u00f1", "\u03b7", "\u0438", "\u014b"],
    o: ["0", "\u00f8", "\u03c3", "\u00f6", "\u00b0"],
    p: ["\u03c1", "\u00fe", "\u00b6"],
    q: ["9", "\u03c6", "\u024b"],
    r: ["\u00ae", "\u044f", "\u027e", "\u0159"],
    s: ["5", "$", "\u00a7", "\u015b"],
    t: ["7", "+", "\u2020", "\u0167"],
    u: ["\u00b5", "\u00fc", "\u03c5", "\u028a"],
    v: ["\u221a", "\u03bd", "\u028b"],
    w: ["\u03c9", "\u0448", "\u0175"],
    x: ["\u00d7", "\u0436", "\u03c7"],
    y: ["\u00a5", "\u00fd", "\u03b3", "\u0447"],
    z: ["2", "\u017e", "\u0292"],
    ".": ["\u00b7", "\u02d9", "\u00b0", ","]
  };
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0;

  function show(text) {
    el.textContent = text;
    el.setAttribute("data-text", text);
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  // A symbol that still reads as the letter (leetspeak and look-alike letters), so the word
  // stays readable while it types. Characters without look-alikes get a random glyph.
  // Non-ASCII look-alikes are written as \u escapes so the file is plain ASCII.
  function glyphFor(ch) {
    var alikes = LOOKALIKES[ch.toLowerCase()];
    return alikes ? pick(alikes) : pick(GLYPHS);
  }

  function typeIn(word, done) {
    var start = performance.now();
    var length = word.length * TYPE;
    el.classList.add("is-glitching");
    (function frame() {
      var elapsed = performance.now() - start;
      if (elapsed >= length) {
        show(word);
        el.classList.remove("is-glitching");
        done();
        return;
      }
      var typed = Math.floor(elapsed / TYPE) + 1;
      var newest = elapsed % TYPE < FLICKER;
      // Up to MAX_CORRUPT random typed letters are look-alikes on each frame; the newest
      // letter is always one of them while it flickers in.
      var slots = [];
      for (var k = 0; k < typed; k++) if (word.charAt(k) !== " " && !(newest && k === typed - 1)) slots.push(k);
      var glitched = {};
      var budget = MAX_CORRUPT;
      if (newest && word.charAt(typed - 1) !== " ") { glitched[typed - 1] = true; budget--; }
      for (var n = 0; n < budget && slots.length; n++) {
        glitched[slots.splice(Math.floor(Math.random() * slots.length), 1)[0]] = true;
      }
      var out = "";
      for (var i = 0; i < typed; i++) {
        var ch = word.charAt(i);
        out += glitched[i] ? glyphFor(ch) : ch;
      }
      show(out);
      setTimeout(frame, FRAME);
    })();
  }

  function glitchOut(word, done) {
    var start = performance.now();
    el.classList.add("is-glitching");
    (function frame() {
      var t = Math.min((performance.now() - start) / GLITCH, 1);
      // The word holds its length for the first third, then collapses from the right.
      var keep = Math.round(word.length * Math.min(1, (1 - t) * 1.5));
      var out = "";
      for (var i = 0; i < keep; i++) {
        var ch = word.charAt(i);
        out += ch === " " || Math.random() < 0.3 ? ch : pick(GLYPHS);
      }
      show(out);
      if (t < 1) {
        setTimeout(frame, FRAME);
      } else {
        show("");
        el.classList.remove("is-glitching");
        done();
      }
    })();
  }

  function cycle() {
    var word = words[index];
    index = (index + 1) % words.length;
    typeIn(word, function () {
      setTimeout(function () {
        glitchOut(word, function () { setTimeout(cycle, GAP); });
      }, HOLD);
    });
  }

  if (reduced) {
    show(words[0]);
    setInterval(function () {
      index = (index + 1) % words.length;
      show(words[index]);
    }, 2500);
    return;
  }

  show("");
  setTimeout(cycle, START);
})();
