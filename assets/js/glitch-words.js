// Types the hobby words in the bio one after another. Each new letter flickers as a random
// glyph with a flash of the RGB split before it settles; after a short hold the word glitches
// out (scrambles and collapses while the RGB-split layers in global.css flicker) and the next
// word types in. With reduced motion the words simply swap.
(function () {
  var el = document.querySelector(".glitch-word");
  if (!el) return;

  var words;
  try { words = JSON.parse(el.getAttribute("data-words")); } catch (e) { return; }
  if (!words || !words.length) return;

  var START = 600;       // ms before the first word starts typing
  var TYPE = 100;        // ms per typed letter
  var FLICKER = 60;      // ms a new letter shows as a random glyph with the RGB split
  var HOLD = 800;        // ms the full word stays still
  var GLITCH = 450;      // ms of glitching out
  var GAP = 150;         // ms of empty space before the next word
  var FRAME = 40;        // ms per glitch frame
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

  function typeIn(word, done) {
    var i = 0;
    (function step() {
      if (i >= word.length) { done(); return; }
      var typed = word.slice(0, i);
      var ch = word.charAt(i);
      i++;
      if (ch === " ") { show(typed + ch); setTimeout(step, TYPE); return; }
      show(typed + randomGlyph());
      el.classList.add("is-glitching");
      setTimeout(function () {
        el.classList.remove("is-glitching");
        show(typed + ch);
        setTimeout(step, TYPE - FLICKER);
      }, FLICKER);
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
        out += ch === " " || Math.random() < 0.3 ? ch : randomGlyph();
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
