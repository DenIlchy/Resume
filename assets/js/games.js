(function () {
  var GAMES = [
    { name: 'Blinded by Roses', src: 'assets/games/BlindedByRoses/index.html' },
    { name: 'Drawn Defenders', src: 'assets/games/DrawnDefenders/index.html' },
    { name: 'StoneBound', src: 'assets/games/StoneBound/index.html' }
  ];
  var FRAME_CSS =
    'body{margin:0;overflow:hidden;background:#191919}' +
    '#unity-container{position:fixed!important;inset:0;transform:none!important;width:100%;height:100%}' +
    '#unity-canvas{width:100%!important;height:100%!important;display:block}' +
    '#unity-footer{display:none}';

  var modal, bodyEl, tabEl, frame;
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
          '<span class="tab-tools">' +
            '<button type="button" class="game-close" id="gameClose" aria-label="Close">&times;</button>' +
          '</span>' +
        '</div>' +
        '<div class="game-body"></div>' +
      '</div>';
    document.body.appendChild(modal);
    tabEl = modal.querySelector('.tab.active');
    bodyEl = modal.querySelector('.game-body');
    document.getElementById('gameClose').addEventListener('click', close);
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
    frame.addEventListener('load', function () {
      try {
        var style = frame.contentDocument.createElement('style');
        style.textContent = FRAME_CSS;
        frame.contentDocument.head.appendChild(style);
      } catch (e) {}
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
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });

  pcPlay.addEventListener('click', function () { open(); });
  pcPause.addEventListener('click', function () { close(); });
  pcStep.addEventListener('click', function () {
    if (!isOpen) { open(); return; }
    load(pickRandom(current));
  });

  inject();
})();
