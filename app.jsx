const { useState, useEffect, useRef } = React;

const API_BASE = 'http://localhost:3001';

const TILES = [
  { id: 'tts', name: 'Text-to-Speech', url: 'https://start.elevenlabs.io/', image: 'images/tts.png' },
  { id: 'font', name: 'Font Picker', url: 'https://www.dafont.com/top.php', image: 'images/font.png' },
  { id: 'y2mate', name: 'Youtube Video Downloader', url: 'https://v4.www-y2mate.com/', image: 'images/y2mate.png' },
  { id: 'luts', name: 'LUTs', url: 'https://freshluts.com/luts', image: 'images/luts.png' },
  { id: 'howto', name: "How-To's", url: 'https://docs.google.com/document/d/12-C1Reu0s2bdL1LuW2Q5QjQM2PvrRY6flwyZX9jFI20/edit?tab=t.0', image: 'images/how to.png' },
  { id: 'SFX', name: "SFX", url: 'https://pixabay.com/', image: 'images/how to.png' }
];

// Storyboard constants
const NODE_W = 180;
const NODE_H = 100;
const CANVAS_W = 3000;
const CANVAS_H = 1600;

let _nextId = 1;
function uid() { return _nextId++; }

// ---- Mascot: Clippy the clapperboard ----

function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 176 156" width="138" height="122" aria-hidden="true">
      <defs>
        <clipPath id="mascot-clap">
          <rect x="36" y="42" width="104" height="21" rx="7" />
        </clipPath>
      </defs>

      {/* sparkles */}
      <path d="M18 38 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4 Z" fill="#e9a820" />
      <path d="M160 96 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ee6352" />
      <circle cx="152" cy="70" r="3" fill="#e0619e" />
      <circle cx="26" cy="72" r="2.5" fill="#0e7c6b" />

      {/* waving arm (behind body) */}
      <g className="mascot-arm">
        <path d="M136 82 Q 156 66 154 46" stroke="#2e2440" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="154" cy="44" r="7" fill="#ee6352" stroke="#2e2440" strokeWidth="3" />
      </g>

      {/* resting arm */}
      <path d="M40 98 Q 24 106 22 118" stroke="#2e2440" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="22" cy="120" r="6.5" fill="#ee6352" stroke="#2e2440" strokeWidth="3" />

      {/* legs + feet */}
      <path d="M72 130 L 70 143" stroke="#2e2440" strokeWidth="5" strokeLinecap="round" />
      <path d="M104 130 L 106 143" stroke="#2e2440" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="68" cy="146" rx="9" ry="5" fill="#6d4fad" stroke="#2e2440" strokeWidth="3" />
      <ellipse cx="108" cy="146" rx="9" ry="5" fill="#6d4fad" stroke="#2e2440" strokeWidth="3" />

      {/* clapper top bar, mid-clap */}
      <g transform="rotate(-14 38 63)">
        <rect x="36" y="42" width="104" height="21" rx="7" fill="#6d4fad" stroke="#2e2440" strokeWidth="3" />
        <g clipPath="url(#mascot-clap)">
          <path d="M56 42 h17 l-9 21 h-17 Z" fill="#fffdf8" />
          <path d="M88 42 h17 l-9 21 h-17 Z" fill="#fffdf8" />
          <path d="M120 42 h17 l-9 21 h-17 Z" fill="#fffdf8" />
        </g>
        <rect x="36" y="42" width="104" height="21" rx="7" fill="none" stroke="#2e2440" strokeWidth="3" />
      </g>

      {/* body */}
      <rect x="36" y="63" width="104" height="66" rx="13" fill="#0e7c6b" stroke="#2e2440" strokeWidth="3" />

      {/* face */}
      <circle cx="70" cy="90" r="6.5" fill="#fffdf8" />
      <circle cx="71.5" cy="90.5" r="3" fill="#2e2440" />
      <circle cx="104" cy="90" r="6.5" fill="#fffdf8" />
      <circle cx="105.5" cy="90.5" r="3" fill="#2e2440" />
      <path d="M76 104 Q 87 114 98 104" stroke="#fffdf8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="55" cy="101" r="5" fill="#e0619e" opacity="0.55" />
      <circle cx="119" cy="101" r="5" fill="#e0619e" opacity="0.55" />
    </svg>
  );
}

// ---- Tile & TileGrid ----

function Tile({ name, url, image }) {
  return (
    <div className="icon">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <img src={image} alt={name} width="300" height="300" />
      </a>
      <p>{name}</p>
    </div>
  );
}

function TileGrid({ tiles }) {
  return (
    <div className="icon-row">
      {tiles.map((tile) => (
        <Tile key={tile.id} name={tile.name} url={tile.url} image={tile.image} />
      ))}
    </div>
  );
}

// ---- Tab Nav ----

function TabNav({ activeTab, setActiveTab }) {
  return (
    <nav className="tab-nav">
      <span className="tab-nav-logo">Editing Launchpad</span>
      <button
        className={`tab-btn${activeTab === 'launchpad' ? ' active' : ''}`}
        onClick={() => setActiveTab('launchpad')}
      >
        Launchpad
      </button>
      <button
        className={`tab-btn${activeTab === 'storyboard' ? ' active' : ''}`}
        onClick={() => setActiveTab('storyboard')}
      >
        Storyboard
      </button>
    </nav>
  );
}

// ---- Storyboard helpers ----

function bezierParts(fromNode, toNode) {
  const sx = fromNode.x + NODE_W, sy = fromNode.y + NODE_H / 2;
  const tx = toNode.x,            ty = toNode.y + NODE_H / 2;
  const cx1 = sx + 70, cy1 = sy;
  const cx2 = tx - 70, cy2 = ty;
  const d = `M${sx},${sy} C${cx1},${cy1} ${cx2},${cy2} ${tx},${ty}`;
  // De Casteljau midpoint at t=0.5
  const t = 0.5;
  const mt = 1 - t;
  const midX = mt*mt*mt*sx + 3*mt*mt*t*cx1 + 3*mt*t*t*cx2 + t*t*t*tx;
  const midY = mt*mt*mt*sy + 3*mt*mt*t*cy1 + 3*mt*t*t*cy2 + t*t*t*ty;
  return { d, sx, sy, cx1, cy1, cx2, cy2, tx, ty, midX, midY };
}

// ---- PNG export/import (flow data embedded in a tEXt chunk) ----

const STORYBOARD_META_KEY = 'storyboard-flow-v1';

const _crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = _crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function insertPngTextChunk(pngBytes, keyword, text) {
  const dvIn = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  let insertAt = pngBytes.length - 12;
  let pos = 8;
  while (pos < pngBytes.length - 12) {
    const len = dvIn.getUint32(pos, false);
    const type = String.fromCharCode(pngBytes[pos+4], pngBytes[pos+5], pngBytes[pos+6], pngBytes[pos+7]);
    if (type === 'IDAT') { insertAt = pos; break; }
    pos += 12 + len;
  }
  const enc = new TextEncoder();
  const kw = enc.encode(keyword);
  const tx = enc.encode(text);
  const data = new Uint8Array(kw.length + 1 + tx.length);
  data.set(kw, 0);
  data[kw.length] = 0;
  data.set(tx, kw.length + 1);
  const typeBytes = new Uint8Array([0x74, 0x45, 0x58, 0x74]);
  const crcInput = new Uint8Array(4 + data.length);
  crcInput.set(typeBytes, 0);
  crcInput.set(data, 4);
  const crcVal = crc32(crcInput);
  const chunk = new Uint8Array(4 + 4 + data.length + 4);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, data.length, false);
  chunk.set(typeBytes, 4);
  chunk.set(data, 8);
  dv.setUint32(8 + data.length, crcVal, false);
  const out = new Uint8Array(pngBytes.length + chunk.length);
  out.set(pngBytes.subarray(0, insertAt), 0);
  out.set(chunk, insertAt);
  out.set(pngBytes.subarray(insertAt), insertAt + chunk.length);
  return out;
}

function extractPngTextChunk(pngBytes, keyword) {
  if (pngBytes.length < 16) return null;
  const dvIn = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  const dec = new TextDecoder('utf-8');
  let pos = 8;
  while (pos < pngBytes.length - 12) {
    const len = dvIn.getUint32(pos, false);
    const type = String.fromCharCode(pngBytes[pos+4], pngBytes[pos+5], pngBytes[pos+6], pngBytes[pos+7]);
    if (type === 'tEXt') {
      const data = pngBytes.subarray(pos + 8, pos + 8 + len);
      let nul = 0;
      while (nul < data.length && data[nul] !== 0) nul++;
      const key = dec.decode(data.subarray(0, nul));
      const text = dec.decode(data.subarray(nul + 1));
      if (key === keyword) return text;
    }
    if (type === 'IEND') break;
    pos += 12 + len;
  }
  return null;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth, maxLines) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const truncated = lines.slice(0, maxLines);
    let last = truncated[maxLines - 1];
    while (last.length && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
    truncated[maxLines - 1] = last + '…';
    return truncated;
  }
  return lines;
}

async function exportStoryboardPng({ nodes, edges }) {
  if (!nodes.length) {
    alert('Add at least one clip before exporting.');
    return;
  }
  const pad = 70;
  const minX = Math.min(...nodes.map(n => n.x)) - pad;
  const minY = Math.min(...nodes.map(n => n.y)) - pad;
  const maxX = Math.max(...nodes.map(n => n.x + NODE_W)) + pad;
  const maxY = Math.max(...nodes.map(n => n.y + NODE_H)) + pad;
  const w = Math.ceil(maxX - minX);
  const h = Math.ceil(maxY - minY);
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Paper background
  ctx.fillStyle = '#f6f2ea';
  ctx.fillRect(0, 0, w, h);

  // Teal dot grid
  ctx.fillStyle = 'rgba(14, 124, 107, 0.2)';
  const dot = 28;
  const startX = Math.ceil(minX / dot) * dot - minX;
  const startY = Math.ceil(minY / dot) * dot - minY;
  for (let gx = startX; gx < w; gx += dot) {
    for (let gy = startY; gy < h; gy += dot) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

  // Edges
  for (const edge of edges) {
    const from = nodeMap[edge.fromId];
    const to = nodeMap[edge.toId];
    if (!from || !to) continue;
    const { sx, sy, cx1, cy1, cx2, cy2, tx, ty, midX, midY } = bezierParts(from, to);
    ctx.strokeStyle = 'rgba(109, 79, 173, 0.8)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - minX, sy - minY);
    ctx.bezierCurveTo(cx1 - minX, cy1 - minY, cx2 - minX, cy2 - minY, tx - minX, ty - minY);
    ctx.stroke();
    // arrowhead
    const ang = Math.atan2(ty - cy2, tx - cx2);
    const ah = 10;
    ctx.save();
    ctx.translate(tx - minX, ty - minY);
    ctx.rotate(ang);
    ctx.fillStyle = '#6d4fad';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-ah, -ah * 0.55);
    ctx.lineTo(-ah, ah * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // edge pill label
    const labelText = edge.label || 'cut';
    ctx.font = '700 11px Karla, system-ui, sans-serif';
    const tw = ctx.measureText(labelText).width;
    const lw = tw + 18;
    const lh = 20;
    const lx = midX - minX - lw / 2;
    const ly = midY - minY - lh / 2;
    ctx.fillStyle = '#fffdf8';
    roundRectPath(ctx, lx, ly, lw, lh, 10);
    ctx.fill();
    ctx.strokeStyle = '#ee6352';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, lx, ly, lw, lh, 10);
    ctx.stroke();
    ctx.fillStyle = '#d94b3a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, lx + lw / 2, ly + lh / 2 + 0.5);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // Nodes
  for (const n of nodes) {
    const x = n.x - minX;
    const y = n.y - minY;
    // offset "paper cutout" shadow
    ctx.fillStyle = 'rgba(14, 124, 107, 0.22)';
    roundRectPath(ctx, x + 3, y + 4, NODE_W, NODE_H, 10);
    ctx.fill();
    ctx.fillStyle = '#fffdf8';
    roundRectPath(ctx, x, y, NODE_W, NODE_H, 10);
    ctx.fill();
    ctx.strokeStyle = '#2e2440';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, x, y, NODE_W, NODE_H, 10);
    ctx.stroke();
    // text
    ctx.fillStyle = '#2e2440';
    ctx.font = '500 13px Karla, system-ui, sans-serif';
    const lines = wrapTextLines(ctx, n.label || 'Untitled clip', NODE_W - 28, 4);
    lines.forEach((ln, i) => ctx.fillText(ln, x + 14, y + 22 + i * 17));
    // ports
    for (const px of [x, x + NODE_W]) {
      ctx.fillStyle = '#f6f2ea';
      ctx.beginPath();
      ctx.arc(px, y + NODE_H / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0e7c6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, y + NODE_H / 2, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // signature
  ctx.fillStyle = 'rgba(46, 36, 64, 0.4)';
  ctx.font = 'italic 500 11px Fraunces, Georgia, serif';
  ctx.fillText('Editing Launchpad · Storyboard', 16, h - 16);

  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  const arrayBuf = await blob.arrayBuffer();
  let bytes = new Uint8Array(arrayBuf);
  const flowJson = encodeURIComponent(JSON.stringify({ v: 1, nodes, edges }));
  bytes = insertPngTextChunk(bytes, STORYBOARD_META_KEY, flowJson);
  const outBlob = new Blob([bytes], { type: 'image/png' });
  const url = URL.createObjectURL(outBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `storyboard-${Date.now()}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importStoryboardPng(file, setNodes, setEdges) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== sig[i]) {
      alert('That file is not a PNG.');
      return;
    }
  }
  const text = extractPngTextChunk(bytes, STORYBOARD_META_KEY);
  if (!text) {
    alert('This PNG does not contain storyboard data. Only PNGs exported from the Storyboard can be re-imported.');
    return;
  }
  try {
    const data = JSON.parse(decodeURIComponent(text));
    if (!Array.isArray(data.nodes) || !Array.isArray(data.edges)) throw new Error('Invalid storyboard data');
    const idMap = {};
    const newNodes = data.nodes.map(n => {
      const id = uid();
      idMap[n.id] = id;
      return { id, x: Number(n.x) || 0, y: Number(n.y) || 0, label: String(n.label || '') };
    });
    const newEdges = data.edges
      .map(e => ({
        id: uid(),
        fromId: idMap[e.fromId],
        toId: idMap[e.toId],
        label: String(e.label || 'cut'),
      }))
      .filter(e => e.fromId != null && e.toId != null);
    setNodes(newNodes);
    setEdges(newEdges);
  } catch (err) {
    alert('Failed to read storyboard data: ' + err.message);
  }
}

// ---- StoryboardView ----

function StoryboardView() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [dragging, setDragging] = useState(null);   // { nodeId, offsetX, offsetY }
  const [connecting, setConnecting] = useState(null); // { fromNodeId, mouseX, mouseY }
  const [editingEdgeId, setEditingEdgeId] = useState(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const getCanvasPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left + canvasRef.current.scrollLeft,
      y: e.clientY - rect.top  + canvasRef.current.scrollTop,
    };
  };

  const addNode = () => {
    const id = uid();
    const lastNode = nodes[nodes.length - 1];
    const x = lastNode ? lastNode.x + NODE_W + 80 : 80;
    const y = lastNode ? lastNode.y : 200;
    setNodes(prev => [...prev, { id, x, y, label: '' }]);
    if (lastNode) {
      setEdges(prev => [...prev, { id: uid(), fromId: lastNode.id, toId: id, label: 'cut' }]);
    }
    setTimeout(() => {
      const el = document.getElementById(`sb-ta-${id}`);
      if (el) el.focus();
    }, 30);
  };

  const deleteNode = (nodeId) => {
    setNodes(prev => prev.filter(n => n.id !== nodeId));
    setEdges(prev => prev.filter(e => e.fromId !== nodeId && e.toId !== nodeId));
  };

  const updateNodeLabel = (nodeId, label) =>
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, label } : n));

  const updateEdgeLabel = (edgeId, label) =>
    setEdges(prev => prev.map(e => e.id === edgeId ? { ...e, label } : e));

  const deleteEdge = (edgeId) =>
    setEdges(prev => prev.filter(e => e.id !== edgeId));

  const handleCanvasMouseMove = (e) => {
    if (!dragging && !connecting) return;
    const pos = getCanvasPos(e);
    if (dragging) {
      setNodes(prev => prev.map(n =>
        n.id === dragging.nodeId
          ? { ...n, x: pos.x - dragging.offsetX, y: pos.y - dragging.offsetY }
          : n
      ));
    }
    if (connecting) {
      setConnecting(prev => ({ ...prev, mouseX: pos.x, mouseY: pos.y }));
    }
  };

  const handleCanvasMouseUp = () => {
    setDragging(null);
    setConnecting(null);
  };

  const startDrag = (e, nodeId) => {
    e.preventDefault();
    const pos = getCanvasPos(e);
    const node = nodes.find(n => n.id === nodeId);
    setDragging({ nodeId, offsetX: pos.x - node.x, offsetY: pos.y - node.y });
  };

  const startConnect = (e, nodeId) => {
    e.stopPropagation();
    e.preventDefault();
    const pos = getCanvasPos(e);
    setConnecting({ fromNodeId: nodeId, mouseX: pos.x, mouseY: pos.y });
  };

  const finishConnect = (e, toNodeId) => {
    e.stopPropagation();
    if (!connecting || connecting.fromNodeId === toNodeId) {
      setConnecting(null);
      return;
    }
    setEdges(prev => {
      const filtered = prev.filter(e => e.fromId !== connecting.fromNodeId);
      return [...filtered, { id: uid(), fromId: connecting.fromNodeId, toId: toNodeId, label: 'cut' }];
    });
    setConnecting(null);
  };

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

  // Temp connecting line while dragging from port
  let tempPath = null;
  if (connecting) {
    const fn = nodeMap[connecting.fromNodeId];
    if (fn) {
      const sx = fn.x + NODE_W, sy = fn.y + NODE_H / 2;
      const mx = connecting.mouseX, my = connecting.mouseY;
      tempPath = `M${sx},${sy} C${sx + 60},${sy} ${mx - 60},${my} ${mx},${my}`;
    }
  }

  return (
    <div className="sb-view">
      <div className="sb-sidebar">
        <p className="sb-sidebar-title">Storyboard</p>
        <button className="sb-add-btn" onClick={addNode}>+ Add Clip</button>
        {nodes.length > 0 && (
          <span className="sb-clip-count">{nodes.length} clip{nodes.length !== 1 ? 's' : ''}</span>
        )}

        <div className="sb-divider" />
        <p className="sb-section-label">Save / Reopen</p>
        <div className="sb-io-group">
          <button
            className="sb-io-btn"
            onClick={() => exportStoryboardPng({ nodes, edges })}
            disabled={nodes.length === 0}
            title="Download a PNG of the storyboard (flow data is embedded)"
          >
            <span className="sb-io-icon">↓</span> Export PNG
          </button>
          <button
            className="sb-io-btn"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            title="Upload a previously exported PNG to keep editing"
          >
            <span className="sb-io-icon">↑</span> Import PNG
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files && e.target.files[0];
              if (file) importStoryboardPng(file, setNodes, setEdges);
              e.target.value = '';
            }}
          />
        </div>

        <p className="sb-hint">
          Drag nodes anywhere to rearrange<br />
          Drag ● to connect two nodes<br />
          Click an arrow to delete it<br /><br />
          <em>Exported PNGs carry the flow inside&nbsp;them — reupload to keep editing.</em>
        </p>
      </div>

      <div
        className="sb-canvas"
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
      >
        {/* SVG arrow layer */}
        <svg
          width={CANVAS_W}
          height={CANVAS_H}
          style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', overflow: 'visible' }}
        >
          <defs>
            <marker id="sb-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#6d4fad" />
            </marker>
          </defs>

          {edges.map(edge => {
            const from = nodeMap[edge.fromId];
            const to   = nodeMap[edge.toId];
            if (!from || !to) return null;
            const { d } = bezierParts(from, to);
            return (
              <g key={edge.id}>
                <path d={d} stroke="rgba(109, 79, 173, 0.75)" strokeWidth="2" fill="none" markerEnd="url(#sb-arrow)" />
                {/* Wide invisible hit area for click-to-delete */}
                <path
                  d={d}
                  stroke="transparent"
                  strokeWidth="18"
                  fill="none"
                  style={{ pointerEvents: 'all', cursor: 'pointer' }}
                  onClick={() => deleteEdge(edge.id)}
                />
              </g>
            );
          })}

          {tempPath && (
            <path
              d={tempPath}
              stroke="rgba(109, 79, 173, 0.6)"
              strokeWidth="2"
              strokeDasharray="6 4"
              fill="none"
            />
          )}
        </svg>

        {/* Edge transition labels (rendered as HTML over the SVG) */}
        {edges.map(edge => {
          const from = nodeMap[edge.fromId];
          const to   = nodeMap[edge.toId];
          if (!from || !to) return null;
          const { midX, midY } = bezierParts(from, to);
          return (
            <div
              key={edge.id}
              className="sb-edge-label"
              style={{ left: midX, top: midY }}
              onClick={() => setEditingEdgeId(edge.id)}
            >
              {editingEdgeId === edge.id ? (
                <input
                  className="sb-edge-input"
                  autoFocus
                  value={edge.label}
                  onChange={e => updateEdgeLabel(edge.id, e.target.value)}
                  onBlur={() => setEditingEdgeId(null)}
                  onKeyDown={e => { if (e.key === 'Enter') setEditingEdgeId(null); e.stopPropagation(); }}
                  onClick={e => e.stopPropagation()}
                />
              ) : (
                <span>{edge.label || 'cut'}</span>
              )}
            </div>
          );
        })}

        {/* Nodes */}
        {nodes.map(node => (
          <div
            key={node.id}
            className="sb-node"
            style={{ left: node.x, top: node.y }}
            onMouseDown={e => startDrag(e, node.id)}
          >
            <div
              className="sb-port sb-port-in"
              onMouseUp={e => finishConnect(e, node.id)}
            />

            <textarea
              id={`sb-ta-${node.id}`}
              className="sb-node-textarea"
              placeholder="Clip description…"
              value={node.label}
              onChange={e => updateNodeLabel(node.id, e.target.value)}
              onMouseDown={e => e.stopPropagation()}
            />

            <button
              className="sb-node-delete"
              onMouseDown={e => e.stopPropagation()}
              onClick={() => deleteNode(node.id)}
              title="Delete node"
            >×</button>

            <div
              className="sb-port sb-port-out"
              onMouseDown={e => startConnect(e, node.id)}
              title="Drag to connect"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Notepad ----

function Notepad({ isOpen, onClose, notes, onRefresh, apiBase }) {
  const [editingNote, setEditingNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const resetForm = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setError(null);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    try {
      if (editingNote && editingNote.id) {
        const res = await fetch(`${apiBase}/api/notes/${editingNote.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content })
        });
        if (!res.ok) throw new Error('Failed to update note');
      } else {
        const res = await fetch(`${apiBase}/api/notes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content })
        });
        if (!res.ok) throw new Error('Failed to create note');
      }
      resetForm();
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase}/api/notes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete note');
      if (editingNote && editingNote.id === id) resetForm();
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (note) => {
    setEditingNote({ id: note.id, title: note.title, content: note.content });
    setTitle(note.title || '');
    setContent(note.content || '');
  };

  return (
    <div id="notepad" className={isOpen ? 'active' : ''}>
      <div className="notepad-header">
        <h3 style={{ margin: 0, fontSize: 18 }}>Notes</h3>
        <button type="button" className="notepad-add" onClick={() => { resetForm(); setEditingNote({}); }}>
          Add note
        </button>
      </div>

      {editingNote !== null ? (
        <div className="notepad-form">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="notepad-title-input"
          />
          <textarea
            placeholder="Content..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="notepad-content-input"
          />
          {error && <p className="notepad-error">{error}</p>}
          <div className="notepad-form-actions">
            <button type="button" onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button type="button" onClick={resetForm}>Cancel</button>
          </div>
        </div>
      ) : null}

      <ul className="notepad-list">
        {notes.map((note) => (
          <li key={note.id} className="notepad-item">
            <div className="notepad-item-body">
              <strong>{note.title || '(No title)'}</strong>
              <span className="notepad-item-preview">{note.content ? note.content.slice(0, 60) + (note.content.length > 60 ? '…' : '') : ''}</span>
            </div>
            <div className="notepad-item-actions">
              <button type="button" onClick={() => startEdit(note)}>Edit</button>
              <button type="button" onClick={() => handleDelete(note.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {notes.length === 0 && editingNote === null && (
        <p className="notepad-empty">No notes yet. Click &quot;Add note&quot; to create one.</p>
      )}

      <button type="button" className="notepad-close" onClick={onClose}>Close</button>
    </div>
  );
}

// ---- App ----

function App() {
  const [activeTab, setActiveTab] = useState('launchpad');
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState(null);

  const fetchNotes = async () => {
    try {
      setNotesError(null);
      const res = await fetch(`${API_BASE}/api/notes`);
      if (!res.ok) throw new Error('Failed to load notes');
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      setNotesError(err.message);
      setNotes([]);
    } finally {
      setNotesLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  return (
    <>
      <TabNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'launchpad' ? (
        <>
          <header className="launchpad-header">
            <Mascot />
            <h1>Editing <em>Launchpad</em></h1>
            <p>Every tool for the cut, one click away</p>
          </header>
          <TileGrid tiles={TILES} />
          <button id="openNotepadBtn" type="button" onClick={() => setIsOpen(true)}>Open Notepad</button>
          <Notepad
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            notes={notes}
            onRefresh={fetchNotes}
            apiBase={API_BASE}
          />
          {notesError && isOpen && (
            <p className="notepad-api-error">Could not load notes. Is the server running at {API_BASE}?</p>
          )}
        </>
      ) : (
        <StoryboardView />
      )}
    </>
  );
}

// ---- Mount ----
const root = document.getElementById('root');
ReactDOM.createRoot(root).render(<App />);
