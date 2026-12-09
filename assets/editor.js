function createGearixEditor(game) {
  'use strict';

  const {
    width, height, radii, randomPinLayouts, tr, simulate, checkPlacementValid,
    showScene, play, home, stage, art, atlas, drawGear, drawGearDepth, drawEmptyPeg, drawMountedGearPin,
  } = game;
  const $ = id => document.getElementById(id);
  const libraryScene = $('workshopScene');
  const editorScene = $('editorScene');
  const canvas = $('editorCanvas');
  const ctx = canvas.getContext('2d');
  const titleInput = $('draftTitle');
  const toolInput = $('editorTool');
  const toolFace = $('editorToolFace');
  const toolList = $('editorToolsList');
  const sizeInput = $('editorSize');
  const directionInput = $('editorDirection');
  const randomPinsInput = $('randomPinsCount');
  const randomGearsInput = $('randomGearsCount');
  const magnet = $('editorMagnet');
  const rulers = {x: $('horizontalRuler'), y: $('verticalRuler')};
  const guideLayer = $('editorGuides');
  const boardLength = {x: width, y: height};
  const guideLabels = {x: 'verticalGuide', y: 'horizontalGuide'};
  const GRID = 12;
  const GUIDE_SNAP_PX = 9;
  const GUIDE_RELEASE_PX = 14;
  const MAX_PARTS = 32;
  const MAX_CODE = 6000;
  const WORKSHOP_KEY = 'gearix_workshop_v1';
  const SOLID_GEARS = new Set(['motor', 'gear', 'target', 'fixed']);
  const PIECES = [...SOLID_GEARS, 'peg'];
  const TOOLS = ['motor', 'gear', 'target', 'fixed', 'varGear', 'erase'];
  // The variable tool places a fixed gear with sizes.
  const toolKind = t => (t === 'varGear' ? 'fixed' : t);
  const SIZES = ['S', 'M', 'L', 'XL'];
  let records = new Map();
  let draft = null;
  let editingId = null;
  let editorBaseline = '';
  let selectedIndex = -1;
  let gesture = null;
  let dragFrame = null;
  const guides = [];
  let guideDrag = null;
  let placementSize = 'M';
  let placementDirection = 1;
  let placementVar = ['M', 'L'];
  let tool = 'gear';
  let undo = [];
  let redo = [];
  let cursor = {x: Math.floor(width / (2 * GRID)) * GRID, y: Math.floor(height / (2 * GRID)) * GRID};
  let showCursor = false;
  let boardMessage = null;
  let boardNoticeTimer = 0;
  let libraryMessage = null;

  function tidyTitle(text) {
    return text.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 48);
  }

  function radius(part) {
    return radii[part.size] || 0;
  }

  // A variable gear claims the circle of its largest size against other fixed parts, so it can always grow.
  function reach(part) {
    return part.sizes ? Math.max(...part.sizes.map(size => radii[size])) : radius(part);
  }

  function fits(part, others) {
    const margin = reach(part) + (SOLID_GEARS.has(part.kind) ? 4.2 : 4);
    if (part.x < margin || part.x > width - margin || part.y < margin || part.y > height - margin) return false;
    return others.every(other => {
      const gap = Math.hypot(other.x - part.x, other.y - part.y);
      if (part.kind === 'peg' || other.kind === 'peg') return gap >= 12;
      const fixedPair = part.kind !== 'gear' && other.kind !== 'gear';
      return gap >= (fixedPair ? reach(part) + reach(other) : radius(part) + radius(other)) - 0.15;
    });
  }

  function normalize(value) {
    if (value?.v !== 1 || typeof value.title !== 'string' || !Array.isArray(value.parts) || value.parts.length > MAX_PARTS) return null;
    const randomPins = value.randomPins ?? 0;
    const randomGears = value.randomGears ?? 0;
    if (!Number.isInteger(randomPins) || randomPins < 0 || randomPins > 9) return null;
    if (!Number.isInteger(randomGears) || randomGears < 0 || randomGears > 5) return null;
    const parts = [];
    for (const item of value.parts) {
      if (item?.kind === 'blocker') continue; // Keep pre-removal workshop saves and share codes playable.
      if (!PIECES.includes(item?.kind) || !Number.isFinite(item.x) || !Number.isFinite(item.y)) return null;
      const part = {kind: item.kind, x: Math.round(item.x * 10) / 10, y: Math.round(item.y * 10) / 10};
      if (SOLID_GEARS.has(part.kind)) {
        if (!Object.hasOwn(radii, item.size)) return null;
        part.size = item.size;
      }
      if (part.kind === 'motor' || part.kind === 'target') {
        if (!(part.kind === 'motor' ? [-1, 1] : [-1, 0, 1]).includes(item.dir)) return null;
        part.dir = item.dir;
      }
      if (item.sizes !== undefined) {
        const sizes = SIZES.filter(size => item.sizes?.includes?.(size));
        if (part.kind !== 'fixed' || sizes.length < 2 || sizes.length !== item.sizes.length || !sizes.includes(part.size)) return null;
        part.sizes = sizes;
      }
      if (!fits(part, parts)) return null;
      parts.push(part);
    }
    return {
      v: 1, title: tidyTitle(value.title), parts,
      ...(randomPins ? {randomPins} : {}),
      ...(randomGears ? {randomGears} : {}),
      ...(/^[A-Z]{2}$/.test(value.flag ?? "") ? {flag: value.flag} : {}),
    };
  }

  function makeLevel(data, id) {
    const level = {
      id, chapter: 'Custom', title: data.title.trim() || tr('untitled'),
      pegs: [], tray: [], solution: [], randomPins: data.randomPins ?? 0, randomGears: data.randomGears ?? 0,
    };
    for (const part of data.parts) {
      const peg = {x: part.x, y: part.y};
      if (part.kind === 'gear') {
        level.solution.push({peg: level.pegs.length, size: part.size});
        level.tray.push(part.size);
      } else if (part.kind !== 'peg') {
        peg.fixed = {type: part.kind, size: part.size};
        if (part.kind === 'motor') peg.fixed.dir = part.dir;
        if (part.kind === 'target') peg.fixed.reqDir = part.dir;
        if (part.sizes) Object.assign(peg.fixed, {sizes: part.sizes, answer: part.size});
      }
      level.pegs.push(peg);
    }
    return level;
  }

  function layoutFor(data) {
    const level = makeLevel(data, '');
    const placed = Object.fromEntries(level.solution.map(step => [step.peg, step.size]));
    return {level, placed};
  }

  function inspect(data) {
    const {level, placed} = layoutFor(data);
    if (data.parts.some((part, index) => !fits(part, data.parts.slice(0, index)))) {
      return {level, placed, issue: 'noSpace'};
    }
    for (const step of level.solution) {
      if (!checkPlacementValid(level, placed, step.peg, step.size).ok) return {level, placed, issue: 'noSpace'};
    }
    if (!level.pegs.some(p => p.fixed?.type === 'motor')) return {level, placed, issue: 'needsMotor'};
    if (!level.pegs.some(p => p.fixed?.type === 'target')) return {level, placed, issue: 'needsTarget'};
    if (!level.tray.length) return {level, placed, issue: 'needsGear'};
    if (level.tray.length > 8 || level.pegs.filter(p => p.fixed?.type === 'target').length > 4) return {level, placed, issue: 'pieceLimit'};
    if (level.randomPins && !randomPinLayouts(level).length) return {level, placed, issue: 'randomPinsSpace'};
    // Variable gears may start at any of their sizes, the answer included: it must not solve on its own.
    if (simulate(level, {}).solved) return {level, placed, issue: 'alreadySolved'};
    const result = simulate(level, placed);
    if (result.anyJam) return {level, placed, issue: 'jamHelp'};
    if (result.wrongDirCount) return {level, placed, issue: 'directionHelp'};
    return {level, placed, issue: result.solved ? null : 'connectTarget'};
  }

  const flagEmoji = code => String.fromCodePoint(...[...code].map(c => 0x1F1A5 + c.charCodeAt(0)));

  function encode(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return 'G1.' + btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function recordId(data) {
    let hash = 14695981039346656037n;
    for (const char of encode(data)) hash = BigInt.asUintN(64, (hash ^ BigInt(char.charCodeAt(0))) * 1099511628211n);
    return hash.toString(16);
  }

  function readCode(value) {
    const code = value.trim();
    if (code.length > MAX_CODE || !/^G1\.[A-Za-z0-9_-]+$/.test(code)) return null;
    try {
      const bytes = Uint8Array.from(atob(code.slice(3).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      return normalize(JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)));
    } catch (_) {
      return null;
    }
  }

  try {
    const stored = JSON.parse(localStorage.getItem(WORKSHOP_KEY)) || {};
    for (const saved of stored.levels || []) {
      const data = normalize(saved.data);
      if (data && !inspect(data).issue) records.set(recordId(data), {
        data, liked: saved.liked === true, builtin: saved.builtin === true,
        ...(/^[0-9a-f]{16}$/.test(saved.remote) ? {remote: saved.remote} : {}),
        reaction: {
          diff: ['easy', 'ok', 'hard'].includes(saved.reaction?.diff) ? saved.reaction.diff : null,
          fun: ['boring', 'fine', 'fun'].includes(saved.reaction?.fun) ? saved.reaction.fun : null,
          rec: saved.reaction?.rec === true,
        },
        result: ['cleared', 'gaveUp'].includes(saved.result) ? saved.result : null,
        created: Number(saved.created) || 0,
        plays: Array.isArray(saved.plays) ? saved.plays.filter(Number.isFinite).slice(-200) : [],
      });
    }
    if (Object.hasOwn(stored, 'drafts')) {
      delete stored.drafts;
      localStorage.setItem(WORKSHOP_KEY, JSON.stringify(stored));
    }
  } catch (_) {}

  // Built-in levels are only stored once the player has touched them (played, liked, reacted).
  const touched = r => r.liked || r.plays?.length || r.result || r.reaction?.diff || r.reaction?.fun || r.reaction?.rec;
  function persist(levels = records) {
    try {
      localStorage.setItem(WORKSHOP_KEY, JSON.stringify({levels: [...levels.values()].filter(r => !r.builtin || touched(r))}));
      return true;
    } catch (_) {
      return false;
    }
  }

  function setLibraryStatus(key = null) {
    libraryMessage = key;
    const el = $('workshopStatus');
    el.hidden = !key;
    el.textContent = key ? tr(key) : '';
  }

  let fromStage = false;
  function showLibrary() {
    fromStage = false;
    $('sharePanel').hidden = true;
    setLibraryStatus();
    renderLibrary();
    showScene(libraryScene);
  }

  function button(label, action, primary = false) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = (primary ? 'wood-btn' : 'wood-btn-dark') + ' rounded-lg';
    el.textContent = tr(label);
    el.onclick = action;
    return el;
  }

  function emptyArt(action) {
    const box = document.createElement('div');
    box.className = 'empty-state';
    const img = new Image();
    img.src = 'assets/empty-workshop.jpg';
    img.alt = '';
    img.width = img.height = 150;
    img.onerror = () => { img.style.visibility = 'hidden'; }; // keep the slot so the CTA never jumps
    box.append(img);
    if (action) box.append(button('createLevel', action, true));
    return box;
  }

  function renderLibrary() {
    const list = $('customLevels');
    list.replaceChildren();
    const own = [...records].filter(([, record]) => !record.builtin);
    if (!own.length) list.append(emptyArt());
    for (const [id, record] of own.reverse()) {
      const card = document.createElement('article');
      card.className = 'creator-card';
      const header = document.createElement('div');
      header.className = 'creator-card-title';
      const title = document.createElement('h3');
      title.dir = 'auto';
      title.textContent = record.data.title || tr('untitled');
      const heart = document.createElement('span');
      heart.textContent = record.liked ? '♥' : '♡';
      heart.setAttribute('aria-label', tr(record.liked ? 'hearted' : 'heart'));
      header.append(title, heart);
      const actions = document.createElement('div');
      actions.className = 'creator-actions';
      actions.append(
        button('start', () => play(makeLevel(record.data, id)), true),
        button('edit', () => openEditor(id)),
        button('shareCode', () => {
          $('sharePanel').hidden = false;
          $('shareValue').value = encode(record.data);
          $('shareValue').focus();
          $('shareValue').select();
        }),
      );
      if (game.levelsApi) {
        const publish = button(record.remote ? 'published' : 'publish', async () => {
          publish.disabled = true;
          const result = await send('/levels', {code: encode(record.data)});
          if (!result?.key) { publish.disabled = false; return setLibraryStatus('uploadFailed'); }
          record.remote = result.key;
          persist();
          renderLibrary();
        });
        publish.disabled = Boolean(record.remote);
        actions.append(publish);
      }
      card.append(header, actions);
      list.append(card);
    }
  }

  function importLevel(code, autoPlay = false) {
    showLibrary();
    const data = readCode(code);
    if (!data || inspect(data).issue) {
      setLibraryStatus('badCode');
      return false;
    }
    const id = recordId(data);
    if (!records.has(id)) records.set(id, {data, liked: false, created: Date.now(), plays: []});
    const saved = persist();
    if (autoPlay) play(makeLevel(records.get(id).data, id));
    else {
      renderLibrary();
      setLibraryStatus(saved ? 'imported' : 'storageUnavailable');
    }
    return true;
  }

  function starter() {
    return {
      v: 1, title: '', parts: [
        {kind: 'motor', x: 118, y: 216, size: 'M', dir: 1},
        {kind: 'gear', x: 190, y: 216, size: 'M'},
        {kind: 'target', x: 262, y: 216, size: 'M', dir: 0},
      ],
    };
  }

  function openEditor(id = null) {
    editingId = id;
    draft = structuredClone(records.get(id)?.data || starter());
    editorBaseline = JSON.stringify(draft);
    titleInput.value = draft.title;
    undo = [];
    redo = [];
    selectedIndex = -1;
    gesture = null;
    guideDrag = null;
    for (const guide of guides.slice()) removeGuide(guide);
    magnet.setAttribute('aria-pressed', 'true');
    boardMessage = null;
    showCursor = false;
    placementSize = 'M';
    placementDirection = 1;
    tool = 'gear';
    closeToolList();
    showScene(editorScene);
    updateTools(true);
  }

  // The circle a variable gear may grow into: no other fixed part may sit inside it.
  function drawReach(c, x, y, part) {
    c.save();
    c.beginPath();
    c.arc(x, y, reach(part) + 4.2, 0, Math.PI * 2);
    c.fillStyle = 'rgba(251, 191, 36, 0.08)';
    c.fill();
    c.setLineDash([5, 4]);
    c.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }

  function appendToolPreview(element, kind) {
    if (kind === 'erase') {
      element.append($('deleteEditorPart').querySelector('svg').cloneNode(true));
      return;
    }
    const icon = document.createElement('canvas');
    icon.width = icon.height = 64;
    icon.setAttribute('aria-hidden', 'true');
    const drawing = icon.getContext('2d');
    const base = toolKind(kind);
    if (base === 'gear') drawMountedGearPin(drawing, 32, 32, 'S');
    drawGear(drawing, 32, 32, 'S', 0, {type: base === 'gear' ? 'player' : base, motorDir: 1, variable: kind === 'varGear'});
    element.append(icon);
  }

  function renderToolList() {
    toolFace.replaceChildren();
    appendToolPreview(toolFace, tool);
    const title = document.createElement('span');
    title.id = 'editorToolTitle';
    title.textContent = tr(tool);
    toolFace.append(title);
    toolList.replaceChildren(...TOOLS.map(kind => {
      const option = document.createElement('button');
      option.type = 'button';
      option.dataset.tool = kind;
      option.tabIndex = -1;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', String(kind === tool));
      appendToolPreview(option, kind);
      const help = document.createElement('span');
      help.className = 'tool-help';
      help.textContent = '?';
      help.setAttribute('aria-label', tr(kind + 'Help'));
      // The "?" opens a short note under the row instead of picking the tool.
      help.onclick = event => {
        event.stopPropagation();
        const open = option.nextElementSibling?.classList.contains('tool-help-text');
        toolList.querySelectorAll('.tool-help-text').forEach(el => el.remove());
        if (open) return;
        const note = document.createElement('p');
        note.className = 'tool-help-text';
        note.textContent = tr(kind + 'Help');
        option.after(note);
      };
      option.append(tr(kind), help);
      option.onclick = () => {
        tool = kind;
        closeToolList(true);
        selectedIndex = -1;
        boardMessage = null;
        updateTools(true);
      };
      return option;
    }));
  }

  function closeToolList(focus = false) {
    toolList.hidden = true;
    toolInput.setAttribute('aria-expanded', 'false');
    if (focus) toolInput.focus();
  }

  function openToolList() {
    toolList.hidden = false;
    toolInput.setAttribute('aria-expanded', 'true');
    toolList.querySelector('[aria-selected="true"]')?.focus();
  }

  function updateTools(reset = false) {
    if (reset) {
      renderToolList();
    }
    const selected = draft?.parts[selectedIndex];
    const kind = selected?.kind ?? toolKind(tool);
    const movable = kind === 'gear' || kind === 'peg'; // '-' turns a movable gear into an empty pin
    $('editorSizeField').hidden = !SOLID_GEARS.has(kind) && kind !== 'peg';
    $('editorPinSize').hidden = $('editorPinSize').disabled = !movable;
    if (!selected && !movable && placementSize === '-') placementSize = 'M';
    $('editorDirectionField').hidden = kind !== 'motor' && kind !== 'target';
    $('editorRandomCounts').hidden = toolKind(tool) !== 'gear';
    if (!selected && tool === 'varGear') placementVar = SIZES.filter(size => size === placementSize || placementVar.includes(size));
    const varSizes = selected ? selected.sizes : tool === 'varGear' ? placementVar : null;
    $('editorVarField').hidden = !varSizes;
    $('editorSizeField').querySelector('span').textContent = tr(varSizes ? 'answerSize' : 'size');
    const answer = selected?.size ?? placementSize;
    for (const box of $('editorVarField').querySelectorAll('input')) {
      box.checked = Boolean(varSizes?.includes(box.value));
      box.parentElement.classList.toggle('is-answer', box.value === answer); // locked: the answer is always a choice
    }
    randomPinsInput.value = String(draft?.randomPins ?? 0);
    randomGearsInput.value = String(draft?.randomGears ?? 0);
    $('deleteEditorPart').hidden = !selected;
    sizeInput.value = selected ? (selected.size ?? '-') : placementSize;
    $('eitherDirection').disabled = kind === 'motor';
    directionInput.value = String(selected?.dir ?? (kind === 'motor' && placementDirection === 0 ? 1 : placementDirection));
    refreshEditor();
  }

  function notifyEditor(key) {
    clearTimeout(boardNoticeTimer);
    boardMessage = key;
    refreshEditor();
    boardNoticeTimer = setTimeout(() => { boardMessage = null; refreshEditor(); }, 1800);
  }

  function editorState() {
    return {parts: draft.parts, randomPins: draft.randomPins, randomGears: draft.randomGears};
  }

  function rememberEdit() {
    undo.push(editorState());
    if (undo.length > 40) undo.shift();
    redo = [];
  }

  function setRandomCount(key, count) {
    if (count) draft[key] = count;
    else delete draft[key];
  }

  function changeParts(parts, nextSelection = selectedIndex) {
    rememberEdit();
    draft.parts = parts;
    selectedIndex = nextSelection;
    boardMessage = null;
    updateTools();
  }

  function stepHistory(from, to) {
    if (!from.length) return;
    to.push(editorState());
    const snapshot = from.pop();
    draft.parts = snapshot.parts;
    setRandomCount('randomPins', snapshot.randomPins);
    setRandomCount('randomGears', snapshot.randomGears);
    selectedIndex = -1;
    boardMessage = null;
    updateTools();
  }

  function snapGuides(at, previous = {}) {
    const nearest = {};
    if (magnet.getAttribute('aria-pressed') !== 'true') return nearest;
    const scale = {x: canvas.clientWidth / width, y: canvas.clientHeight / height};
    for (const axis of ['x', 'y']) {
      const held = previous[axis];
      if (held && Math.abs(held.value - at[axis]) * scale[axis] <= GUIDE_RELEASE_PX) {
        nearest[axis] = held;
        continue;
      }
      let best = GUIDE_SNAP_PX;
      for (const guide of guides) {
        if (guide.axis !== axis || guide.line.hidden) continue;
        const distance = Math.abs(guide.value - at[axis]) * scale[axis];
        if (distance <= best) {
          best = distance;
          nearest[axis] = guide;
        }
      }
    }
    return nearest;
  }

  function guidePoint(at, locked) {
    return {x: locked.x?.value ?? at.x, y: locked.y?.value ?? at.y};
  }

  function addOrMove(part, at, ignoredIndex, locked = {}) {
    const others = draft.parts.filter((_, index) => index !== ignoredIndex);
    at = guidePoint(at, locked);
    const rounded = {...part, ...guidePoint({x: Math.round(at.x / GRID) * GRID, y: Math.round(at.y / GRID) * GRID}, locked)};
    const lockAxis = locked.x ? 'x' : locked.y ? 'y' : null;
    if (SOLID_GEARS.has(part.kind) && !(locked.x && locked.y)) {
      const candidates = [];
      for (const other of others) {
        if (!SOLID_GEARS.has(other.kind)) continue;
        const dx = at.x - other.x;
        const dy = at.y - other.y;
        const distance = Math.hypot(dx, dy);
        const sum = radius(part) + radius(other);
        const difference = Math.abs(distance - sum);
        if (difference > GRID || !distance) continue;
        let points = [{x: other.x + dx * sum / distance, y: other.y + dy * sum / distance}];
        if (lockAxis) {
          const freeAxis = lockAxis === 'x' ? 'y' : 'x';
          const offset = Math.sqrt(sum ** 2 - (at[lockAxis] - other[lockAxis]) ** 2);
          if (!Number.isFinite(offset)) continue;
          points = [-offset, offset].map(value => ({...at, [freeAxis]: other[freeAxis] + value}));
        }
        for (const point of points) {
          const snapped = {...part, x: Math.round(point.x * 10) / 10, y: Math.round(point.y * 10) / 10};
          const shift = Math.hypot(snapped.x - at.x, snapped.y - at.y);
          if (shift <= GRID && fits(snapped, others)) candidates.push({part: snapped, distance: shift});
        }
      }
      candidates.sort((a, b) => a.distance - b.distance);
      if (candidates.length) return candidates[0].part;
    }
    if (fits(rounded, others)) return rounded;
    if (!lockAxis) return null;
    const aligned = {...part, x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10};
    return fits(aligned, others) ? aligned : null;
  }

  function selectPart(index) {
    selectedIndex = index;
    boardMessage = null;
    updateTools();
  }

  function findPart(at) {
    let nearest = -1;
    let bestDistance = Infinity;
    draft.parts.forEach((part, index) => {
      const distance = Math.hypot(part.x - at.x, part.y - at.y);
      if (distance <= Math.max(13, radius(part) + 4.2) && distance < bestDistance) {
        nearest = index;
        bestDistance = distance;
      }
    });
    return nearest;
  }

  function eraseSelected() {
    if (selectedIndex >= 0) changeParts(draft.parts.filter((_, index) => index !== selectedIndex), -1);
  }

  function updatePart(index, part) {
    const parts = draft.parts.slice();
    parts[index] = part;
    changeParts(parts, index);
  }

  // Why a placement failed: if it fits once variable gears stop claiming their growth circle, that circle is the cause.
  function spaceIssue(part, at, ignoredIndex, locked) {
    const strip = ({sizes, ...rest}) => rest;
    const saved = draft.parts;
    draft.parts = saved.map(strip);
    const plain = addOrMove(strip(part), at, ignoredIndex, locked);
    draft.parts = saved;
    return plain ? 'varSpace' : 'noSpace';
  }

  function useTool(at, index = findPart(at)) {
    const kind = toolKind(tool);
    if (index >= 0) {
      selectPart(index);
      if (kind === 'erase') eraseSelected();
      return;
    }
    selectPart(-1);
    if (kind === 'erase') return;
    if (draft.parts.length >= MAX_PARTS) return notifyEditor('pieceLimit');
    const pin = kind === 'gear' && placementSize === '-';
    const part = {kind: pin ? 'peg' : kind};
    if (SOLID_GEARS.has(part.kind)) part.size = placementSize;
    if (kind === 'motor' || kind === 'target') part.dir = Number(directionInput.value);
    if (tool === 'varGear') part.sizes = SIZES.filter(size => size === part.size || placementVar.includes(size));
    const locked = SOLID_GEARS.has(part.kind) ? snapGuides(at) : {};
    const next = addOrMove(part, at, -1, locked);
    if (!next) return notifyEditor(spaceIssue(part, at, -1, locked));
    changeParts([...draft.parts, next], draft.parts.length);
  }

  function getBoardPoint(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left - canvas.clientLeft) * width / canvas.clientWidth,
      y: (event.clientY - box.top - canvas.clientTop) * height / canvas.clientHeight,
    };
  }

  function showGuide(guide, visible = true) {
    const position = `${guide.value / boardLength[guide.axis] * 100}%`;
    const side = guide.axis === 'x' ? 'left' : 'top';
    guide.line.style[side] = position;
    guide.handle.style[side] = position;
    guide.line.hidden = !visible;
    guide.handle.hidden = !visible;
    if (visible) guide.handle.setAttribute('aria-label', `${tr(guideLabels[guide.axis])} ${guide.value}`);
  }

  function makeGuide(axis, value) {
    const line = document.createElement('div');
    line.className = 'editor-guide';
    line.dataset.axis = axis;
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'guide-handle';
    handle.dataset.axis = axis;
    const guide = {axis, value, line, handle};
    handle.addEventListener('keydown', event => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        removeGuide(guide);
        rulers[axis].firstElementChild.focus();
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        const directions = axis === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
        if (!directions.includes(event.key)) return;
        event.preventDefault();
        const delta = (event.key === directions[0] ? -1 : 1) * (event.shiftKey ? GRID : 1);
        guide.value = Math.round(Math.max(1, Math.min(boardLength[axis] - 1, guide.value + delta)) * 10) / 10;
        showGuide(guide);
      }
    });
    guideLayer.append(line);
    rulers[axis].append(handle);
    guides.push(guide);
    showGuide(guide);
    return guide;
  }

  function removeGuide(guide) {
    const index = guides.indexOf(guide);
    if (index >= 0) guides.splice(index, 1);
    guide.line.remove();
    guide.handle.remove();
  }

  function startGuide(event, surface, axis) {
    if (!draft || gesture || guideDrag || event.button !== 0) return;
    event.preventDefault();
    const existing = guides.find(guide => guide.handle === event.target);
    const guide = existing || makeGuide(axis, 0);
    guideDrag = {
      guide, id: event.pointerId, initial: existing?.value,
      offset: existing ? existing.value - getBoardPoint(event)[guide.axis] : 0,
    };
    guide.handle.classList.add('is-moving');
    if (!existing) showGuide(guide, false);
    surface.setPointerCapture(event.pointerId);
  }

  function moveGuide(event) {
    if (guideDrag?.id !== event.pointerId) return;
    const {guide, offset} = guideDrag;
    guide.value = Math.round((getBoardPoint(event)[guide.axis] + offset) * 10) / 10;
    showGuide(guide, guide.value > 0 && guide.value < boardLength[guide.axis]);
  }

  function finishGuide(event, cancelled = false) {
    if (guideDrag?.id !== event.pointerId) return;
    if (!cancelled) moveGuide(event);
    const {guide, initial} = guideDrag;
    guideDrag = null;
    guide.handle.classList.remove('is-moving');
    if (cancelled && initial !== undefined) {
      guide.value = initial;
      showGuide(guide);
    } else if (cancelled || guide.line.hidden) {
      removeGuide(guide);
    }
  }

  for (const ruler of Object.values(rulers)) {
    const axis = ruler.dataset.guides;
    ruler.addEventListener('pointerdown', event => startGuide(event, ruler, axis));
    ruler.firstElementChild.addEventListener('click', event => {
      if (event.detail !== 0 || gesture || guideDrag || !draft) return;
      let value = boardLength[axis] / 2;
      while (guides.some(guide => guide.axis === axis && Math.abs(guide.value - value) < 2)) value += GRID;
      if (value < boardLength[axis]) makeGuide(axis, value).handle.focus();
    });
  }
  window.addEventListener('pointermove', moveGuide);
  window.addEventListener('pointerup', finishGuide);
  window.addEventListener('pointercancel', event => finishGuide(event, true));
  window.addEventListener('lostpointercapture', event => finishGuide(event, true));
  window.addEventListener('blur', () => {
    if (guideDrag) finishGuide({pointerId: guideDrag.id}, true);
  });
  magnet.addEventListener('click', () => {
    if (gesture || guideDrag) return;
    magnet.setAttribute('aria-pressed', String(magnet.getAttribute('aria-pressed') !== 'true'));
  });

  function carriedPosition(event, grab) {
    const point = getBoardPoint(event);
    return {x: point.x + grab.offsetX, y: point.y + grab.offsetY};
  }

  function markSnapped(previous = {}, next = {}) {
    for (const axis of ['x', 'y']) {
      if (previous[axis] === next[axis]) continue;
      previous[axis]?.line.classList.remove('is-snapped');
      next[axis]?.line.classList.add('is-snapped');
    }
  }

  function prepareDrag() {
    const part = draft.parts[gesture.index];
    const current = layoutFor(draft);
    const angle = simulate(current.level, current.placed).gears.find(g => g.x === part.x && g.y === part.y)?.phase0 ?? 0;
    const background = layoutFor({...draft, parts: draft.parts.filter((_, index) => index !== gesture.index)});
    const backdrop = document.createElement('canvas').getContext('2d');
    renderBoard(backdrop, background.level, background.placed, null);
    gesture.backdrop = backdrop.canvas;
    gesture.part = part;
    gesture.angle = angle;
    $('testLevel').disabled = true;
    $('saveLevel').disabled = true;
    canvas.classList.add('is-dragging');
  }

  function queueDragFrame() {
    if (dragFrame !== null) return;
    dragFrame = requestAnimationFrame(() => {
      dragFrame = null;
      if (!gesture?.position) return;
      const {part, position: {x, y}, angle, backdrop} = gesture;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(backdrop, 0, 0, canvas.width, canvas.height);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      if (part.kind === 'peg') drawEmptyPeg(ctx, x, y, false, true);
      else {
        const type = part.kind === 'gear' ? 'player' : part.kind;
        if (part.sizes) drawReach(ctx, x, y, part);
        drawGearDepth(ctx, x, y, part.size, angle, type);
        if (type === 'player') drawMountedGearPin(ctx, x, y, part.size);
        drawGear(ctx, x, y, part.size, angle, {
          type, variable: Boolean(part.sizes), motorDir: part.kind === 'motor' ? part.dir : 0,
          reqDir: part.kind === 'target' ? part.dir : 0,
        });
      }
      drawSelection(ctx, {...part, x, y});
    });
  }

  function hasMoved(event, grab) {
    return grab.moved || Math.hypot(event.clientX - grab.clientX, event.clientY - grab.clientY) >= 5;
  }

  function updateGesture(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    if (!hasMoved(event, gesture)) return;
    gesture.moved = true;
    if (gesture.index < 0) {
      if (event.type === 'pointermove' && event.pointerType === 'touch') {
        window.scrollBy(0, gesture.scrollY - event.clientY);
        gesture.scrollY = event.clientY;
      }
      return;
    }

    if (!gesture.backdrop) prepareDrag();
    const at = carriedPosition(event, gesture);
    const locked = SOLID_GEARS.has(gesture.part.kind) ? snapGuides(at, gesture.snapped) : {};
    markSnapped(gesture.snapped, locked);
    gesture.snapped = locked;
    gesture.position = guidePoint(at, locked);
    queueDragFrame();
  }

  function finishGesture(event, cancelled = false) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const finished = gesture;
    gesture = null;
    markSnapped(finished.snapped);
    if (dragFrame !== null) cancelAnimationFrame(dragFrame);
    dragFrame = null;
    canvas.classList.remove('is-dragging');
    if (cancelled) return refreshEditor();
    if (!hasMoved(event, finished)) return useTool(getBoardPoint(event), finished.index);
    if (finished.index < 0) return refreshEditor();
    const previous = draft.parts[finished.index];
    const at = carriedPosition(event, finished);
    const locked = SOLID_GEARS.has(previous.kind) ? snapGuides(at, finished.snapped) : {};
    const destination = addOrMove(previous, at, finished.index, locked);
    if (!destination) return notifyEditor(spaceIssue(previous, at, finished.index, locked));
    if (previous.x === destination.x && previous.y === destination.y) return refreshEditor();
    updatePart(finished.index, destination);
  }

  function drawSelection(c, focused) {
    c.beginPath();
    c.arc(focused.x, focused.y, Math.max(8, radius(focused) + 6), 0, Math.PI * 2);
    c.strokeStyle = '#542a10';
    c.lineWidth = 3.5;
    c.stroke();
    c.strokeStyle = '#fff7cb';
    c.lineWidth = 1.4;
    c.stroke();
  }

  function renderBoard(ctx, level, placed, selected) {
    const surface = ctx.canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pixels = Math.round(width * dpr);
    const rows = Math.round(height * dpr);
    if (surface.width !== pixels || surface.height !== rows) {
      surface.width = pixels;
      surface.height = rows;
    }
    ctx.setTransform(pixels / width, 0, 0, rows / height, 0, 0);
    ctx.fillStyle = '#bd905d';
    ctx.fillRect(0, 0, width, height);
    if (art.naturalWidth) ctx.drawImage(art, 0, 0, width, height);
    ctx.fillStyle = '#36251562';
    ctx.beginPath();
    for (let x = GRID; x < width; x += GRID) {
      for (let y = GRID; y < height; y += GRID) ctx.rect(x - .7, y - .7, 1.4, 1.4);
    }
    ctx.fill();

    const {gears, anyJam} = simulate(level, placed);
    level.pegs.forEach((p, i) => {
      if (!p.fixed && !placed[i]) drawEmptyPeg(ctx, p.x, p.y, false, true);
    });
    for (const part of draft.parts) if (part.sizes) drawReach(ctx, part.x, part.y, part);
    for (const g of gears) drawGearDepth(ctx, g.x, g.y, g.size, g.phase0, g.type);
    for (const g of gears) {
      if (g.type === 'player') drawMountedGearPin(ctx, g.x, g.y, g.size);
      drawGear(ctx, g.x, g.y, g.size, g.phase0, {
        type: g.type, lit: g.lit, wrongDir: g.wrongDir, jammed: anyJam && g.jammed,
        reqDir: g.reqDir, motorDir: g.motorDir, variable: g.variable,
      });
    }
    const focused = showCursor ? cursor : selected;
    if (focused) drawSelection(ctx, focused);
  }

  function refreshEditor() {
    if (!draft || editorScene.hidden) return;
    if (gesture?.position) return queueDragFrame();
    const {level, placed, issue} = inspect(draft);
    $('testLevel').disabled = Boolean(issue);
    $('saveLevel').disabled = Boolean(issue);
    $('editorUndo').disabled = undo.length === 0;
    $('editorRedo').disabled = redo.length === 0;
    const status = $('editorStatus');
    status.textContent = tr(boardMessage || issue || 'ready');
    status.dataset.ready = String(!issue && !boardMessage);
    renderBoard(ctx, level, placed, draft.parts[selectedIndex]);
  }

  function saveLevel() {
    if (!draft || gesture?.position) return;
    const saved = normalize({...draft, flag: draft.flag || game.flag?.(), title: draft.title.trim()});
    if (!saved || inspect(saved).issue) return;
    const id = recordId(saved);
    const nextRecords = new Map(records);
    if (!nextRecords.has(id)) nextRecords.set(id, {data: saved, liked: false, created: Date.now(), plays: []});
    if (editingId !== null && editingId !== id) nextRecords.delete(editingId);
    if (!persist(nextRecords)) return notifyEditor('storageUnavailable');
    records = nextRecords;
    draft = null;
    showLibrary();
    setLibraryStatus('saved');
  }

  $('homeWorkshop').onclick = showLibrary;
  $('exitWorkshop').onclick = home;
  const leaveEditor = () => { draft = null; home(); };
  $('exitEditor').onclick = () => {
    if (JSON.stringify(draft) === editorBaseline) return leaveEditor();
    const dialog = $('discardDialog');
    dialog.returnValue = '';
    dialog.showModal();
  };
  $('discardDialog').onclose = event => { if (event.target.returnValue === 'exit') leaveEditor(); };
  $('newLevel').onclick = () => openEditor();
  $('closeShare').onclick = () => { $('sharePanel').hidden = true; };
  $('copyLevel').onclick = async () => {
    const field = $('shareValue');
    try {
      await navigator.clipboard.writeText(field.value);
      setLibraryStatus('copied');
    } catch (_) {
      field.focus();
      field.select();
    }
  };
  $('importLevelForm').onsubmit = event => {
    event.preventDefault();
    if (importLevel($('levelCode').value)) $('levelCode').value = '';
  };
  $('editorUndo').onclick = () => stepHistory(undo, redo);
  $('editorRedo').onclick = () => stepHistory(redo, undo);
  $('deleteEditorPart').onclick = eraseSelected;
  $('testLevel').onclick = () => {
    const {level, issue} = inspect(draft);
    if (issue) return;
    level.test = true;
    play(level);
  };
  $('saveLevel').onclick = saveLevel;
  titleInput.oninput = () => {
    draft.title = tidyTitle(titleInput.value);
  };
  toolInput.onclick = () => toolList.hidden ? openToolList() : closeToolList();
  toolInput.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openToolList();
    }
  });
  toolList.addEventListener('keydown', event => {
    const options = [...toolList.querySelectorAll('button')];
    const index = options.indexOf(document.activeElement);
    if (event.key === '?') return void document.activeElement.querySelector?.('.tool-help')?.click();
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
        : (index + step + options.length) % options.length;
      options[next]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeToolList(true);
    }
  });
  $('editorToolPicker').addEventListener('focusout', event => {
    if (!$('editorToolPicker').contains(event.relatedTarget)) closeToolList();
  });
  document.addEventListener('pointerdown', event => {
    if (!$('editorToolPicker').contains(event.target)) closeToolList();
  });
  atlas.addEventListener('load', renderToolList);
  for (const [input, key, max] of [
    [randomPinsInput, 'randomPins', 9],
    [randomGearsInput, 'randomGears', 5],
  ]) {
    for (let count = 0; count <= max; count++) input.add(new Option(String(count), String(count)));
    input.onchange = () => {
      const count = Number(input.value);
      if (count === (draft[key] ?? 0)) return;
      rememberEdit();
      setRandomCount(key, count);
      boardMessage = null;
      refreshEditor();
    };
  }
  sizeInput.onchange = () => {
    const part = draft.parts[selectedIndex];
    const size = sizeInput.value;
    const withAnswer = sizes => SIZES.filter(s => s === size || sizes.includes(s));
    if (part && size === '-') updatePart(selectedIndex, {kind: 'peg', x: part.x, y: part.y});
    else if (part?.kind === 'peg') updatePart(selectedIndex, {kind: 'gear', x: part.x, y: part.y, size});
    else if (part) updatePart(selectedIndex, {...part, size, ...(part.sizes ? {sizes: withAnswer(part.sizes)} : {})});
    else {
      placementSize = size;
      if (tool === 'varGear') placementVar = withAnswer(placementVar);
      updateTools();
    }
  };
  $('editorVarField').onchange = event => {
    const box = event.target;
    const part = draft.parts[selectedIndex];
    const answer = part ? part.size : placementSize;
    const current = part ? part.sizes : placementVar;
    const next = SIZES.filter(size => size === box.value ? box.checked : current.includes(size));
    const refuse = box.value === answer && !box.checked ? 'varAnswer' : next.length < 2 ? 'varMin' : null;
    if (refuse) { box.checked = true; return notifyEditor(refuse); }
    if (!part) { placementVar = next; return; }
    const changed = {...part, sizes: next};
    if (!fits(changed, draft.parts.filter((_, index) => index !== selectedIndex))) { box.checked = false; return notifyEditor('varSpace'); }
    updatePart(selectedIndex, changed);
  };
  directionInput.onchange = () => {
    const part = draft.parts[selectedIndex];
    const dir = Number(directionInput.value);
    if (part) updatePart(selectedIndex, {...part, dir});
    else placementDirection = dir;
  };
  canvas.addEventListener('pointerdown', event => {
    if (!draft || gesture || guideDrag || event.button !== 0) return;
    if (!toolList.hidden) {
      closeToolList();
      return;
    }
    const point = getBoardPoint(event);
    const index = findPart(point);
    const part = draft.parts[index];
    if (!part && (point.y < 7 || point.x < 7)) {
      startGuide(event, canvas, point.y < 7 ? 'y' : 'x');
      return;
    }
    showCursor = false;
    gesture = {
      id: event.pointerId, clientX: event.clientX, clientY: event.clientY, index,
      offsetX: part ? part.x - point.x : 0, offsetY: part ? part.y - point.y : 0,
      scrollY: event.clientY,
    };
    canvas.setPointerCapture(event.pointerId);
    if (part) selectPart(index);
  });
  canvas.addEventListener('pointermove', updateGesture);
  canvas.addEventListener('pointerup', finishGesture);
  canvas.addEventListener('lostpointercapture', event => finishGesture(event, true));
  canvas.addEventListener('keydown', event => {
    const offset = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
    if (event.key === 'Escape' && selectedIndex >= 0) {
      selectPart(-1);
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && selectedIndex >= 0) {
      event.preventDefault();
      eraseSelected();
    } else if (offset) {
      event.preventDefault();
      cursor.x = Math.max(GRID, Math.min(width - GRID, cursor.x + offset[0] * GRID));
      cursor.y = Math.max(GRID, Math.min(height - GRID, cursor.y + offset[1] * GRID));
      showCursor = true;
      refreshEditor();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      showCursor = false;
      useTool(cursor);
    }
  });
  canvas.onblur = () => { showCursor = false; refreshEditor(); };
  for (const image of [art, atlas]) image.addEventListener('load', refreshEditor);
  window.addEventListener('resize', refreshEditor);

  // Player reaction after clearing or giving up a user level. Each group keeps at most one pick;
  // tapping the picked chip clears it. ponytail: stored per level on this device only; post the
  // record's `reaction` to a server when one exists so counts can be aggregated.
  const REACTIONS = [
    ['diff', [['easy', 'reactEasy'], ['ok', 'reactOk'], ['hard', 'reactHard']]],
    ['fun', [['boring', 'reactBoring'], ['fine', 'reactFine'], ['fun', 'reactFun']]],
  ];
  function renderReactions(host, id) {
    const record = records.get(id);
    host.hidden = !record;
    host.replaceChildren();
    if (!record) return;
    record.reaction ||= {diff: null, fun: null, rec: false};
    const chip = (label, on, onclick) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'react-chip';
      button.innerHTML = label;
      button.setAttribute('aria-pressed', String(on));
      button.onclick = () => { onclick(); persist(); renderReactions(host, id); };
      return button;
    };
    for (const [group, options] of REACTIONS) {
      const row = document.createElement('div');
      row.className = 'react-row';
      row.setAttribute('role', 'group');
      for (const [value, key] of options) {
        const on = record.reaction[group] === value;
        row.append(chip(tr(key), on, () => { record.reaction[group] = on ? null : value; }));
      }
      host.append(row);
    }
    const row = document.createElement('div');
    row.className = 'react-row';
    const rec = chip(`<span aria-hidden="true">👍</span> ${tr('reactRecommend')}`, record.reaction.rec, () => { record.reaction.rec = !record.reaction.rec; });
    const heart = chip(record.liked ? '♥' : '♡', record.liked, () => {
      record.liked = !record.liked;
      if (record.remote) send('/hearts', {key: record.remote, on: record.liked});
    });
    heart.classList.add('react-heart');
    heart.setAttribute('aria-label', tr(record.liked ? 'hearted' : 'heart'));
    row.append(rec, heart);
    host.append(row);
  }

  // The 500 levels shipped with the game for the user-level tab (assets/community-levels.js), checked by the
  // workshop rules on first use and kept out of "my levels". Stored built-ins that no longer ship are dropped.
  // ponytail: no server yet; replace with a fetch when community uploads exist.
  // ponytail: placeholder community numbers for built-in levels; shared (server) levels overwrite theirs with real ones.
  const sampleStats = new Map();

  // Shared levels: Cloudflare Worker in server/ (game.levelsApi). Empty URL = offline, built-ins only.
  const device = game.device; // anonymous id from assets/telemetry.js
  const send = (path, body) => game.levelsApi
    ? fetch(game.levelsApi + path, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify({...body, device})})
      .then(res => res.json()).catch(() => null)
    : Promise.resolve(null);
  let sharedLoading = false;
  function loadShared() {
    if (sharedLoading || !game.levelsApi) return;
    sharedLoading = true;
    fetch(game.levelsApi + '/levels').then(res => res.json()).then(({levels}) => {
      for (const shared of levels || []) {
        const data = readCode(shared.code);
        if (!data || inspect(data).issue) continue;
        const id = recordId(data);
        if (!records.has(id)) records.set(id, {data, builtin: true, liked: false, created: shared.created, plays: [], reaction: {diff: null, fun: null, rec: false}, result: null});
        const record = records.get(id);
        record.remote = shared.key;
        // Server hearts already include this device's heart; heartCount adds it back from record.liked.
        sampleStats.set(id, {total: shared.plays, recent: shared.recent, hearts: Math.max(0, shared.hearts - (record.liked ? 1 : 0))});
      }
      game.refreshStage?.();
    }).catch(() => { sharedLoading = false; });
  }
  function fakeStats(id) {
    let x = parseInt(id.slice(0, 8), 16) || 1;
    const next = () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296;
    const total = Math.floor(next() ** 3 * 4800) + Math.floor(next() * 40);
    return {total, recent: Math.floor(total * next() * 0.08), hearts: Math.floor(total * next() * 0.25)};
  }

  let builtinsReady = false;
  function addBuiltins() {
    if (builtinsReady || !game.communityLevels) return;
    builtinsReady = true;
    const now = Date.now();
    const shipped = new Set();
    game.communityLevels().forEach((raw, order) => {
      const data = normalize(raw);
      if (!data || inspect(data).issue) return;
      const id = recordId(data);
      shipped.add(id);
      sampleStats.set(id, fakeStats(id));
      if (!records.has(id)) {
        records.set(id, {data, builtin: true, liked: false, created: now - order * 7 * 3600e3, plays: [], reaction: {diff: null, fun: null, rec: false}, result: null});
      }
    });
    for (const [id, record] of records) if (record.builtin && !record.remote && !shipped.has(id)) records.delete(id);
    loadShared();
  }

  return {
    renderReactions,
    sharedKey: id => records.get(id)?.remote ?? null,
    // A clear is never downgraded by a later give-up.
    markResult(id, result) {
      const record = records.get(id);
      if (!record || record.result === 'cleared') return;
      record.result = result;
      persist();
    },
    // Level select "user levels" tab. ponytail: no server yet, so every list is built from the
    // levels stored on this device and this device's own play/like counts. Swap `rows` for a
    // fetch per category when a backend exists.
    stageList(category, enter) {
      addBuiltins();
      const list = document.createElement('div');
      list.className = 'user-level-list';
      const start = id => {
        const record = records.get(id);
        enter(record.data.title || tr('untitled'), () => {
          record.plays = [...(record.plays || []), Date.now()].slice(-200);
          persist();
          if (record.remote) send('/plays', {key: record.remote});
          fromStage = true;
          play(makeLevel(record.data, id));
        });
      };
      if (category === 'code') {
        const form = document.createElement('form');
        form.className = 'creator-panel';
        const input = document.createElement('textarea');
        input.rows = 3; input.maxLength = 6000; input.spellcheck = false; input.dir = 'ltr';
        input.setAttribute('aria-label', tr('shareCode'));
        const status = document.createElement('p');
        status.className = 'creator-status';
        status.setAttribute('role', 'status');
        const go = button('start', null, true);
        go.type = 'submit';
        form.append(input, go, status);
        form.onsubmit = event => {
          event.preventDefault();
          const data = readCode(input.value.trim());
          if (!data || inspect(data).issue) { status.textContent = tr('badCode'); return; }
          status.textContent = '';
          const id = recordId(data);
          if (!records.has(id)) records.set(id, {data, liked: false, created: Date.now(), plays: []});
          persist();
          start(id);
        };
        list.append(form);
        return list;
      }
      const DAY = 864e5, now = Date.now();
      const recent = (r, id) => (r.plays || []).filter(t => now - t < DAY).length + (sampleStats.get(id)?.recent ?? 0);
      const total = (r, id) => (r.plays || []).length + (sampleStats.get(id)?.total ?? 0);
      const heartCount = (r, id) => (r.liked ? 1 : 0) + (sampleStats.get(id)?.hearts ?? 0);
      const rtf = new Intl.RelativeTimeFormat(document.documentElement.lang, {numeric: 'auto'});
      const ago = ms => ms < 6e4 ? rtf.format(0, 'second') : ms < 36e5 ? rtf.format(-Math.floor(ms / 6e4), 'minute') : rtf.format(-Math.floor(ms / 36e5), 'hour');
      const rows = [...records];
      const picked = {
        new: () => rows.filter(([, r]) => now - (r.created || 0) < DAY).sort((a, b) => b[1].created - a[1].created),
        hot: () => rows.filter(([id, r]) => recent(r, id)).sort((a, b) => recent(b[1], b[0]) - recent(a[1], a[0])),
        popular: () => rows.filter(([id, r]) => total(r, id)).sort((a, b) => total(b[1], b[0]) - total(a[1], a[0])),
        hearts: () => rows.filter(([id, r]) => heartCount(r, id)).sort((a, b) => heartCount(b[1], b[0]) - heartCount(a[1], a[0])),
        played: () => rows.filter(([, r]) => r.plays?.length).sort((a, b) => b[1].plays.at(-1) - a[1].plays.at(-1)),
        random: () => rows.sort(() => Math.random() - 0.5),
      }[category]().slice(0, 100);
      for (const [id, record] of picked) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'lv-card user-lv-card';
        const title = document.createElement('span');
        title.dir = 'auto';
        title.textContent = record.data.title || tr('untitled');
        if (record.data.flag) title.prepend(flagEmoji(record.data.flag) + ' ');
        // ponytail: counts are this device only (no server); swap for server totals when one exists.
        const heart = document.createElement('span');
        const hearts = heartCount(record, id);
        heart.textContent = {
          new: () => ago(now - (record.created || now)),
          hot: () => '👤 ' + recent(record, id),
          popular: () => '👤 ' + total(record, id),
        }[category]?.() ?? (record.liked ? '♥ ' : '♡ ') + hearts;
        card.append(title);
        if (record.result) {
          const badge = document.createElement('span');
          badge.className = `result-badge ${record.result}`;
          badge.textContent = tr(record.result);
          card.append(badge);
        }
        card.append(heart);
        card.onclick = () => start(id);
        list.append(card);
      }
      if (!picked.length) list.append(emptyArt(() => { showLibrary(); $('newLevel').click(); }));
      return list;
    },
    exitPlay(isTest) {
      if (isTest) { showScene(editorScene); refreshEditor(); }
      else if (fromStage) { fromStage = false; stage(); }
      else showLibrary();
    },
    languageChanged() {
      updateTools(true);
      if (!libraryScene.hidden) {
        renderLibrary();
        setLibraryStatus(libraryMessage);
      }
    },
    openSharedLink() {
      if (location.hash.startsWith('#level=')) importLevel(location.hash.slice(7), true);
    },
  };
}
