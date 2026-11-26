(function () {
  var LANES = [
    { k: "art", name: "Art", c: "var(--art)", fb: ["#efe6da", "#b0442d", "#2a2a2a"] },
    { k: "architecture", name: "Architecture", c: "var(--arch)", fb: ["#ece6d6", "#8a6a1f", "#2a2a2a"] },
    { k: "philosophy", name: "Philosophy", c: "var(--phil)", fb: ["#e6e9f2", "#3a51a3", "#c0392b"] },
    { k: "music", name: "Music", c: "var(--mus)", fb: ["#e2efec", "#1f7a72", "#2a2a2a"] },
    { k: "literature", name: "Literature", c: "var(--lit)", fb: ["#f0e4ee", "#8a3a78", "#2a2a2a"] }
  ];
  var Y0 = 1796, Y1 = 2030, TODAY = 2026;
  var AXIS = 34, HEAD = 46, ROW = 44, GAP = 14, R = 15, DUR = 650;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var all = [], byId = {}, kids = {};
  LANES.forEach(function (L) {
    (window.TREES[L.k] || []).forEach(function (n) { n.lane = L; all.push(n); byId[n.id] = n; });
  });
  all.forEach(function (n) { (kids[n.p] = kids[n.p] || []).push(n); });
  Object.keys(kids).forEach(function (k) { kids[k].sort(function (a, b) { return a.s - b.s; }); });
  function childrenOf(id) { return kids[id] || []; }
  function depth(n) { var d = 0; while (n.p) { n = byId[n.p]; d++; } return d; }

  var open = new Set(), laneOpen = new Set(LANES.map(function (l) { return l.k; }));
  // Focus: hide whole disciplines, or isolate the selected movement's lineage and its links to other disciplines
  var hiddenLanes = new Set(), isolate = false, focusIds = null;
  function ancestorsOf(id, set) { var n = byId[id]; while (n) { set.add(n.id); n = byId[n.p]; } }
  function computeFocus() {
    if (!isolate || !byId[sel]) { focusIds = null; return; }
    var f = new Set();
    ancestorsOf(sel, f);
    childrenOf(sel).forEach(function (c) { f.add(c.id); });
    CROSS.forEach(function (c) {
      if (c[0] === sel) ancestorsOf(c[1], f);
      if (c[1] === sel) ancestorsOf(c[0], f);
    });
    focusIds = f;
  }
  function inFocus(n) { return !hiddenLanes.has(n.lane.k) && (!focusIds || focusIds.has(n.id)); }
  var sel = "romantic", query = "", prevPos = {}, mode = "lanes", lastLanes = [];
  // Documented cross-discipline influences, drawn in the overlapped view
  var CROSS = [
    ["nouveau", "a-nouveau", "The same movement in painting, posters and buildings"],
    ["romantic", "p-idealism", "German Romantic painters and Idealist philosophers shared ideas of the sublime, nature and spirit"],
    ["romantic", "a-gothrev", "Romantic longing for the Middle Ages fed the Gothic Revival"],
    ["preraph", "a-gothrev", "John Ruskin championed both the Pre-Raphaelites and Gothic architecture"],
    ["hudson", "p-transc", "Emerson's and Thoreau's reverence for nature ran parallel to the Hudson River painters"],
    ["realism", "p-comte", "Positivism's faith in observed fact matched Realism's refusal to idealise"],
    ["a-arts", "p-marx19", "William Morris tied Arts and Crafts to socialism and the dignity of labour"],
    ["a-iron", "impress", "Monet and Caillebotte painted the new iron-and-glass railway stations"],
    ["neoclass", "a-neo", "The same classical revival in painting and building"],
    ["harlem", "p-negritude", "Harlem Renaissance writers directly inspired the Négritude poets in Paris"],
    ["romantic", "m-romantic", "The same Romantic ideals of feeling, nature and the sublime in painting and music"],
    ["l-romantic", "m-romantic", "Schubert and Schumann set Romantic poets such as Goethe and Heine to music"],
    ["l-romantic", "romantic", "Romantic poets and painters shared the cult of nature and the individual"],
    ["impress", "m-impress", "Debussy's music borrowed Impressionist painting's blurred light and colour"],
    ["l-symbol", "m-impress", "Debussy's Prélude à l'après-midi d'un faune sets Mallarmé's Symbolist poem"],
    ["l-symbol", "nouveau", "Symbolist poets and painters shared a language of dream, myth and suggestion"],
    ["l-aesthetic", "nouveau", "Aubrey Beardsley's Art Nouveau drawings illustrated Wilde's Salome"],
    ["express", "m-modern", "Schoenberg painted and exhibited with Kandinsky's Blaue Reiter group"],
    ["m-wagner", "p-exist19", "Nietzsche was Wagner's friend and champion, then his fiercest critic"],
    ["l-realism", "realism", "Realist novels and Realist painting both turned to ordinary, unidealised life"],
    ["l-natural", "p-comte", "Zola modelled the 'experimental novel' on positivist science"],
    ["l-amren", "p-transc", "Whitman and Melville wrote in the circle and shadow of Emerson's Transcendentalism"],
    ["l-surreal", "surreal", "Breton led Surrealism in both writing and painting"],
    ["dada", "l-surreal", "Dada sound poems and collage texts came from the same Zurich and Paris groups"],
    ["l-exist", "p-exist", "Sartre and Camus wrote novels and plays alongside their philosophy"],
    ["l-harlem", "harlem", "The same Harlem movement in writing and visual art"],
    ["l-harlem", "m-jazz", "Langston Hughes's jazz poetry drew on Harlem's music"],
    ["l-beat", "m-bebop", "Kerouac and Ginsberg modelled their spontaneous prose on bebop improvisation"],
    ["minimal", "m-minimal", "Minimalist music and sculpture shared repetition and simple units"],
    ["dada", "m-avant", "John Cage's chance music owed much to Duchamp"],
    ["pop", "m-rock", "Warhol managed and designed for the Velvet Underground"],
    ["m-electronic", "digital", "Electronic music and digital art share tools and scenes"],
    ["m-hiphop", "street", "Hip hop and graffiti grew up together in the Bronx"],
    ["l-postmod", "p-poststruct", "Postmodern fiction and post-structuralist theory questioned meaning and authorship together"],
    ["l-postcol", "p-postcol", "Postcolonial writers and theorists answered colonial narratives together"],
    ["cubism", "a-intl", "Le Corbusier's Purism grew out of Cubism and shaped his buildings"],
    ["destijl", "a-bauhaus", "Theo van Doesburg's De Stijl courses in Weimar pushed the Bauhaus toward pure geometry"],
    ["construct", "a-construct", "Constructivist art became a way of building"],
    ["p-posit", "a-bauhaus", "Carnap, Neurath and other Vienna Circle members lectured at the Bauhaus"],
    ["p-exist", "abex", "Existentialist ideas of freedom and authentic action framed Abstract Expressionism"],
    ["p-pheno", "minimal", "Merleau-Ponty's phenomenology shaped how Minimalists thought about the viewer's body"],
    ["p-critical", "pop", "Adorno's critique of the 'culture industry' is the backdrop Pop Art played against"],
    ["p-poststruct", "a-decon", "Derrida worked with Eisenman and Tschumi; deconstruction gave the movement its name"],
    ["p-env", "a-sustain", "Environmental ethics underpins sustainable design"],
    ["p-mind", "digital", "Theories of computation and AI feed digital and generative art"]
  ];
  function crossOf(id) {
    return CROSS.filter(function (c) { return c[0] === id || c[1] === id; })
      .map(function (c) { return { n: byId[c[0] === id ? c[1] : c[0]], why: c[2] }; });
  }

  var chart = d3.select("#chart");
  var svg = chart.append("svg").attr("role", "group").attr("aria-label", "Timeline of movements since 1900");
  var defs = svg.append("defs");
  defs.append("clipPath").attr("id", "circ").attr("clipPathUnits", "objectBoundingBox")
    .append("circle").attr("cx", .5).attr("cy", .5).attr("r", .5);
  var gBg = svg.append("g"), gWar = gBg.append("g").attr("class", "war"), gTick = gBg.append("g").attr("class", "axis"),
      gToday = gBg.append("g").attr("class", "today"), gLanes = svg.append("g"), gLinks = svg.append("g"), gCross = svg.append("g"), gNodes = svg.append("g"), gSats = svg.append("g");
  var x;

  function fmt(y) { return y >= TODAY ? "present" : String(y); }
  function matches(n) { return query && (n.name + " " + n.fig.join(" ")).toLowerCase().indexOf(query) >= 0; }

  function layout() {
    var items = [], pos = {}, y = AXIS + 8;
    function walk(list) {
      list.filter(inFocus).forEach(function (n) {
        pos[n.id] = { x: x(Math.max(n.s, Y0)), y: y + ROW / 2 };
        items.push({ type: "node", n: n });
        y += ROW;
        if (open.has(n.id) || focusIds) walk(childrenOf(n.id));
      });
    }
    if (mode === "overlap") {
      // One interleaved chronology: every root from all three disciplines, ordered by start year
      y += 6;
      walk(all.filter(function (n) { return !n.p; }).sort(function (a, b) { return a.s - b.s; }));
      return { items: items, pos: pos, H: y + GAP + AXIS };
    }
    LANES.filter(function (L) { return !hiddenLanes.has(L.k) && (!focusIds || all.some(function (n) { return n.lane === L && focusIds.has(n.id); })); }).forEach(function (L) {
      items.push({ type: "lane", L: L, y: y });
      y += HEAD;
      if (laneOpen.has(L.k)) walk(all.filter(function (n) { return n.lane === L && !n.p; }));
      y += GAP;
    });
    return { items: items, pos: pos, H: y + AXIS };
  }

  function linkPath(p, c) {
    var r = Math.max(0, Math.min(10, c.x - p.x, c.y - p.y - R));
    return "M" + p.x + "," + (p.y + R) + "V" + (c.y - r) + "Q" + p.x + "," + c.y + " " + (p.x + r) + "," + c.y + "H" + Math.max(p.x + r, c.x - R);
  }
  function visibleAnchor(id, pos) { var n = byId[id]; while (n && !pos[n.id]) n = byId[n.p]; return n ? pos[n.id] : null; }

  function render(animate) {
    computeFocus();
    var W = Math.max(1000, chart.node().clientWidth);
    x = d3.scaleLinear([Y0, Y1], [56, W - 90]);
    var Lo = layout(), pos = Lo.pos, H = Lo.H;
    var t = svg.transition().duration(animate && !reduce ? DUR : 0).ease(d3.easeCubicInOut);
    svg.attr("width", W).transition(t).attr("height", H);
    svg.classed("dim", !!query);

    // Background: World War bands, decade ticks top and bottom, today marker
    var wars = gWar.selectAll("g").data([[1803, 1815, "Napoleonic"], [1861, 1865, "US Civil War"], [1914, 1918, "WWI"], [1939, 1945, "WWII"]]).join(function (e) {
      var g = e.append("g"); g.append("rect"); g.append("text"); return g;
    });
    wars.select("rect").attr("x", function (d) { return x(d[0]); }).attr("width", function (d) { return x(d[1]) - x(d[0]); }).attr("y", AXIS).transition(t).attr("height", H - AXIS * 2);
    wars.select("text").attr("x", function (d) { return (x(d[0]) + x(d[1])) / 2; }).attr("text-anchor", "middle").attr("y", AXIS - 4).text(function (d) { return d[2]; });
    var dec = d3.range(1800, 2031, 10), every = W > 1500 ? 10 : 20;
    var ticks = gTick.selectAll("g").data(dec).join(function (e) {
      var g = e.append("g").attr("class", "tick"); g.append("line"); g.append("text").attr("class", "a"); g.append("text").attr("class", "b"); return g;
    });
    ticks.select("line").attr("x1", x).attr("x2", x).attr("y1", AXIS).transition(t).attr("y2", H - AXIS);
    function lab(d) { return d % every ? "" : String(d); }
    ticks.select(".a").attr("x", x).attr("y", 18).attr("text-anchor", "middle").text(lab);
    ticks.select(".b").attr("x", x).attr("text-anchor", "middle").text(lab).transition(t).attr("y", H - 12);
    var td = gToday.selectAll("line").data([TODAY]).join("line").attr("x1", x).attr("x2", x).attr("y1", AXIS);
    td.transition(t).attr("y2", H - AXIS);

    // Lane headers
    var laneItems = Lo.items.filter(function (i) { return i.type === "lane"; });
    if (laneItems.length) lastLanes = laneItems; else laneItems = lastLanes;
    gLanes.selectAll("g.lane-head").data(laneItems, function (d) { return d.L.k; })
      .join(function (e) {
        var g = e.append("g").attr("class", "lane-head").attr("tabindex", 0).attr("role", "button")
          .style("--c", function (d) { return d.L.c; }).attr("transform", function (d) { return "translate(0," + d.y + ")"; });
        g.append("rect").attr("y", 0).attr("height", HEAD - 8);
        g.append("text").attr("class", "t").attr("x", 16).attr("y", 26);
        g.append("text").attr("class", "n").attr("y", 25);
        g.on("click", function (ev, d) { toggleLane(d.L.k); })
          .on("keydown", function (ev, d) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggleLane(d.L.k); } });
        return g;
      })
      .classed("gone", mode === "overlap").attr("tabindex", mode === "overlap" ? -1 : 0)
      .each(function (d) {
        var g = d3.select(this), total = all.filter(function (n) { return n.lane === d.L; }).length;
        g.attr("aria-expanded", laneOpen.has(d.L.k)).attr("aria-label", d.L.name + " lane, " + total + " movements");
        g.select("rect").attr("width", W);
        g.select(".t").text((laneOpen.has(d.L.k) ? "▾ " : "▸ ") + d.L.name);
        g.select(".n").attr("x", 16 + g.select(".t").node().getComputedTextLength() + 14).text(total + " movements" + (laneOpen.has(d.L.k) ? "" : " · folded"));
      })
      .transition(t).attr("transform", function (d) { return "translate(0," + d.y + ")"; });

    // Branch links
    var linkData = Lo.items.filter(function (i) { return i.type === "node" && i.n.p && pos[i.n.p]; }).map(function (i) { return i.n; });
    gLinks.selectAll("path.link").data(linkData, function (n) { return n.id; })
      .join(
        function (e) {
          return e.append("path").attr("class", "link").style("--c", function (n) { return n.lane.c; })
            .attr("d", function (n) { var p = prevPos[n.p] || pos[n.p]; return linkPath(p, p); }).attr("opacity", 0);
        },
        function (u) { return u; },
        function (x2) {
          x2.transition(t).attr("opacity", 0).attr("d", function (n) { var a = visibleAnchor(n.p, pos) || prevPos[n.p]; return a ? linkPath(a, a) : null; }).remove();
        })
      .transition(t).attr("opacity", 1).attr("d", function (n) { return linkPath(pos[n.p], pos[n.id]); });

    // Cross-discipline influences (overlapped view only): dashed arcs bowing out to the left of both movements
    var crossData = mode === "overlap" || focusIds ? CROSS.filter(function (c) { return pos[c[0]] && pos[c[1]]; }) : [];
    function crossPath(a, b) {
      var k = Math.min(160, 30 + Math.abs(b.y - a.y) * 0.22, Math.min(a.x, b.x) - R - 6);
      return "M" + (a.x - R) + "," + a.y + "C" + (a.x - R - k) + "," + a.y + " " + (b.x - R - k) + "," + b.y + " " + (b.x - R) + "," + b.y;
    }
    gCross.selectAll("path.cross").data(crossData, function (c) { return c[0] + ">" + c[1]; })
      .join(
        function (e) {
          var p = e.append("path").attr("class", "cross").attr("opacity", 0)
            .attr("d", function (c) { return crossPath(prevPos[c[0]] || pos[c[0]], prevPos[c[1]] || pos[c[1]]); });
          p.append("title").text(function (c) { return byId[c[0]].name + " ↔ " + byId[c[1]].name + ": " + c[2]; });
          return p;
        },
        function (u) { return u; },
        function (x2) { x2.transition(t).attr("opacity", 0).remove(); })
      .classed("hot", function (c) { return c[0] === sel || c[1] === sel; })
      .transition(t).attr("opacity", 1).attr("d", function (c) { return crossPath(pos[c[0]], pos[c[1]]); });

    // Movement nodes
    var nodeData = Lo.items.filter(function (i) { return i.type === "node"; }).map(function (i) { return i.n; });
    gNodes.selectAll("g.node").data(nodeData, function (n) { return n.id; })
      .join(
        function (e) {
          var g = e.append("g").attr("class", "node").attr("tabindex", 0).attr("role", "button").style("--c", function (n) { return n.lane.c; })
            .attr("data-id", function (n) { return n.id; })
            .attr("transform", function (n) { var p = (n.p && (prevPos[n.p] || pos[n.p])) || pos[n.id]; return "translate(" + p.x + "," + p.y + ")"; })
            .attr("opacity", 0);
          g.append("rect").attr("class", "halo").attr("x", -R - 6).attr("y", -R - 6).attr("height", 2 * R + 12).attr("rx", 8);
          g.append("rect").attr("class", "bar").attr("y", -4).attr("height", 8).attr("rx", 2);
          g.append("circle").attr("class", "ring").attr("r", R + 1.5);
          g.each(function (n) {
            var img = window.IMAGES && window.IMAGES[n.id];
            if (img) d3.select(this).append("image").attr("href", img.src).attr("x", -R).attr("y", -R).attr("width", 2 * R).attr("height", 2 * R)
              .attr("preserveAspectRatio", "xMidYMid slice").attr("clip-path", "url(#circ)");
          });
          var tx = g.append("text").attr("x", R + 8).attr("y", -9);
          tx.append("tspan").attr("class", "lbl").text(function (n) { return n.name; });
          tx.append("tspan").attr("class", "yr").attr("dx", 8).text(function (n) { return fmt(n.s) + "–" + fmt(n.e); });
          tx.append("tspan").attr("class", "tg").attr("dx", 10);
          g.on("click", onNodeClick).on("keydown", onNodeKey);
          return g;
        },
        function (u) { return u; },
        function (x2) {
          x2.transition(t).attr("opacity", 0).attr("transform", function (n) {
            var a = visibleAnchor(n.p, pos) || prevPos[n.id] || { x: x(Math.max(n.s, Y0)), y: 0 }; return "translate(" + a.x + "," + a.y + ")";
          }).remove();
        })
      .each(function (n) {
        var g = d3.select(this), k = childrenOf(n.id).length, isOpen = open.has(n.id);
        g.classed("sel", n.id === sel).classed("match", matches(n));
        g.attr("aria-label", n.name + ", " + fmt(n.s) + " to " + fmt(n.e) + (k ? (isOpen ? ", branches shown" : ", " + k + " branches folded") : ""));
        if (k) g.attr("aria-expanded", isOpen); else g.attr("aria-expanded", null);
        g.select(".bar").attr("width", Math.max(0, x(n.e) - x(Math.max(n.s, Y0))));
        g.select(".halo").attr("width", Math.max(x(n.e) - x(Math.max(n.s, Y0)), n.name.length * 8 + 120) + 2 * R + 12);
        g.select(".tg").text(k ? (isOpen ? "▾" : "▸ " + k) : "");
      })
      .transition(t).attr("opacity", 1).attr("transform", function (n) { return "translate(" + pos[n.id].x + "," + pos[n.id].y + ")"; });

    // Key-figure satellites: the selected movement's people pop out in a row beside its name
    var selNode = byId[sel], satData = [];
    if (selNode && pos[sel]) {
      var tEl = gNodes.select('.node[data-id="' + sel + '"] text').node();
      var tw = 0; try { tw = tEl.getComputedTextLength(); } catch (e) { tw = selNode.name.length * 8 + 90; }
      var x0 = pos[sel].x + R + 8 + tw + 22, sy = pos[sel].y - 8, kf = selNode.fig.length;
      if (x0 + kf * 30 > W - 8) { x0 = Math.max(pos[sel].x + R + 14, W - 8 - kf * 30); sy = pos[sel].y + 15; } // no room beside the name: tuck under the bar
      satData = selNode.fig.map(function (f, i) { return { key: sel + "|" + f, name: f, i: i, x: x0 + i * 30, y: sy, lane: selNode.lane }; });
    }
    gSats.selectAll("g.sat:not(.leaving)").data(satData, function (d) { return d.key; })
      .join(
        function (e) {
          var g = e.append("g").attr("class", "sat").attr("tabindex", 0).attr("role", "button")
            .attr("aria-label", function (d) { return d.name + ", key figure"; })
            .style("--c", function (d) { return d.lane.c; })
            .attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ") scale(0)"; });
          g.append("title").text(function (d) { return d.name; });
          g.append("circle").attr("class", "sat-ring").attr("r", 12.5);
          g.append("text").attr("class", "sat-ini").attr("text-anchor", "middle").attr("dy", "0.35em")
            .text(function (d) { return d.name.split(/s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join(""); });
          g.each(function (d) {
            var el = d3.select(this);
            if (window.FigCards) window.FigCards.portrait(d.name).then(function (src) {
              if (!src) return;
              el.append("image").attr("href", src).attr("x", -11).attr("y", -11).attr("width", 22).attr("height", 22)
                .attr("preserveAspectRatio", "xMidYMid slice").attr("clip-path", "url(#circ)");
              el.select(".sat-ini").remove();
            });
          });
          g.on("click", function (ev, d) { ev.stopPropagation(); openPop(d.name, this, d.lane); })
            .on("keydown", function (ev, d) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openPop(d.name, this, d.lane); } });
          g.transition().delay(function (d) { return (animate && !reduce ? DUR * 0.6 : 0) + d.i * 70; }).duration(reduce ? 0 : 420).ease(d3.easeBackOut.overshoot(2.2))
            .attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ") scale(1)"; });
          return g;
        },
        function (u) {
          return u.transition(t).attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ") scale(1)"; });
        },
        function (x2) {
          x2.classed("leaving", true).attr("pointer-events", "none")
            .transition().duration(reduce ? 0 : 200).attr("transform", function (d) { return "translate(" + d.x + "," + d.y + ") scale(0)"; }).remove();
          x2.each(function () { var el = this; setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260); });
        });
    if (popFor && popFor !== sel) closePop();

    prevPos = pos;
    drawFocus();
    listeners.forEach(function (fn) { fn(); });
  }

  function toggleLane(k) { laneOpen.has(k) ? laneOpen.delete(k) : laneOpen.add(k); render(true); }
  function toggle(id) { open.has(id) ? open.delete(id) : open.add(id); render(true); }
  function reveal(id) {
    var n = byId[id]; laneOpen.add(n.lane.k);
    while (n.p) { open.add(n.p); n = byId[n.p]; }
  }
  function onNodeClick(ev, n) {
    if (ev.target.classList.contains("tg")) { ev.stopPropagation(); toggle(n.id); return; }
    select(n.id, false);
  }
  function onNodeKey(ev, n) {
    if (ev.key === "Enter") { ev.preventDefault(); select(n.id, false); }
    else if (ev.key === " ") { ev.preventDefault(); if (childrenOf(n.id).length) toggle(n.id); }
    else if (ev.key === "ArrowRight" && childrenOf(n.id).length && !open.has(n.id)) { ev.preventDefault(); toggle(n.id); }
    else if (ev.key === "ArrowLeft" && open.has(n.id)) { ev.preventDefault(); toggle(n.id); }
  }
  function select(id, scroll) {
    sel = id; reveal(id);
    if (childrenOf(id).length) open.add(id);
    render(true); drawPlate();
    if (scroll && !document.getElementById("app").classList.contains("sphere-view")) setTimeout(function () {
      var el = document.querySelector('.node[data-id="' + id + '"]');
      if (el) { el.scrollIntoView({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" }); el.focus({ preventScroll: true }); }
    }, reduce ? 0 : DUR);
  }

  // Floating key-figure card anchored to a timeline satellite
  var popBox = document.createElement("div"), popFor = null;
  popBox.className = "fig-float fig-pop"; popBox.setAttribute("role", "dialog"); popBox.setAttribute("aria-label", "Key figure"); popBox.hidden = true;
  document.getElementById("app").appendChild(popBox);
  function closePop() { popBox.hidden = true; popBox.innerHTML = ""; popFor = null; }
  function openPop(name, anchor, lane) {
    if (!window.FigCards) return;
    popBox.innerHTML = ""; popBox.style.setProperty("--c", lane.c);
    var x = document.createElement("button"); x.className = "fig-close"; x.setAttribute("aria-label", "Close"); x.textContent = "×";
    x.addEventListener("click", closePop);
    popBox.appendChild(x); popBox.appendChild(window.FigCards.build(name));
    popBox.hidden = false; popFor = sel;
    var app = document.getElementById("app").getBoundingClientRect(), r = anchor.getBoundingClientRect();
    var w = popBox.offsetWidth, left = Math.min(r.left - app.left - 20, app.width - w - 8);
    popBox.style.left = Math.max(8, left) + "px";
    popBox.style.top = (r.bottom - app.top + 8) + "px";
    popBox.scrollTop = 0;
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !popBox.hidden) closePop(); });
  document.addEventListener("click", function (e) {
    if (popBox.hidden || popBox.contains(e.target) || (e.target.closest && e.target.closest(".sat"))) return;
    closePop();
  });

  // Focus box in the side bar
  var focusBox = document.getElementById("focus");
  function drawFocus() {
    if (!focusBox) return;
    var chips = focusBox.querySelector(".focus-lanes");
    if (!chips.childNodes.length) LANES.forEach(function (L) {
      var b = document.createElement("button"); b.className = "lane-chip"; b.dataset.k = L.k; b.style.setProperty("--c", L.c);
      b.innerHTML = '<i></i>'; b.appendChild(document.createTextNode(L.name));
      b.addEventListener("click", function () {
        if (hiddenLanes.has(L.k)) hiddenLanes.delete(L.k);
        else if (hiddenLanes.size < LANES.length - 1) hiddenLanes.add(L.k);
        render(true);
      });
      chips.appendChild(b);
    });
    chips.querySelectorAll(".lane-chip").forEach(function (b) { b.setAttribute("aria-pressed", hiddenLanes.has(b.dataset.k) ? "false" : "true"); });
    var iso = focusBox.querySelector("#isolate"), n = byId[sel];
    iso.setAttribute("aria-pressed", isolate ? "true" : "false");
    iso.querySelector("span").textContent = isolate ? "Showing connections of " + (n ? n.name : "") : "Isolate connections of " + (n ? n.name : "the selection");
    var shown = all.filter(inFocus).length, links = focusIds ? CROSS.filter(function (c) { return focusIds.has(c[0]) && focusIds.has(c[1]) && inFocus(byId[c[0]]) && inFocus(byId[c[1]]); }).length : 0;
    focusBox.querySelector(".focus-count").textContent = shown + " of " + all.length + " movements shown" + (isolate ? " · " + links + (links === 1 ? " link" : " links") + " across disciplines" : "");
    focusBox.querySelector("#focus-reset").hidden = !isolate && !hiddenLanes.size;
    document.getElementById("app").classList.toggle("isolating", isolate);
  }
  if (focusBox) {
    focusBox.querySelector("#isolate").addEventListener("click", function () { isolate = !isolate; render(true); });
    focusBox.querySelector("#focus-reset").addEventListener("click", function () { isolate = false; hiddenLanes.clear(); render(true); });
  }

  // Detail plate
  var plate = document.getElementById("plate");
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function goChip(n) { var b = h("button", "chip go", n.name); b.addEventListener("click", function () { select(n.id, true); }); return b; }
  function sect(title, items) {
    var d = h("div", "sect"); d.appendChild(h("h3", null, title));
    var c = h("div", "chips"); items.forEach(function (i) { c.appendChild(i); }); d.appendChild(c); return d;
  }
  function drawPlate() {
    var n = byId[sel]; plate.innerHTML = ""; if (!n) return;
    plate.style.setProperty("--c", n.lane.c);
    var box = h("div", "img"), img = window.IMAGES && window.IMAGES[n.id];
    if (img) {
      var im = document.createElement("img"); im.src = img.src; im.alt = img.title; im.decoding = "async"; box.appendChild(im);
    } else {
      box.innerHTML = window.MOTIF("fragments", n.lane.fb, n.id);
      box.firstChild.setAttribute("role", "img"); box.firstChild.setAttribute("aria-label", "Illustration for " + n.name);
    }
    plate.appendChild(box);
    var cr = h("div", "credit");
    if (img) {
      cr.appendChild(document.createTextNode("Image: "));
      var a = h("a", null, img.title); a.href = img.page; a.target = "_blank"; a.rel = "noopener"; cr.appendChild(a);
      cr.appendChild(document.createTextNode(" · " + img.author + " · " + img.license + " · Wikimedia Commons"));
    } else cr.textContent = "Illustration: no freely licensed photograph available.";
    plate.appendChild(cr);
    var b = h("div", "body"); plate.appendChild(b);
    var par = n.p && byId[n.p];
    b.appendChild(h("div", "eyebrow", n.lane.name + (par ? " · branch of " + par.name : " · root movement")));
    b.appendChild(h("h2", null, n.name));
    b.appendChild(h("div", "dates", fmt(n.s) + " – " + fmt(n.e) + "  ·  " + n.where));
    b.appendChild(h("p", null, n.sum));
    // Key figures open a roll-down card (figcard.js)
    var kf = sect("Key figures", n.fig.map(function (f) {
      var c = h("button", "chip fig", f); c.setAttribute("aria-expanded", "false"); return c;
    }));
    var slot = h("div", "fig-slot"); kf.appendChild(slot);
    kf.querySelectorAll(".chip.fig").forEach(function (c) {
      c.addEventListener("click", function () { if (window.FigCards) window.FigCards.toggle(c.textContent, c, slot); });
    });
    b.appendChild(kf);
    if (par) b.appendChild(sect("Grew out of", [goChip(par)]));
    var k = childrenOf(n.id); if (k.length) b.appendChild(sect("Branches", k.map(goChip)));
    var cx = crossOf(n.id);
    if (cx.length) {
      var d = h("div", "sect"); d.appendChild(h("h3", null, "Across disciplines"));
      cx.forEach(function (c) {
        var row = h("div", "xrow"), btn = goChip(c.n); btn.style.setProperty("--c", c.n.lane.c);
        row.appendChild(btn); row.appendChild(h("span", null, c.why)); d.appendChild(row);
      });
      b.appendChild(d);
    }
  }

  // Controls
  var qi = document.getElementById("q");
  qi.addEventListener("input", function () {
    query = qi.value.trim().toLowerCase();
    if (query) all.filter(matches).forEach(function (n) { reveal(n.id); });
    render(true);
  });
  qi.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !query) return;
    var f = all.filter(matches)[0]; if (f) select(f.id, true);
  });
  document.getElementById("expand").addEventListener("click", function () {
    LANES.forEach(function (l) { laneOpen.add(l.k); });
    all.forEach(function (n) { if (childrenOf(n.id).length) open.add(n.id); });
    render(true);
  });
  document.querySelectorAll("#layout-seg button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      mode = btn.dataset.mode;
      document.querySelectorAll("#layout-seg button").forEach(function (o) { o.setAttribute("aria-pressed", o === btn ? "true" : "false"); });
      document.getElementById("app").classList.toggle("overlap", mode === "overlap");
      render(true);
    });
  });
  document.getElementById("collapse").addEventListener("click", function () { open.clear(); render(true); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { render(false); }, 120); });

  // Shared interface for the 3D sphere view (sphere.js)
  var listeners = [];
  window.TREE_API = {
    all: all, byId: byId, LANES: LANES, CROSS: CROSS, childrenOf: childrenOf, depth: depth,
    Y0: Y0, Y1: Y1, TODAY: TODAY, fmt: fmt, reduce: reduce,
    select: function (id) { select(id, false); },
    getSel: function () { return sel; },
    inFocus: function (id) { return inFocus(byId[id]); },
    matches: function (n) { return !!matches(n); },
    hasQuery: function () { return !!query; },
    isShown: function (id) {
      var n = byId[id]; if (!inFocus(n)) return false; if (focusIds) return true;
      while (n.p) { if (!open.has(n.p)) return false; n = byId[n.p]; } return true;
    },
    onChange: function (fn) { listeners.push(fn); }
  };

  // Opening sequence: roots first, then each generation unfolds in turn
  render(false); drawPlate();
  var maxD = d3.max(all, depth);
  if (reduce) { all.forEach(function (n) { if (childrenOf(n.id).length) open.add(n.id); }); render(false); }
  else d3.range(0, maxD).forEach(function (d, i) {
    setTimeout(function () {
      all.forEach(function (n) { if (depth(n) === d && childrenOf(n.id).length) open.add(n.id); });
      render(true);
    }, 400 + i * 480);
  });
})();
