(function () {
      var CELL = 20, COLS = 20, ROWS = 20, W = COLS * CELL, H = ROWS * CELL;
      var BASE_TPS = 8, TPS_PER_FOOD = 0.25, MAX_TPS = 16;
      var ARCADE = '"Press Start 2P", monospace';
      var COL_BG = '#191919', COL_GRID = 'rgba(255,255,255,.03)';
      var COL_SNAKE = '#4D8FD1', COL_HEAD = '#6FA8E0', COL_FOOD = '#E5534B';
      var COL_TEXT = '#D2D2D2', COL_DIM = '#999999';

      var modal, canvas, ctx, scoreEl, hiEl;
      var pcPlay = document.getElementById('pcPlay');
      var pcPause = document.getElementById('pcPause');
      var pcStep = document.getElementById('pcStep');
      if (!pcPlay) return;

      var isOpen = false;
      var state = 'title';
      var snake = [], dir = { x: 1, y: 0 }, queue = [];
      var food = null, score = 0, hi = 0;
      var eaten = 0, acc = 0, lastT = 0, rafId = 0;
      var board = [], newIdx = -1;
      var initials = ['A', 'A', 'A'], slot = 0, submitting = false;
      var goTimer = 0;

      function inject() {
        modal = document.createElement('div');
        modal.className = 'game-modal';
        modal.id = 'gameModal';
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML =
          '<div class="window game-window">' +
            '<div class="window-tabs">' +
              '<span class="tab active">' +
                '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.4v9.2L12.7 8 5 3.4z" fill="currentColor"/></svg>' +
                'Game' +
              '</span>' +
              '<span class="tab-tools">' +
                '<button type="button" class="game-close" id="gameClose" aria-label="Close">&times;</button>' +
              '</span>' +
            '</div>' +
            '<div class="game-body">' +
              '<div class="game-hud"><span>SCORE&nbsp;<b id="gameScore">0</b></span><span>HI&nbsp;<b id="gameHi">0</b></span></div>' +
              '<canvas id="gameCanvas" width="' + W + '" height="' + H + '"></canvas>' +
            '</div>' +
          '</div>';
        document.body.appendChild(modal);
        canvas = document.getElementById('gameCanvas');
        ctx = canvas.getContext('2d');
        scoreEl = document.getElementById('gameScore');
        hiEl = document.getElementById('gameHi');
        document.getElementById('gameClose').addEventListener('click', close);
      }

      /* ---------- storage adapter: API with localStorage fallback ---------- */
      function sortList(list) {
        list.sort(function (a, b) { return b.score - a.score || a.date - b.date; });
        return list.slice(0, 10);
      }
      function localLoad() {
        try {
          var list = JSON.parse(localStorage.getItem('snakeTop10')) || [];
          return sortList(list.filter(function (e) {
            return e && typeof e.name === 'string' && typeof e.score === 'number';
          }));
        } catch (e) { return []; }
      }
      function localSubmit(name, sc) {
        var list = localLoad();
        list.push({ name: name, score: sc, date: Date.now() });
        list = sortList(list);
        try { localStorage.setItem('snakeTop10', JSON.stringify(list)); } catch (e) {}
        return list;
      }
      var storage = {
        load: function () {
          return fetch('/api/scores').then(function (res) {
            if (!res.ok) throw new Error('bad status');
            return res.json();
          }).then(function (list) {
            if (!Array.isArray(list)) throw new Error('bad shape');
            return list;
          }).catch(function () { return localLoad(); });
        },
        submit: function (name, sc) {
          return fetch('/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, score: sc })
          }).then(function (res) {
            if (!res.ok) throw new Error('bad status');
            return res.json();
          }).then(function (list) {
            if (!Array.isArray(list)) throw new Error('bad shape');
            return list;
          }).catch(function () { return localSubmit(name, sc); });
        }
      };

      /* ---------- game logic ---------- */
      function startGame() {
        snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
        dir = { x: 1, y: 0 };
        queue = [];
        score = 0; eaten = 0; acc = 0;
        spawnFood();
        state = 'playing';
        syncHud();
      }
      function spawnFood() {
        var free = [], i, x, y, taken = {};
        for (i = 0; i < snake.length; i++) taken[snake[i].x + ',' + snake[i].y] = true;
        for (x = 0; x < COLS; x++) for (y = 0; y < ROWS; y++) {
          if (!taken[x + ',' + y]) free.push({ x: x, y: y });
        }
        food = free.length ? free[(Math.random() * free.length) | 0] : null;
      }
      function tick() {
        if (queue.length) dir = queue.shift();
        var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) return die();
        for (var i = 0; i < snake.length; i++) {
          if (snake[i].x === head.x && snake[i].y === head.y) return die();
        }
        snake.unshift(head);
        if (food && head.x === food.x && head.y === food.y) {
          score += 10; eaten++;
          if (score > hi) { hi = score; }
          spawnFood();
          syncHud();
        } else {
          snake.pop();
        }
      }
      function die() {
        state = 'gameover';
        newIdx = -1; submitting = false;
        var loading = storage.load().then(function (list) {
          board = list;
          if (list.length && list[0].score > hi) { hi = list[0].score; syncHud(); }
        });
        goTimer = setTimeout(function () {
          loading.then(function () {
            if (!isOpen || state !== 'gameover') return;
            var qualifies = score > 0 && (board.length < 10 || score > board[board.length - 1].score);
            if (qualifies) {
              state = 'initials';
              initials = ['A', 'A', 'A']; slot = 0;
            } else {
              state = 'leaderboard';
            }
          });
        }, 1500);
      }
      function tps() { return Math.min(MAX_TPS, BASE_TPS + eaten * TPS_PER_FOOD); }
      function syncHud() {
        scoreEl.textContent = score;
        hiEl.textContent = hi;
      }
      function syncPlayBtn() {
        pcPlay.classList.toggle('active', isOpen && state === 'playing');
      }

      /* ---------- open / close / loop ---------- */
      function open() {
        if (isOpen) {
          if (state === 'title' || state === 'leaderboard') startGame();
          else if (state === 'paused') state = 'playing';
          syncPlayBtn();
          return;
        }
        isOpen = true;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        state = 'title';
        storage.load().then(function (list) {
          board = list;
          if (list.length && list[0].score > hi) { hi = list[0].score; syncHud(); }
        });
        lastT = 0; acc = 0;
        rafId = requestAnimationFrame(loop);
        syncPlayBtn();
      }
      function close() {
        if (!isOpen) return;
        isOpen = false;
        clearTimeout(goTimer);
        cancelAnimationFrame(rafId);
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        syncPlayBtn();
      }
      function loop(t) {
        if (!isOpen) return;
        rafId = requestAnimationFrame(loop);
        if (!lastT) lastT = t;
        var dt = Math.min(250, t - lastT);
        lastT = t;
        if (state === 'playing') {
          acc += dt;
          var step = 1000 / tps();
          while (acc >= step && state === 'playing') { acc -= step; tick(); }
        }
        draw(t);
      }
      function stepOnce() {
        if (state !== 'paused') return;
        tick();
        draw(performance.now());
        syncPlayBtn();
      }

      /* ---------- drawing ---------- */
      function text(str, x, y, size, color, align) {
        ctx.font = size + 'px ' + ARCADE;
        ctx.fillStyle = color;
        ctx.textAlign = align || 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(str, x, y);
      }
      function drawBoard() {
        ctx.fillStyle = COL_BG;
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = COL_GRID;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var i = 1; i < COLS; i++) { ctx.moveTo(i * CELL + .5, 0); ctx.lineTo(i * CELL + .5, H); }
        for (var j = 1; j < ROWS; j++) { ctx.moveTo(0, j * CELL + .5); ctx.lineTo(W, j * CELL + .5); }
        ctx.stroke();
        if (food) {
          ctx.fillStyle = COL_FOOD;
          ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);
        }
        for (var k = snake.length - 1; k >= 0; k--) {
          ctx.fillStyle = k === 0 ? COL_HEAD : COL_SNAKE;
          ctx.fillRect(snake[k].x * CELL + 1, snake[k].y * CELL + 1, CELL - 2, CELL - 2);
        }
      }
      function blinkOn(t) { return ((t / 530) | 0) % 2 === 0; }
      function draw(t) {
        drawBoard();
        var cx = W / 2;
        if (state === 'title') {
          text('SNAKE', cx, 130, 28, COL_SNAKE);
          text('HI ' + hi, cx, 180, 10, COL_DIM);
          if (blinkOn(t)) text('PRESS ENTER TO START', cx, 250, 10, COL_TEXT);
          text('ARROWS / WASD TO MOVE', cx, 320, 8, COL_DIM);
          text('P PAUSE · ESC QUIT', cx, 340, 8, COL_DIM);
        } else if (state === 'paused') {
          ctx.fillStyle = 'rgba(25,25,25,.7)';
          ctx.fillRect(0, 0, W, H);
          text('PAUSED', cx, 180, 20, COL_TEXT);
          if (blinkOn(t)) text('P TO RESUME · STEP FOR 1 TICK', cx, 230, 8, COL_DIM);
        } else if (state === 'gameover') {
          ctx.fillStyle = 'rgba(25,25,25,.7)';
          ctx.fillRect(0, 0, W, H);
          text('GAME OVER', cx, 170, 20, COL_FOOD);
          text('SCORE ' + score, cx, 215, 12, COL_TEXT);
        } else if (state === 'initials') {
          ctx.fillStyle = 'rgba(25,25,25,.8)';
          ctx.fillRect(0, 0, W, H);
          text('NEW HIGH SCORE!', cx, 110, 14, COL_FOOD);
          text('SCORE ' + score, cx, 145, 10, COL_TEXT);
          text('ENTER YOUR INITIALS', cx, 190, 9, COL_DIM);
          for (var i = 0; i < 3; i++) {
            var x = cx + (i - 1) * 56;
            var on = i === slot;
            text(initials[i], x, 240, 24, on ? COL_FOOD : COL_TEXT);
            if (on && blinkOn(t)) {
              ctx.fillStyle = COL_FOOD;
              ctx.fillRect(x - 18, 262, 36, 3);
            }
          }
          text('UP/DOWN LETTER · ENTER OK', cx, 310, 8, COL_DIM);
          if (submitting) text('SAVING...', cx, 345, 8, COL_DIM);
        } else if (state === 'leaderboard') {
          ctx.fillStyle = 'rgba(25,25,25,.85)';
          ctx.fillRect(0, 0, W, H);
          text('TOP 10', cx, 34, 16, COL_SNAKE);
          for (var r = 0; r < board.length; r++) {
            var e = board[r], y = 74 + r * 26;
            var col = (r === newIdx) ? (blinkOn(t) ? COL_FOOD : COL_BG) : (r === 0 ? COL_HEAD : COL_TEXT);
            text((r + 1) + '.', 90, y, 9, COL_DIM, 'right');
            text(e.name, 110, y, 9, col, 'left');
            text('' + e.score, 320, y, 9, col, 'right');
          }
          if (!board.length) text('NO SCORES YET', cx, 200, 10, COL_DIM);
          if (blinkOn(t)) text('PRESS ENTER TO PLAY AGAIN', cx, 370, 8, COL_DIM);
        }
      }

      /* ---------- input ---------- */
      var DIRS = {
        ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 }
      };
      function pushDir(d) {
        var last = queue.length ? queue[queue.length - 1] : dir;
        if (d.x === -last.x && d.y === -last.y) return;
        if (d.x === last.x && d.y === last.y) return;
        if (queue.length < 2) queue.push(d);
      }
      function cycleLetter(delta) {
        var c = initials[slot].charCodeAt(0) - 65;
        c = (c + delta + 26) % 26;
        initials[slot] = String.fromCharCode(65 + c);
      }
      function submitInitials() {
        if (submitting) return;
        submitting = true;
        var name = initials.join('');
        var savedScore = score, savedDate = Date.now();
        storage.submit(name, savedScore).then(function (list) {
          board = list;
          newIdx = -1;
          for (var i = 0; i < list.length; i++) {
            if (list[i].name === name && list[i].score === savedScore) { newIdx = i; break; }
          }
          state = 'leaderboard';
        });
      }
      document.addEventListener('keydown', function (e) {
        if (!isOpen) return;
        var code = e.code || e.key;
        var k = e.key;
        var isArrow = k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight';
        if (isArrow || k === ' ' || k === 'Enter') e.preventDefault();
        if (k === 'Escape') { close(); return; }

        if (state === 'initials') {
          if (k === 'ArrowUp') cycleLetter(1);
          else if (k === 'ArrowDown') cycleLetter(-1);
          else if (k === 'ArrowLeft') slot = (slot + 2) % 3;
          else if (k === 'ArrowRight') slot = (slot + 1) % 3;
          else if (k === 'Enter') submitInitials();
          return;
        }
        if (k === 'Enter' || k === ' ') {
          if (state === 'title' || state === 'leaderboard') {
            startGame();
            syncPlayBtn();
          }
          return;
        }
        if (k === 'p' || k === 'P') {
          if (state === 'playing') state = 'paused';
          else if (state === 'paused') state = 'playing';
          syncPlayBtn();
          return;
        }
        if (state === 'playing' && DIRS[code]) {
          pushDir(DIRS[code]);
        }
      });

      pcPlay.addEventListener('click', function () { open(); });
      pcPause.addEventListener('click', function () {
        if (!isOpen) return;
        if (state === 'playing') state = 'paused';
        else if (state === 'paused') state = 'playing';
        syncPlayBtn();
      });
      pcStep.addEventListener('click', stepOnce);

      inject();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { if (isOpen) draw(performance.now()); });
      }
    })();
