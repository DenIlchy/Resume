(function () {
  var GAMES = [
    { name: 'Blinded by Roses', src: 'assets/games/BlindedByRoses/index.html', ratio: 1.6 },
    { name: 'Drawn Defenders', src: 'assets/games/DrawnDefenders/index.html', ratio: 16 / 9 },
    { name: 'StoneBound', src: 'assets/games/StoneBound/index.html', ratio: 1.6 }
  ];
  var modal, bodyEl, tabEl, frame, gamePlay;
  var pcPlay = document.getElementById('pcPlay');
  var pcPause = document.getElementById('pcPause');
  var pcStep = document.getElementById('pcStep');
  if (!pcPlay) return;

  var isOpen = false;
  var current = -1;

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
          '<div class="play-controls game-controls">' +
            '<button type="button" class="pc-btn" id="gamePlay" aria-label="Play" title="Play"><svg viewBox="0 0 16 16"><path d="M5 3.4v9.2L12.7 8 5 3.4z" fill="currentColor"/></svg></button>' +
            '<button type="button" class="pc-btn" id="gamePause" aria-label="Pause" title="Pause"><svg viewBox="0 0 16 16"><path d="M5 3.5h2.1v9H5zM8.9 3.5H11v9H8.9z" fill="currentColor"/></svg></button>' +
            '<button type="button" class="pc-btn" id="gameStep" aria-label="Step" title="Step"><svg viewBox="0 0 16 16"><path d="M4 3.5h2v9H4zM13 8 7.5 12V4z" fill="currentColor"/></svg></button>' +
          '</div>' +
          '<span class="tab-tools">' +
            '<button type="button" class="game-close" id="gameClose" aria-label="Close">&times;</button>' +
          '</span>' +
        '</div>' +
        '<div class="game-body"></div>' +
      '</div>';
    document.body.appendChild(modal);
    tabEl = modal.querySelector('.tab.active');
    bodyEl = modal.querySelector('.game-body');
    gamePlay = document.getElementById('gamePlay');
    document.getElementById('gameClose').addEventListener('click', close);
    gamePlay.addEventListener('click', onPlay);
    document.getElementById('gamePause').addEventListener('click', onPause);
    document.getElementById('gameStep').addEventListener('click', onStep);
  }

  function pickRandom(exclude) {
    if (GAMES.length < 2) return 0;
    var i;
    do { i = (Math.random() * GAMES.length) | 0; } while (i === exclude);
    return i;
  }

  function load(i) {
    current = i;
    if (frame) { frame.parentNode.removeChild(frame); frame = null; }
    tabEl.lastChild.nodeValue = GAMES[i].name;
    frame = document.createElement('iframe');
    frame.className = 'game-frame';
    frame.setAttribute('allow', 'fullscreen; autoplay');
    frame.setAttribute('allowfullscreen', '');
    frame.style.setProperty('--ar', GAMES[i].ratio);
    frame.addEventListener('load', function () {
      try { frame.contentWindow.focus(); } catch (e) {}
    });
    bodyEl.appendChild(frame);
    frame.src = GAMES[i].src;
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    pcPlay.classList.add('active');
    gamePlay.classList.add('active');
    load(pickRandom(-1));
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    if (frame) { frame.parentNode.removeChild(frame); frame = null; }
    current = -1;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    pcPlay.classList.remove('active');
    gamePlay.classList.remove('active');
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });

  function onPlay() { open(); }
  function onPause() { close(); }
  function onStep() {
    if (!isOpen) { open(); return; }
    load(pickRandom(current));
  }

  pcPlay.addEventListener('click', onPlay);
  pcPause.addEventListener('click', onPause);
  pcStep.addEventListener('click', onStep);

  inject();
})();
