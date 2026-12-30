(function () {
  // To add a trait: append an entry to TRAITS (id must be unique, icon one of ICONS keys,
  // media.type 'image' or 'video'). Everything renders automatically.
  var TRAITS = [
    {
      id: 'developer', label: 'The Developer', icon: 'code',
      description: 'I enjoy turning ideas into playable experiences, developing gameplay systems and solving technical challenges through experimentation.',
      project: 'StoneBound', role: 'Personal Project · Sole Developer',
      question: 'How can two characters with different abilities work together as a single gameplay mechanic?',
      solution: 'I developed a character-switching system in which the inactive character turns into stone, becoming part of the environment and allowing the player to solve puzzles.',
      skills: ['C#', 'Unity', 'Gameplay Systems', 'Physics', 'System Design'],
      media: { type: 'image', src: 'assets/Behind/stonebound.webp', alt: 'StoneBound gameplay: two characters in a cave level', width: 960, height: 591 },
      link: { href: 'projects.html#stonebound', external: false }
    },
    {
      id: 'artist', label: 'The Artist', icon: 'brush',
      description: 'My background in traditional drawing and painting influences how I approach game development. I enjoy combining technical functionality with visual creativity.',
      project: 'Drawn Defenders', role: 'Game Design & Development · Tech Lead & Art Tech',
      question: 'How can an RTS game have a distinctive visual identity?',
      solution: 'I combined hand-drawn visual elements with gameplay systems, contributing to both the technical implementation and artistic direction of the project.',
      skills: ['Technical Art', 'Asset Integration', 'Visual Design', '2D Art'],
      media: { type: 'image', src: 'assets/Behind/drawn-defenders.webp', alt: 'Drawn Defenders title screen with hand-drawn buildings and trees', width: 960, height: 536 },
      link: { href: 'projects.html#drawn-defenders', external: false }
    },
    {
      id: 'builder', label: 'The Builder', icon: 'wrench',
      description: 'When I encounter limitations in my workflow, I often find myself wondering whether I could build a better solution myself.',
      project: 'Blockbench to Unity Importer', role: 'Open-Source Unity Package',
      question: "Why can't Unity work directly with Blockbench model files?",
      solution: 'I developed an open-source Unity package that allows Unity to import .bbmodel files directly, simplifying the asset creation and integration process.',
      skills: ['C#', 'Editor Scripting', 'Asset Pipelines', 'Developer Tools', 'Open Source'],
      media: { type: 'image', src: 'assets/Behind/blockbench-placeholder.svg', alt: 'Placeholder image for the Blockbench to Unity Importer project', width: 800, height: 500 },
      link: { href: 'https://github.com/DenIlchy/BlockBench-to-Unity-6.0-', external: true, label: 'View on GitHub →' }
    },
    {
      id: 'designer', label: 'The Game Designer', icon: 'gamepad',
      description: 'I enjoy experimenting with game mechanics, creating rules and understanding how design decisions influence the player experience.',
      project: 'DAGMA', role: 'GMTK Game Jam 2026 · Developer & Designer',
      question: 'How can a simple countdown mechanic become a competitive gameplay experience?',
      solution: 'I contributed to creating a competitive stop-and-go racing game, developing its core gameplay logic, AI opponents, game flow and user interface.',
      skills: ['Game Design', 'Rapid Prototyping', 'Gameplay Logic', 'UI/UX'],
      media: { type: 'image', src: 'assets/Behind/dagma.webp', alt: 'DAGMA race with a "Red Light Soon!" countdown', width: 960, height: 539 },
      link: { href: 'projects.html#dagma', external: false }
    }
  ];

  var ICONS = {
    code: '<path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    brush: '<path d="M10.5 2.5l3 3-5.8 5.8-3.6.6.6-3.6z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M4.6 12.4c-1.4 0-2.1.9-2.1 2.1 1.2 0 2.6-.3 2.6-1.6" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>',
    wrench: '<path d="M9.9 2.6a3.4 3.4 0 0 0-4.5 4.4L2.6 9.8a2 2 0 1 0 2.8 2.8l2.8-2.8a3.4 3.4 0 0 0 4.4-4.5l-2 2-2.1-.6-.6-2.1z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    gamepad: '<rect x="1.5" y="5" width="13" height="7" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M5 7.5v3M3.5 9h3" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="10.6" cy="8.1" r=".9" fill="currentColor"/><circle cx="12.4" cy="10" r=".9" fill="currentColor"/>'
  };

  var root = document.getElementById('bdTraits');
  if (!root) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = [];
  var panels = [];
  var active = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function svgIcon(name) {
    var span = document.createElement('span');
    span.className = 'bd-ico';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true">' + ICONS[name] + '</svg>';
    return span.firstChild;
  }

  function buildMedia(media) {
    var node;
    if (media.type === 'video') {
      node = document.createElement('video');
      node.muted = true;
      node.loop = true;
      node.playsInline = true;
      node.setAttribute('playsinline', '');
      node.preload = 'none';
      if (media.poster) node.poster = media.poster;
      node.setAttribute('data-src', media.src);
    } else {
      node = document.createElement('img');
      node.alt = media.alt || '';
      node.loading = 'lazy';
      node.decoding = 'async';
      node.setAttribute('data-src', media.src);
    }
    if (media.width) node.setAttribute('width', media.width);
    if (media.height) node.setAttribute('height', media.height);
    return node;
  }

  function loadMedia(panel) {
    var nodes = panel.querySelectorAll('[data-src]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].src = nodes[i].getAttribute('data-src');
      nodes[i].removeAttribute('data-src');
    }
  }

  function syncMediaPlayback(i) {
    var video = panels[i].querySelector('video');
    if (!video) return;
    if (i === active && !reducedMotion) {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      video.pause();
    }
  }

  function activate(i, focus, scroll) {
    var j;
    active = i;
    for (j = 0; j < tabs.length; j++) {
      var on = j === i;
      tabs[j].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[j].tabIndex = on ? 0 : -1;
      tabs[j].classList.toggle('active', on);
      panels[j].classList.toggle('bd-active', on);
      if (on) {
        panels[j].removeAttribute('inert');
        panels[j].setAttribute('aria-hidden', 'false');
        loadMedia(panels[j]);
      } else {
        panels[j].setAttribute('inert', '');
        panels[j].setAttribute('aria-hidden', 'true');
      }
      syncMediaPlayback(j);
    }
    if (focus) tabs[i].focus();
    if (scroll !== false) {
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  function onKey(e) {
    var i = tabs.indexOf(e.target);
    if (i < 0) return;
    var n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    if (n === null) return;
    e.preventDefault();
    activate(n, true);
  }

  function buildPanel(trait, i) {
    var panel = el('div', 'bd-panel window-body');
    panel.id = 'bd-panel-' + trait.id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'bd-tab-' + trait.id);
    panel.tabIndex = 0;

    var text = el('div', 'bd-text');
    text.appendChild(el('p', 'bd-desc', trait.description));
    text.appendChild(el('div', 'tools-label', 'The question'));
    text.appendChild(el('p', 'bd-question', trait.question));
    text.appendChild(el('div', 'tools-label', 'The solution'));
    text.appendChild(el('p', 'bd-solution', trait.solution));
    text.appendChild(el('div', 'tools-label', 'Skills'));
    var skills = el('div', 'proj-tools');
    trait.skills.forEach(function (s) { skills.appendChild(el('span', 'tag', s)); });
    text.appendChild(skills);

    var col = el('div', 'bd-media-col');
    var fig = el('figure', 'bd-media');
    fig.appendChild(buildMedia(trait.media));
    col.appendChild(fig);
    col.appendChild(el('div', 'proj-title bd-proj-name', trait.project));
    col.appendChild(el('div', 'proj-sub', trait.role));
    var btn = el('a', 'btn btn-primary bd-explore', (trait.link.label || 'Explore Project →'));
    btn.href = trait.link.href;
    if (trait.link.external) {
      btn.target = '_blank';
      btn.rel = 'noopener';
    }
    col.appendChild(btn);

    panel.appendChild(text);
    panel.appendChild(col);
    return panel;
  }

  var tablist = el('div', 'window-tabs bd-tabs');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Sides of my personality');
  var panelsWrap = el('div', 'bd-panels');

  TRAITS.forEach(function (trait, i) {
    var tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab bd-tab';
    tab.id = 'bd-tab-' + trait.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'bd-panel-' + trait.id);
    tab.appendChild(svgIcon(trait.icon));
    tab.appendChild(document.createTextNode(trait.label));
    tab.addEventListener('click', function () { activate(i, false); });
    tab.addEventListener('keydown', onKey);
    tabs.push(tab);
    tablist.appendChild(tab);
    panels.push(buildPanel(trait, i));
    panelsWrap.appendChild(panels[i]);
  });

  root.appendChild(tablist);
  root.appendChild(panelsWrap);

  activate(0, false, false);

  // Enable transitions only after the initial state is painted.
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { root.classList.add('bd-ready'); });
  });

  window.addEventListener('load', function () {
    panels.forEach(loadMedia);
  });
})();
