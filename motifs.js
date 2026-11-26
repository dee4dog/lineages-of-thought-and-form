// Small illustrative plates: each movement gets a motif drawn in its own palette [ground, main, accent].
(function () {
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
  }
  function R(n) { return Math.round(n * 10) / 10; }
  var M = {
    cave: function (c, r) {
      var s = "";
      for (var i = 0; i < 3; i++) {
        var x = 30 + i * 55 + r() * 15, y = 40 + r() * 50;
        s += '<g transform="translate(' + R(x) + ',' + R(y) + ') rotate(' + R(r() * 40 - 20) + ')" fill="' + c[1] + '" fill-opacity=".85">' +
          '<ellipse cx="0" cy="12" rx="11" ry="13"/><rect x="-10" y="-14" width="4" height="20" rx="2"/><rect x="-4" y="-20" width="4" height="26" rx="2"/>' +
          '<rect x="2" y="-18" width="4" height="24" rx="2"/><rect x="8" y="-10" width="4" height="18" rx="2"/><rect x="10" y="6" width="12" height="4" rx="2" transform="rotate(-30 10 6)"/></g>';
      }
      for (var j = 0; j < 40; j++) s += '<circle cx="' + R(r() * 200) + '" cy="' + R(r() * 140) + '" r="' + R(r() * 2 + .5) + '" fill="' + c[2] + '" opacity=".5"/>';
      return s;
    },
    pyramid: function (c) {
      return '<circle cx="150" cy="38" r="16" fill="' + c[2] + '"/><rect y="110" width="200" height="30" fill="' + c[1] + '" opacity=".35"/>' +
        '<path d="M30 112 L80 40 L130 112Z" fill="' + c[1] + '"/><path d="M80 40 L130 112 L100 112Z" fill="#000" opacity=".18"/>' +
        '<path d="M115 112 L145 70 L175 112Z" fill="' + c[1] + '"/><path d="M145 70 L175 112 L158 112Z" fill="#000" opacity=".18"/>';
    },
    temple: function (c) {
      var s = '<path d="M30 52 L100 22 L170 52Z" fill="' + c[1] + '"/><rect x="30" y="52" width="140" height="8" fill="' + c[1] + '"/>';
      for (var i = 0; i < 6; i++) s += '<rect x="' + (38 + i * 24) + '" y="62" width="10" height="50" fill="' + c[1] + '"/>';
      return s + '<rect x="24" y="112" width="152" height="6" fill="' + c[1] + '"/><rect x="18" y="118" width="164" height="6" fill="' + c[2] + '"/>';
    },
    arch: function (c) {
      var s = '<rect x="10" y="30" width="180" height="90" fill="' + c[1] + '"/>';
      for (var i = 0; i < 4; i++) { var x = 22 + i * 42; s += '<path d="M' + x + ' 120 V68 A15 15 0 0 1 ' + (x + 30) + ' 68 V120Z" fill="' + c[0] + '"/>'; }
      for (var j = 0; j < 4; j++) { var x2 = 26 + j * 42; s += '<path d="M' + x2 + ' 54 V44 A11 11 0 0 1 ' + (x2 + 22) + ' 44 V54Z" fill="' + c[0] + '" opacity=".7"/>'; }
      return s + '<rect x="10" y="58" width="180" height="3" fill="' + c[2] + '"/>';
    },
    pointed: function (c) {
      var s = '<path d="M60 130 V60 Q60 20 100 8 Q140 20 140 60 V130Z" fill="' + c[1] + '"/>' +
        '<circle cx="100" cy="52" r="20" fill="' + c[0] + '"/><circle cx="100" cy="52" r="4" fill="' + c[2] + '"/>';
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<circle cx="' + R(100 + Math.cos(a) * 12) + '" cy="' + R(52 + Math.sin(a) * 12) + '" r="4" fill="' + c[2] + '" opacity=".8"/>'; }
      return s + '<path d="M72 130 V92 Q72 78 85 74 Q98 78 98 92 V130Z M102 130 V92 Q102 78 115 74 Q128 78 128 92 V130Z" fill="' + c[0] + '"/>' +
        '<path d="M30 130 V40 L40 24 L50 40 V130Z M150 130 V40 L160 24 L170 40 V130Z" fill="' + c[1] + '" opacity=".6"/>';
    },
    dome: function (c) {
      var s = '<path d="M50 80 A50 50 0 0 1 150 80Z" fill="' + c[1] + '"/><rect x="96" y="20" width="8" height="14" fill="' + c[2] + '"/><circle cx="100" cy="18" r="4" fill="' + c[2] + '"/>' +
        '<rect x="44" y="80" width="112" height="14" fill="' + c[2] + '"/><rect x="30" y="94" width="140" height="36" fill="' + c[1] + '"/>';
      for (var i = 0; i < 6; i++) s += '<path d="M' + (60 + i * 16) + ' 80 Q' + (100 + (i - 2.5) * 10) + ' 40 100 31" stroke="' + c[0] + '" stroke-opacity=".35" fill="none"/>';
      for (var j = 0; j < 5; j++) s += '<path d="M' + (42 + j * 26) + ' 130 V112 A6 6 0 0 1 ' + (54 + j * 26) + ' 112 V130Z" fill="' + c[0] + '"/>';
      return s;
    },
    halo: function (c) {
      return '<rect x="40" y="10" width="120" height="120" rx="4" fill="' + c[2] + '"/><circle cx="100" cy="50" r="28" fill="none" stroke="' + c[0] + '" stroke-width="4"/>' +
        '<circle cx="100" cy="52" r="15" fill="' + c[1] + '"/><path d="M68 130 Q70 80 100 74 Q130 80 132 130Z" fill="' + c[1] + '"/>' +
        '<path d="M100 74 V130" stroke="' + c[2] + '" stroke-width="2"/>';
    },
    scroll: function (c) {
      var s = "";
      [[60, 70, 1], [140, 70, -1], [100, 100, 1]].forEach(function (p) {
        var d = "M" + p[0] + " " + p[1];
        for (var t = 0; t < 22; t++) { var a = t * 0.55 * p[2], rad = 36 - t * 1.5; d += " L" + R(p[0] + Math.cos(a) * rad) + " " + R(p[1] + Math.sin(a) * rad); }
        s += '<path d="' + d + '" fill="none" stroke="' + c[1] + '" stroke-width="5" stroke-linecap="round"/>';
      });
      return s + '<circle cx="100" cy="36" r="8" fill="' + c[2] + '"/><circle cx="60" cy="70" r="5" fill="' + c[2] + '"/><circle cx="140" cy="70" r="5" fill="' + c[2] + '"/>';
    },
    light: function (c) {
      return '<path d="M0 140 L70 0 H130 L200 140Z" fill="' + c[2] + '" opacity=".35"/><path d="M40 140 L85 0 H115 L160 140Z" fill="' + c[2] + '" opacity=".5"/>' +
        '<circle cx="100" cy="64" r="22" fill="' + c[1] + '"/><path d="M60 140 Q100 96 140 140Z" fill="' + c[1] + '"/>';
    },
    strokes: function (c, r) {
      var s = '<rect width="200" height="70" fill="' + c[2] + '" opacity=".4"/>';
      for (var i = 0; i < 160; i++) {
        var x = r() * 200, y = r() * 140, a = (y > 70 ? 0 : 20) + r() * 30 - 15, col = r() > .5 ? c[1] : c[2];
        s += '<rect x="' + R(x) + '" y="' + R(y) + '" width="' + R(8 + r() * 10) + '" height="3" rx="1.5" fill="' + col + '" opacity="' + R(.4 + r() * .5) + '" transform="rotate(' + R(a) + ' ' + R(x) + ' ' + R(y) + ')"/>';
      }
      return s + '<circle cx="150" cy="34" r="14" fill="' + c[2] + '"/>';
    },
    dots: function (c, r) {
      var s = "";
      for (var y = 6; y < 140; y += 7) for (var x = 6; x < 200; x += 7) {
        var inSun = Math.hypot(x - 70, y - 50) < 30, col = inSun ? c[2] : (y > 90 ? c[1] : (r() > .7 ? c[2] : c[1]));
        s += '<circle cx="' + R(x + r() * 2) + '" cy="' + R(y + r() * 2) + '" r="2.4" fill="' + col + '" opacity="' + (inSun ? 1 : R(.35 + r() * .5)) + '"/>';
      }
      return s;
    },
    swirl: function (c, r) {
      var s = "";
      for (var k = 0; k < 7; k++) {
        var cx = r() * 200, cy = r() * 90, d = "M" + R(cx) + " " + R(cy);
        for (var t = 1; t < 30; t++) { var a = t * 0.4, rad = t * 1.1; d += " L" + R(cx + Math.cos(a) * rad) + " " + R(cy + Math.sin(a) * rad); }
        s += '<path d="' + d + '" fill="none" stroke="' + (k % 2 ? c[2] : c[1]) + '" stroke-width="3" stroke-linecap="round" opacity=".85"/>';
      }
      return s + '<path d="M40 140 Q48 60 56 30 Q62 70 70 140Z" fill="' + c[1] + '"/>';
    },
    shards: function (c, r) {
      var s = "";
      for (var i = 0; i < 22; i++) {
        var x = 20 + r() * 160, y = 10 + r() * 120, p = [];
        for (var j = 0; j < 3 + (i % 2); j++) p.push(R(x + r() * 50 - 25) + "," + R(y + r() * 50 - 25));
        s += '<polygon points="' + p.join(" ") + '" fill="' + [c[1], c[2], c[0]][i % 3] + '" stroke="' + c[1] + '" stroke-width=".8" opacity=".85"/>';
      }
      return s + '<circle cx="100" cy="70" r="18" fill="none" stroke="' + c[2] + '" stroke-width="2"/>';
    },
    grid: function (c) {
      var k = c[1];
      return '<rect width="200" height="140" fill="' + c[0] + '"/><rect x="0" y="0" width="70" height="80" fill="' + c[2] + '"/>' +
        '<rect x="160" y="100" width="40" height="40" fill="' + k + '" opacity=".9"/><rect x="74" y="104" width="40" height="36" fill="#e3b81b"/>' +
        '<g fill="#111"><rect x="70" y="0" width="5" height="140"/><rect x="156" y="0" width="5" height="140"/><rect x="0" y="80" width="200" height="5"/><rect x="70" y="100" width="130" height="4"/><rect x="114" y="100" width="4" height="40"/></g>';
    },
    drip: function (c, r) {
      var s = "";
      for (var i = 0; i < 26; i++) {
        var d = "M" + R(r() * 200) + " " + R(r() * 140);
        for (var j = 0; j < 4; j++) d += " Q" + R(r() * 200) + " " + R(r() * 140) + " " + R(r() * 200) + " " + R(r() * 140);
        s += '<path d="' + d + '" fill="none" stroke="' + [c[1], c[2], "#111"][i % 3] + '" stroke-width="' + R(.6 + r() * 2.4) + '" opacity=".8"/>';
      }
      for (var k = 0; k < 30; k++) s += '<circle cx="' + R(r() * 200) + '" cy="' + R(r() * 140) + '" r="' + R(r() * 3) + '" fill="' + c[1] + '"/>';
      return s;
    },
    fields: function (c) {
      return '<rect x="22" y="14" width="156" height="52" rx="4" fill="' + c[1] + '" opacity=".9"/><rect x="22" y="74" width="156" height="52" rx="4" fill="' + c[2] + '" opacity=".9"/>';
    },
    popdots: function (c) {
      var s = "";
      for (var y = 5; y < 140; y += 9) for (var x = (y / 9) % 2 ? 5 : 9.5; x < 200; x += 9) s += '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="' + c[2] + '"/>';
      return s + '<path d="M60 30 H150 Q160 30 160 40 V80 Q160 90 150 90 H100 L84 108 L88 90 H60 Q50 90 50 80 V40 Q50 30 60 30Z" fill="#fff" stroke="#111" stroke-width="3"/>' +
        '<text x="105" y="67" font-family="Impact, sans-serif" font-size="22" text-anchor="middle" fill="' + c[1] + '">POP!</text>';
    },
    eye: function (c) {
      return '<rect y="90" width="200" height="50" fill="' + c[1] + '" opacity=".5"/><path d="M40 60 Q100 10 160 60 Q100 110 40 60Z" fill="#fff"/>' +
        '<circle cx="100" cy="60" r="20" fill="' + c[2] + '"/><circle cx="100" cy="60" r="9" fill="#111"/>' +
        '<path d="M140 98 Q160 94 166 104 Q168 118 158 126 V136" fill="none" stroke="' + c[2] + '" stroke-width="4"/><circle cx="30" cy="110" r="3" fill="#111"/>';
    },
    void: function (c) {
      return '<rect x="0" y="100" width="200" height="1.5" fill="' + c[1] + '" opacity=".6"/><rect x="128" y="70" width="3" height="30" fill="' + c[1] + '"/><circle cx="129.5" cy="65" r="5" fill="' + c[1] + '"/>' +
        '<ellipse cx="160" cy="100.5" rx="30" ry="1.5" fill="' + c[2] + '" opacity=".5"/>';
    },
    cube: function (c) {
      var s = "";
      for (var i = 0; i < 3; i++) {
        var x = 40 + i * 50, y = 50;
        s += '<path d="M' + x + ' ' + y + ' l20 -12 l20 12 l-20 12z" fill="' + c[2] + '"/><path d="M' + x + ' ' + y + ' v30 l20 12 v-30z" fill="' + c[1] + '"/><path d="M' + (x + 40) + ' ' + y + ' v30 l-20 12 v-30z" fill="' + c[1] + '" opacity=".7"/>';
      }
      return s;
    },
    tower: function (c) {
      var s = "";
      [[30, 50, 34], [72, 20, 44], [124, 40, 30], [160, 64, 30]].forEach(function (b) {
        s += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + (140 - b[1]) + '" fill="' + c[1] + '"/>';
        for (var y = b[1] + 6; y < 134; y += 9) for (var x = b[0] + 4; x < b[0] + b[2] - 4; x += 7) s += '<rect x="' + x + '" y="' + y + '" width="4" height="5" fill="' + c[2] + '" opacity=".75"/>';
      });
      return s;
    },
    block: function (c) {
      return '<rect x="20" y="80" width="160" height="50" fill="' + c[1] + '"/><rect x="50" y="40" width="70" height="44" fill="' + c[1] + '" opacity=".85"/>' +
        '<rect x="110" y="20" width="56" height="64" fill="' + c[1] + '" opacity=".7"/><g fill="' + c[0] + '"><rect x="58" y="52" width="54" height="8"/><rect x="118" y="32" width="40" height="6"/><rect x="118" y="46" width="40" height="6"/><rect x="30" y="94" width="140" height="10"/></g>' +
        '<rect x="0" y="130" width="200" height="10" fill="' + c[2] + '"/>';
    },
    curve: function (c, r) {
      var s = "";
      for (var i = 0; i < 9; i++) {
        var o = i * 9;
        s += '<path d="M-10 ' + (120 - o) + ' C 50 ' + R(20 + r() * 40 - o / 3) + ', 120 ' + R(150 - o) + ', 210 ' + R(40 + o / 2) + '" fill="none" stroke="' + (i % 2 ? c[2] : c[1]) + '" stroke-width="' + (i % 3 + 1.5) + '"/>';
      }
      return s;
    },
    sunrays: function (c) {
      var s = "";
      for (var i = 0; i < 9; i++) { var a = Math.PI + i * Math.PI / 8; s += '<path d="M100 120 L' + R(100 + Math.cos(a - .1) * 130) + ' ' + R(120 + Math.sin(a - .1) * 130) + ' L' + R(100 + Math.cos(a + .1) * 130) + ' ' + R(120 + Math.sin(a + .1) * 130) + 'Z" fill="' + c[2] + '" opacity=".7"/>'; }
      return s + '<path d="M50 120 A50 50 0 0 1 150 120Z" fill="' + c[1] + '"/><path d="M70 120 A30 30 0 0 1 130 120Z" fill="' + c[2] + '"/><rect y="120" width="200" height="20" fill="' + c[1] + '"/>';
    },
    zigzag: function (c) {
      var s = '<rect x="70" y="20" width="60" height="120" fill="' + c[1] + '"/><path d="M84 20 L100 0 L116 20Z" fill="' + c[2] + '"/>';
      for (var i = 0; i < 5; i++) s += '<path d="M' + (70 - i * 10) + ' ' + (50 + i * 18) + ' h' + (60 + i * 20) + ' v18 h-' + (60 + i * 20) + 'z" fill="' + c[1] + '" opacity="' + (.9 - i * .1) + '"/>';
      for (var j = 0; j < 7; j++) s += '<path d="M' + (76 + j * 8) + ' 28 l4 8 l4 -8" fill="none" stroke="' + c[2] + '" stroke-width="1.5"/>';
      return s;
    },
    enso: function (c) {
      return '<path d="M128 34 A44 44 0 1 0 146 70" fill="none" stroke="' + c[1] + '" stroke-width="12" stroke-linecap="round" opacity=".9"/><circle cx="160" cy="112" r="6" fill="' + c[2] + '"/>';
    },
    yinyang: function (c) {
      return '<circle cx="100" cy="70" r="50" fill="' + c[2] + '"/><path d="M100 20 A50 50 0 0 1 100 120 A25 25 0 0 1 100 70 A25 25 0 0 0 100 20Z" fill="' + c[1] + '"/>' +
        '<circle cx="100" cy="45" r="7" fill="' + c[2] + '"/><circle cx="100" cy="95" r="7" fill="' + c[1] + '"/>';
    },
    book: function (c) {
      var s = '<path d="M20 40 Q60 30 100 46 Q140 30 180 40 V120 Q140 110 100 126 Q60 110 20 120Z" fill="' + c[1] + '"/><path d="M100 46 V126" stroke="' + c[0] + '" stroke-width="2"/>';
      for (var i = 0; i < 6; i++) s += '<path d="M32 ' + (56 + i * 10) + ' h56 M112 ' + (56 + i * 10) + ' h56" stroke="' + c[0] + '" stroke-width="2" opacity=".6"/>';
      return s + '<rect x="96" y="14" width="8" height="26" fill="' + c[2] + '"/><rect x="88" y="20" width="24" height="6" fill="' + c[2] + '"/>';
    },
    lens: function (c) {
      var s = "";
      for (var i = 5; i > 0; i--) s += '<circle cx="90" cy="64" r="' + i * 9 + '" fill="none" stroke="' + c[1] + '" stroke-width="2" opacity="' + (.3 + i * .1) + '"/>';
      return s + '<rect x="122" y="92" width="44" height="12" rx="6" fill="' + c[2] + '" transform="rotate(40 122 92)"/><circle cx="90" cy="64" r="6" fill="' + c[2] + '"/>';
    },
    network: function (c, r) {
      var pts = [], s = "";
      for (var i = 0; i < 14; i++) pts.push([20 + r() * 160, 15 + r() * 110]);
      pts.forEach(function (p, i) { pts.slice(i + 1).forEach(function (q) { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 60) s += '<line x1="' + R(p[0]) + '" y1="' + R(p[1]) + '" x2="' + R(q[0]) + '" y2="' + R(q[1]) + '" stroke="' + c[1] + '" opacity=".6"/>'; }); });
      pts.forEach(function (p, i) { s += '<circle cx="' + R(p[0]) + '" cy="' + R(p[1]) + '" r="' + (i % 4 ? 3.5 : 6) + '" fill="' + (i % 4 ? c[1] : c[2]) + '"/>'; });
      return s;
    },
    fragments: function (c, r) {
      var s = "";
      for (var i = 0; i < 12; i++) {
        var y = 14 + i * 10, x = 20 + r() * 30;
        s += '<rect x="' + R(x) + '" y="' + y + '" width="' + R(40 + r() * 100) + '" height="4" fill="' + c[1] + '" opacity=".7" transform="rotate(' + R(r() * 8 - 4) + ' 100 ' + y + ')"/>';
      }
      return s + '<path d="M30 20 L170 120" stroke="' + c[2] + '" stroke-width="4"/><text x="150" y="40" font-family="Georgia, serif" font-size="40" font-style="italic" fill="' + c[2] + '">?</text>';
    },
    scale: function (c) {
      return '<rect x="97" y="30" width="6" height="90" fill="' + c[1] + '"/><rect x="70" y="118" width="60" height="8" fill="' + c[1] + '"/><path d="M40 44 L160 36" stroke="' + c[1] + '" stroke-width="4"/>' +
        '<path d="M40 44 L25 80 H55Z M160 36 L145 72 H175Z" fill="none" stroke="' + c[1] + '" stroke-width="1.5"/><path d="M22 80 A18 8 0 0 0 58 80Z M142 72 A18 8 0 0 0 178 72Z" fill="' + c[2] + '"/><circle cx="100" cy="30" r="6" fill="' + c[2] + '"/>';
    },
    hammer: function (c) {
      return '<rect x="20" y="96" width="160" height="30" fill="' + c[1] + '"/><g fill="' + c[1] + '"><rect x="40" y="56" width="16" height="40"/><rect x="66" y="40" width="16" height="56"/><rect x="92" y="64" width="16" height="32"/></g>' +
        '<rect x="130" y="40" width="8" height="56" fill="' + c[2] + '" transform="rotate(30 134 68)"/><rect x="128" y="28" width="30" height="14" fill="' + c[2] + '" transform="rotate(30 134 68)"/><path d="M60 40 Q50 20 70 10" fill="none" stroke="' + c[2] + '" stroke-width="3"/>';
    },
    mind: function (c) {
      return '<path d="M70 120 V96 Q44 90 46 62 Q48 24 92 20 Q140 18 146 58 Q150 70 158 82 L146 86 V102 Q146 112 132 110 L118 108 V120Z" fill="' + c[1] + '"/>' +
        '<circle cx="104" cy="58" r="18" fill="none" stroke="' + c[2] + '" stroke-width="3"/><circle cx="104" cy="58" r="6" fill="' + c[2] + '"/>';
    },
    leaf: function (c) {
      return '<path d="M40 120 Q40 30 160 20 Q150 120 40 120Z" fill="' + c[1] + '"/><path d="M40 120 Q90 70 150 28" fill="none" stroke="' + c[0] + '" stroke-width="3"/>' +
        '<path d="M70 92 L60 72 M90 76 L82 52 M110 58 L106 38 M80 86 L104 90 M100 70 L124 72" stroke="' + c[0] + '" stroke-width="2"/><circle cx="160" cy="110" r="10" fill="' + c[2] + '"/>';
    }
  };
  window.MOTIF = function (key, c, seed) {
    var f = M[key] || M.network;
    return '<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="140" fill="' + c[0] + '"/>' + f(c, rng(seed || key)) + '</svg>';
  };
})();
