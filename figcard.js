// Key-figure cards: clicking a name in "Key figures" rolls down a card with life dates, nationality,
// a one-line description, the other movements they appear in, and notable works with pictures.
// Facts come from Wikidata (CC0); pictures come from Wikimedia Commons and load per chunk on demand.
(function () {
  var chunks = {};
  function loadChunk(i) {
    if (chunks[i]) return chunks[i];
    chunks[i] = new Promise(function (res) {
      var s = document.createElement("script"); s.src = "fig-img-" + i + ".js";
      s.onload = function () { res(); }; s.onerror = function () { res(); };
      document.head.appendChild(s);
    });
    return chunks[i];
  }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function era(y) { return y == null ? "?" : y < 0 ? Math.abs(y) + " BCE" : String(y); }
  function lifespan(f) {
    if (f.born || f.died) return era(f.born) + "–" + (f.died ? era(f.died) : "");
    if (f.from || f.to) return "active " + era(f.from) + "–" + (f.to ? era(f.to) : "");
    return "";
  }
  var SHORT = { "United Kingdom of Great Britain and Ireland": "United Kingdom", "Kingdom of Great Britain": "Great Britain", "United States of America": "United States", "Kingdom of the Netherlands": "Netherlands", "Russian Empire": "Russia", "German Reich": "Germany", "Kingdom of Prussia": "Prussia", "Kingdom of Italy": "Italy", "French Third Republic": "France" };
  function country(c) { return SHORT[c] || c; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

  function build(name) {
    var API = window.TREE_API, f = window.FIGURES && window.FIGURES[name];
    var card = h("div", "fig-card"), inner = h("div", "fig-inner"); card.appendChild(inner);
    var head = h("div", "fig-head"); inner.appendChild(head);
    var ph = h("div", "fig-portrait"); head.appendChild(ph);
    var meta = h("div", "fig-meta"); head.appendChild(meta);
    meta.appendChild(h("div", "fig-name", f ? f.label : name));
    var bits = [];
    if (f) { var ls = lifespan(f); if (ls) bits.push(ls); if (f.country.length) bits.push(country(f.country[f.country.length - 1])); }
    if (bits.length) meta.appendChild(h("div", "fig-dates", bits.join(" · ")));
    if (f && f.occ.length) meta.appendChild(h("div", "fig-occ", f.occ.map(cap).join(", ")));
    ph.textContent = (f ? f.label : name).split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join("");

    if (f && f.desc) inner.appendChild(h("p", "fig-desc", cap(f.desc) + "."));
    if (!f) inner.appendChild(h("p", "fig-desc", "No further details are recorded for this name."));

    var mv = API.all.filter(function (n) { return n.fig.indexOf(name) >= 0; });
    if (mv.length) {
      var s1 = h("div", "fig-sect"); s1.appendChild(h("h4", null, mv.length > 1 ? "Appears in " + mv.length + " movements" : "Appears in"));
      var c1 = h("div", "chips");
      mv.forEach(function (n) {
        var b = h("button", "chip go", n.name); b.style.setProperty("--c", n.lane.c);
        b.addEventListener("click", function () { API.select(n.id); }); c1.appendChild(b);
      });
      s1.appendChild(c1); inner.appendChild(s1);
    }

    var credits = [];
    if (f && f.works.length) {
      var s2 = h("div", "fig-sect"); s2.appendChild(h("h4", null, "Notable works"));
      var gal = h("div", "fig-gallery"), rest = h("ul", "fig-works");
      f.works.forEach(function (w) {
        var cap2 = w.label + (w.year ? " (" + era(w.year) + ")" : "");
        if (w.img) {
          var fig = h("figure", "fig-work"), box = h("div", "fig-img"); box.dataset.img = w.img;
          fig.appendChild(box); fig.appendChild(h("figcaption", null, cap2)); gal.appendChild(fig);
        } else rest.appendChild(h("li", null, cap2));
      });
      if (gal.childNodes.length) s2.appendChild(gal);
      if (rest.childNodes.length) s2.appendChild(rest);
      inner.appendChild(s2);
    }
    var foot = h("div", "fig-foot");
    var wl = h("a", null, f && f.wiki ? "Read more on Wikipedia ↗" : "Search Wikipedia ↗");
    wl.href = f && f.wiki ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(f.wiki.replace(/ /g, "_")) : "https://en.wikipedia.org/w/index.php?search=" + encodeURIComponent(name);
    wl.target = "_blank"; wl.rel = "noopener"; foot.appendChild(wl);
    var cr = h("details", "fig-credits"); cr.appendChild(h("summary", null, "Picture credits")); var crl = h("ul"); cr.appendChild(crl);
    foot.appendChild(cr); inner.appendChild(foot);

    // Pictures arrive with this figure's image chunk
    if (f) loadChunk(f.chunk).then(function () {
      var I = window.FIGIMG || {};
      function credit(k, what) {
        var m = I[k]; if (!m) return;
        var li = h("li"), a = h("a", null, what); a.href = m.page; a.target = "_blank"; a.rel = "noopener";
        li.appendChild(a); li.appendChild(document.createTextNode(" · " + m.author + " · " + m.license)); crl.appendChild(li); credits.push(k);
      }
      if (f.portrait && I[f.portrait]) {
        ph.textContent = ""; var im = new Image(); im.alt = "Portrait of " + f.label; im.src = I[f.portrait].src; ph.appendChild(im); ph.classList.add("has-img");
        credit(f.portrait, "Portrait of " + f.label);
      }
      inner.querySelectorAll(".fig-img").forEach(function (box) {
        var m = I[box.dataset.img]; if (!m) { box.parentNode.classList.add("no-img"); return; }
        var im = new Image(); im.alt = box.nextSibling.textContent; im.src = m.src; im.loading = "lazy"; box.appendChild(im);
        credit(box.dataset.img, box.nextSibling.textContent);
      });
      if (!credits.length) cr.hidden = true;
    });
    else cr.hidden = true;
    return card;
  }

  window.FigCards = {
    build: function (name) { var c = build(name); c.classList.add("open"); return c; },
    portrait: function (name) {
      var fg = window.FIGURES && window.FIGURES[name];
      if (!fg || !fg.portrait) return Promise.resolve(null);
      return loadChunk(fg.chunk).then(function () { var m = (window.FIGIMG || {})[fg.portrait]; return m ? m.src : null; });
    },
    toggle: function (name, btn, slot) {
      var wasOpen = btn.getAttribute("aria-expanded") === "true";
      slot.parentNode.querySelectorAll(".chip.fig").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      var old = slot.firstChild;
      if (old) {
        old.classList.remove("open");
        var drop = function () { if (old.parentNode) old.parentNode.removeChild(old); };
        window.TREE_API.reduce ? drop() : setTimeout(drop, 320);
      }
      if (wasOpen) return;
      btn.setAttribute("aria-expanded", "true");
      var card = build(name);
      if (old && old.parentNode) slot.insertBefore(card, old); else slot.appendChild(card);
      void card.offsetHeight; // commit the closed state so the roll-down transition runs
      card.classList.add("open");
    }
  };
})();
