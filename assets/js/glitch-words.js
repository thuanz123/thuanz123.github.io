// Types the hobby words in the bio one after another, with the RGB-split layers in global.css
// flickering while it types; each new letter shows as a random glyph before it settles, and a
// few already-typed letters glitch into random glyphs at random.
// After a short hold the word glitches out (scrambles and collapses) and the next word types
// in. With reduced motion the words simply swap.
(function () {
  var el = document.querySelector(".glitch-word");
  if (!el) return;

  var words;
  try { words = JSON.parse(el.getAttribute("data-words")); } catch (e) { return; }
  if (!words || !words.length) return;

  var START = 600;       // ms before the first word starts typing
  var TYPE = 100;        // ms per typed letter
  var FLICKER = 50;      // ms a new letter shows as a random glyph
  var CORRUPT = 0.3;     // chance per frame that a typed letter shows as a random glyph
  var MAX_CORRUPT = 3;   // most typed letters glitched at once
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
      var corrupted = 0;
      var out = "";
      for (var i = 0; i < typed; i++) {
        var ch = word.charAt(i);
        if (ch === " ") { out += ch; continue; }
        // The newest letter starts as a symbol; a few earlier letters glitch at random.
        if ((i === typed - 1 && newest) ||
            (corrupted < MAX_CORRUPT && Math.random() < CORRUPT)) {
          out += randomGlyph();
          if (i !== typed - 1) corrupted++;
        } else {
          out += ch;
        }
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
