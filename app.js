var rows = 14;
var cols = 24;
var gridEl = document.getElementById('grid');
var statusEl = document.getElementById('status');

var modeWallBtn = document.getElementById('mode-wall');
var modeStartBtn = document.getElementById('mode-start');
var modeEndBtn = document.getElementById('mode-end');
var runBtn = document.getElementById('run');
var randomBtn = document.getElementById('random');
var clearBtn = document.getElementById('clear');

var mode = 'wall';
var start = { r: 2, c: 2 };
var end = { r: rows - 3, c: cols - 3 };
var walls = makeBoolGrid(false);
var cells = [];

buildGrid();
paint();

modeWallBtn.onclick = function () { mode = 'wall'; setStatus('Mode: wall'); };
modeStartBtn.onclick = function () { mode = 'start'; setStatus('Mode: start'); };
modeEndBtn.onclick = function () { mode = 'end'; setStatus('Mode: end'); };

randomBtn.onclick = function () {
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) continue;
      walls[r][c] = Math.random() < 0.24;
    }
  }
  paint();
  setStatus('Random walls generated.');
};

clearBtn.onclick = function () {
  walls = makeBoolGrid(false);
  paint();
  setStatus('Walls cleared.');
};

runBtn.onclick = function () {
  clearSearchClasses();
  var result = bfs();
  animate(result.visited, result.path);
};

function buildGrid() {
  gridEl.innerHTML = '';
  cells = [];

  for (var r = 0; r < rows; r++) {
    var row = [];
    for (var c = 0; c < cols; c++) {
      var cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.onclick = onCellClick(r, c);
      gridEl.appendChild(cell);
      row.push(cell);
    }
    cells.push(row);
  }
}

function onCellClick(r, c) {
  return function () {
    if (mode === 'start') {
      if (r === end.r && c === end.c) return;
      start = { r: r, c: c };
    } else if (mode === 'end') {
      if (r === start.r && c === start.c) return;
      end = { r: r, c: c };
    } else {
      if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) return;
      walls[r][c] = !walls[r][c];
    }

    paint();
  };
}

function paint() {
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var cell = cells[r][c];
      cell.className = 'cell';
      if (walls[r][c]) cell.classList.add('wall');
      if (r === start.r && c === start.c) cell.classList.add('start');
      if (r === end.r && c === end.c) cell.classList.add('end');
    }
  }
}

function clearSearchClasses() {
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      cells[r][c].classList.remove('visited');
      cells[r][c].classList.remove('path');
    }
  }
}

function bfs() {
  var queue = [start];
  var visited = makeBoolGrid(false);
  var parent = [];
  for (var r = 0; r < rows; r++) {
    var prow = [];
    for (var c = 0; c < cols; c++) prow.push(null);
    parent.push(prow);
  }

  visited[start.r][start.c] = true;
  var order = [];
  var found = false;

  while (queue.length) {
    var cur = queue.shift();
    order.push(cur);

    if (cur.r === end.r && cur.c === end.c) {
      found = true;
      break;
    }

    var ns = neighbors(cur.r, cur.c);
    for (var i = 0; i < ns.length; i++) {
      var n = ns[i];
      if (visited[n.r][n.c]) continue;
      if (walls[n.r][n.c]) continue;
      visited[n.r][n.c] = true;
      parent[n.r][n.c] = cur;
      queue.push(n);
    }
  }

  var path = [];
  if (found) {
    var at = end;
    while (at) {
      path.push(at);
      at = parent[at.r][at.c];
    }
    path.reverse();
  }

  return { visited: order, path: path, found: found };
}

function animate(visited, path) {
  setStatus('Searching...');
  var i = 0;

  function stepVisited() {
    if (i >= visited.length) {
      drawPath();
      return;
    }

    var p = visited[i];
    if (!isSpecial(p)) cells[p.r][p.c].classList.add('visited');
    i += 1;
    setTimeout(stepVisited, 8);
  }

  function drawPath() {
    if (!path.length) {
      setStatus('No path found.');
      return;
    }

    var j = 0;
    function stepPath() {
      if (j >= path.length) {
        setStatus('Path found with ' + (path.length - 1) + ' steps.');
        return;
      }

      var p = path[j];
      if (!isSpecial(p)) cells[p.r][p.c].classList.add('path');
      j += 1;
      setTimeout(stepPath, 25);
    }

    stepPath();
  }

  stepVisited();
}

function isSpecial(p) {
  return (p.r === start.r && p.c === start.c) || (p.r === end.r && p.c === end.c);
}

function neighbors(r, c) {
  var out = [];
  var deltas = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 }
  ];

  for (var i = 0; i < deltas.length; i++) {
    var rr = r + deltas[i].r;
    var cc = c + deltas[i].c;
    if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
    out.push({ r: rr, c: cc });
  }

  return out;
}

function makeBoolGrid(value) {
  var g = [];
  for (var r = 0; r < rows; r++) {
    var row = [];
    for (var c = 0; c < cols; c++) row.push(value);
    g.push(row);
  }
  return g;
}

function setStatus(msg) {
  statusEl.textContent = msg;
}
