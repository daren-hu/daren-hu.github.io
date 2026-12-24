// Replays a chess game on the home page.
// Each entry is "from square + to square, then the move as written".
// To show a different game, replace this list.
var MOVES = [
  "e2e4 e4", "e7e5 e5", "g1f3 Nf3", "b8c6 Nc6", "f1c4 Bc4", "g8f6 Nf6",
  "d2d3 d3", "f8c5 Bc5", "c2c3 c3", "d7d6 d6", "b2b4 b4", "c5b6 Bb6",
  "a2a4 a4", "a7a5 a5", "b4b5 b5", "c6e7 Ne7", "e1g1 O-O", "e8g8 O-O",
  "f1e1 Re1", "c7c6 c6", "d3d4 d4", "d6d5 d5", "d4e5 dxe5", "f6e4 Nxe4",
  "c4a2 Ba2", "c8g4 Bg4", "e1f1 Rf1", "e7g6 Ng6", "h2h3 h3", "g4f3 Bxf3",
  "d1f3 Qxf3", "g6e5 Nxe5", "f3f4 Qf4", "e5d3 Nd3", "f4f3 Qf3", "d3c1 Nxc1",
  "f1c1 Rxc1", "b6f2 Bxf2+", "g1h1 Kh1", "d8f6 Qf6", "c1c2 Rc2", "e4g3 Ng3+",
  "h1h2 Kh2", "f6f3 Qxf3", "g2f3 gxf3", "f2e1 Be1", "b1d2 Nd2", "e1d2 Bxd2",
  "c2d2 Rxd2", "g3f5 Nf5", "a2b1 Bb1", "f5d6 Nd6", "b5c6 bxc6", "b7c6 bxc6",
  "c3c4 c4", "d6c4 Nxc4", "d2d4 Rd4", "a8b8 Rab8", "b1d3 Bd3", "c4e5 Ne5",
  "d3f5 Bf5", "e5f3 Nxf3+", "h2g2 Kg2", "f3d4 Nxd4", "f5d7 Bd7", "b8b2 Rb2+",
  "g2g3 Kg3", "f8d8 Rd8", "d7c6 Bxc6", "d4c6 Nxc6", "a1e1 Re1", "d5d4 d4",
  "g3f4 Kf4", "d4d3 d3", "f4f5 Kf5", "d3d2 d2", "e1e2 Re2", "d2d1q d1=Q",
  "e2b2 Rxb2", "d1d3 Qd3+", "f5f4 Kf4", "d3f5 Qf5+", "f4f5 Kxf5", "d8d4 Rd4",
  "b2c2 Rc2", "g7g6 g6+", "f5f6 Kf6", "d4f4 Rf4+", "f6g5 Kg5", "f4a4 Rxa4",
  "c2c6 Rxc6", "g8g7 Kg7", "c6c1 Rc1", "f7f6 f6#"
];

(function () {
  var board = document.getElementById('board');
  if (!board) return;
  var START = 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
  // Simple piece drawings on a 45 x 45 grid.
  var BASE = '<path d="M11 39h23v-3.5c0-1.6-1.2-2.5-2.8-2.5H13.800c-1.600 0-2.800.9-2.800 2.500z"/>';
  var ART = {
    p: BASE + '<path d="M15.500 33c1.500-4 4-7 4.200-11h5.600c.2 4 2.700 7 4.200 11z"/><circle cx="22.500" cy="16.500" r="6"/>',
    r: BASE + '<path d="M15 33l1.200-15h12.600L30 33z"/><path d="M12.500 18V9h4.500v3.500h3.200V9h4.600v3.500H28V9h4.500v9z"/>',
    n: BASE + '<path d="M14 33c0-6 3.500-9 6.500-12.500-3 .6-5.500 2.500-8 3.800-1.800.9-3.900-1.300-3-3.200L14 13l.6-5.500 4 2.700C27.500 9.500 33 16 32.500 33z"/><circle class="eye" cx="18.300" cy="15" r="1.300"/>',
    b: BASE + '<path d="M15 33c.5-2.500 2-4 2-6h11c0 2 1.500 3.500 2 6z"/><path d="M22.500 10c5 4 7.500 8 7.500 11.500 0 3-1.500 5.500-3 5.500h-9c-1.500 0-3-2.500-3-5.500C15 18 17.500 14 22.500 10z"/><circle cx="22.500" cy="8" r="2.400"/><path class="cut" d="M22.500 15.500v7M19 19h7"/>',
    q: BASE + '<path d="M14.500 33L10 14.500l6.500 6.500 2-9.500L22.500 20l4-8.500 2 9.500 6.500-6.500L30.500 33z"/><circle cx="9.800" cy="12.500" r="2.200"/><circle cx="18.200" cy="9.300" r="2.200"/><circle cx="26.800" cy="9.300" r="2.200"/><circle cx="35.200" cy="12.500" r="2.200"/>',
    k: BASE + '<path d="M15 33c-3.500-4-6-7-6-10.500C9 17.500 13 15 17 16.500c2.500.9 4.500 3 5.500 5.500 1-2.500 3-4.600 5.500-5.500 4-1.500 8 1 8 6 0 3.500-2.500 6.500-6 10.500z"/><path d="M20.800 16V11h-3.600V7.600h3.600V4h3.400v3.600h3.600V11h-3.600v5z"/>'
  };
  var NAMES = { p: 'pawn', r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'king' };
  function index(sq) { return (8 - Number(sq[1])) * 8 + (sq.charCodeAt(0) - 97); }

  // The board is shown from Black's side, because Daren had Black.
  function place(el, i) {
    var row = Math.floor(i / 8), col = i % 8;
    el.style.transform = 'translate(' + (7 - col) * 100 + '%,' + (7 - row) * 100 + '%)';
  }
  var squares = [], pieces = [];
  for (var i = 0; i < 64; i++) {
    var s = document.createElement('i');
    s.className = (Math.floor(i / 8) + i) % 2 ? 'dark' : 'light';
    place(s, i); board.appendChild(s); squares.push(s);
  }
  START.split('').forEach(function (c, i) {
    if (c === '.') return;
    var el = document.createElement('b');
    board.appendChild(el);
    pieces.push({ el: el, home: i, kind: c.toLowerCase(), white: c !== c.toLowerCase() });
  });

  var now = 0, timer = null;
  var say = document.getElementById('say'), play = document.getElementById('play'), bar = document.getElementById('bar');
  bar.max = MOVES.length;

  function show(n) {
    now = Math.max(0, Math.min(MOVES.length, n));
    var at = {}, type = {}, last = null;
    pieces.forEach(function (p, k) { at[p.home] = k; type[k] = p.kind; });
    for (var m = 0; m < now; m++) {
      var u = MOVES[m].split(' ')[0], a = index(u.slice(0, 2)), z = index(u.slice(2, 4)), k = at[a];
      delete at[a]; at[z] = k;
      if (u[4]) type[k] = u[4];
      if (type[k] === 'k' && Math.abs(z - a) === 2) {
        var corner = z > a ? z + 1 : z - 2, beside = z > a ? z - 1 : z + 1;
        at[beside] = at[corner]; delete at[corner];
      }
      last = [a, z];
    }
    var where = {};
    Object.keys(at).forEach(function (sq) { where[at[sq]] = Number(sq); });
    pieces.forEach(function (p, k) {
      p.el.className = (p.white ? 'white' : 'black') + (k in where ? '' : ' gone');
      if (p.shown !== type[k]) { p.el.innerHTML = '<svg viewBox="0 0 45 45">' + ART[type[k]] + '</svg>'; p.shown = type[k]; }
      if (k in where) place(p.el, where[k]);
    });
    squares.forEach(function (s, i) { s.classList.toggle('hit', !!last && (i === last[0] || i === last[1])); });
    bar.value = now;
    if (!now) say.textContent = 'Daren has the dark pieces. Press play.';
    else {
      var text = Math.ceil(now / 2) + '. ' + (now % 2 ? 'Dad' : 'Daren') + ' plays ' + MOVES[now - 1].split(' ')[1];
      say.textContent = now === MOVES.length ? text.replace('#', '') + '. Checkmate.' : text;
    }
    board.setAttribute('aria-label', 'Chess board. ' + say.textContent);
    if (now === MOVES.length) stop();
  }
  function stop() { clearInterval(timer); timer = null; play.textContent = now === MOVES.length ? 'Play again' : 'Play'; }
  play.addEventListener('click', function () {
    if (timer) return stop();
    if (now === MOVES.length) show(0);
    play.textContent = 'Pause';
    timer = setInterval(function () { show(now + 1); }, 850);
  });
  document.getElementById('back').addEventListener('click', function () { stop(); show(now - 1); play.textContent = 'Play'; });
  document.getElementById('next').addEventListener('click', function () { stop(); show(now + 1); });
  bar.addEventListener('input', function () { stop(); show(Number(bar.value)); });
  show(0);
})();

// The random story button.
(function () {
  var b = document.getElementById('random'), links = document.querySelectorAll('.stories a');
  if (!b || links.length < 2) return;
  b.hidden = false;
  b.addEventListener('click', function () { location.href = links[Math.floor(Math.random() * links.length)].href; });
})();
