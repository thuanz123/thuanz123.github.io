// Cycles the hobby word in the bio with a glitch transition: the word holds, then its
// characters scramble while the RGB-split layers in global.css flicker, and it resolves
// into the next word. With reduced motion the words simply swap.
(function () {
  var el = document.querySelector(".glitch-word");
  if (!el) return;

  var words;
  try { words = JSON.parse(el.getAttribute("data-words")); } catch (e) { return; }
  if (!words || words.length < 2) return;

  var HOLD = 2400;       // ms a word stays still
  var GLITCH = 650;      // ms of scrambling between words
  var FRAME = 45;        // ms per scramble frame
  var GLYPHS = "!<>-_\\/[]{}=+*^?#%&$@01";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var index = 0;

  function show(text) {
    el.textContent = text;
    el.setAttribute("data-text", text);
  }

  function randomGlyph() {
    return GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
  }

  function glitchTo(from, to, done) {
    var start = performance.now();
    el.classList.add("is-glitching");
    (function frame() {
      var t = Math.min((performance.now() - start) / GLITCH, 1);
      var length = Math.round(from.length + (to.length - from.length) * t);
      // Characters lock into the new word from left to right over the second half.
      var settled = Math.floor(Math.max(0, t * 2 - 1) * to.length);
      var out = "";
      for (var i = 0; i < length; i++) {
        if (i < settled) out += to.charAt(i);
        else if (to.charAt(i) === " ") out += " ";
        else out += Math.random() < 0.25 ? (from.charAt(i) || randomGlyph()) : randomGlyph();
      }
      show(out);
      if (t < 1) {
        setTimeout(frame, FRAME);
      } else {
        show(to);
        el.classList.remove("is-glitching");
        done();
      }
    })();
  }

  function next() {
    var from = words[index];
    index = (index + 1) % words.length;
    var to = words[index];
    if (reduced) {
      show(to);
      setTimeout(next, HOLD + GLITCH);
    } else {
      glitchTo(from, to, function () { setTimeout(next, HOLD); });
    }
  }

  show(words[0]);
  setTimeout(next, HOLD);
})();
