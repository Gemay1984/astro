// =====================
// PROFESSIONAL ASTRAL CHART DATA
// =====================

// Planet data: ecliptic longitude in degrees (0=Aries), house, retro, element color
const PLANETS = [
  { id:'SOL',     name:'Sol',      sym:'☉', lon:25,  house:9,  retro:false, col:'#f59e0b' },
  { id:'LUN',     name:'Luna',     sym:'☽', lon:42,  house:10, retro:false, col:'#94a3b8' },
  { id:'MER',     name:'Mercurio', sym:'☿', lon:18,  house:9,  retro:false, col:'#a78bfa' },
  { id:'VEN',     name:'Venus',    sym:'♀', lon:350, house:8,  retro:false, col:'#f472b6' },
  { id:'MAR',     name:'Marte',    sym:'♂', lon:82,  house:11, retro:false, col:'#ef4444' },
  { id:'JUP',     name:'Júpiter',  sym:'♃', lon:22,  house:9,  retro:false, col:'#f59e0b' },
  { id:'SAT',     name:'Saturno',  sym:'♄', lon:344, house:8,  retro:true,  col:'#64748b' },
  { id:'URA',     name:'Urano',    sym:'♅', lon:47,  house:10, retro:false, col:'#38bdf8' },
  { id:'NEP',     name:'Neptuno',  sym:'♆', lon:337, house:8,  retro:false, col:'#818cf8' },
  { id:'PLU',     name:'Plutón',   sym:'♇', lon:270, house:6,  retro:true,  col:'#a1a1aa' },
  { id:'ASC',     name:'Asc',      sym:'As', lon:148, house:1, retro:false, col:'#D4AF37' },
  { id:'MC',      name:'MC',       sym:'Mc', lon:58,  house:10, retro:false, col:'#D4AF37' },
];

// Aspects to draw: [p1idx, p2idx, type]  — 0=conjunción,60=sextil,90=cuadratura,120=trino,180=oposición
const ASPECT_DEFS = [
  { name:'Conjunción',   sym:'☌', angle:0,   orb:8,  type:'neutral', col:'#D4AF37' },
  { name:'Sextil',       sym:'✶', angle:60,  orb:5,  type:'soft',    col:'#3b82f6' },
  { name:'Cuadratura',   sym:'□', angle:90,  orb:7,  type:'hard',    col:'#ef4444' },
  { name:'Trino',        sym:'△', angle:120, orb:7,  type:'soft',    col:'#3b82f6' },
  { name:'Oposición',    sym:'☍', angle:180, orb:8,  type:'hard',    col:'#ef4444' },
  { name:'Semisextil',   sym:'⊻', angle:30,  orb:2,  type:'neutral', col:'#a78bfa' },
  { name:'Semicuadratura',sym:'∠',angle:45, orb:2,  type:'hard',    col:'#f97316' },
  { name:'Sesquicuadratura',sym:'⊼',angle:135,orb:2,type:'hard',   col:'#f97316' },
  { name:'Quincuncio',   sym:'⚻', angle:150, orb:3,  type:'neutral', col:'#6b7280' },
];

// Zodiac signs with element colors
const SIGNS = [
  { sym:'♈', name:'Aries',       col:'#ef4444', elem:'fire' },
  { sym:'♉', name:'Tauro',       col:'#84cc16', elem:'earth' },
  { sym:'♊', name:'Géminis',     col:'#f59e0b', elem:'air' },
  { sym:'♋', name:'Cáncer',      col:'#38bdf8', elem:'water' },
  { sym:'♌', name:'Leo',         col:'#ef4444', elem:'fire' },
  { sym:'♍', name:'Virgo',       col:'#84cc16', elem:'earth' },
  { sym:'♎', name:'Libra',       col:'#f59e0b', elem:'air' },
  { sym:'♏', name:'Escorpio',    col:'#38bdf8', elem:'water' },
  { sym:'♐', name:'Sagitario',   col:'#ef4444', elem:'fire' },
  { sym:'♑', name:'Capricornio', col:'#84cc16', elem:'earth' },
  { sym:'♒', name:'Acuario',     col:'#f59e0b', elem:'air' },
  { sym:'♓', name:'Piscis',      col:'#38bdf8', elem:'water' },
];

const ELEMENT_FILL = { fire:'rgba(239,68,68,0.06)', earth:'rgba(132,204,22,0.06)', air:'rgba(245,158,11,0.06)', water:'rgba(56,189,248,0.06)' };

const INSIGHTS = [
  "Tu Sol en Aries en Casa 9 revela un alma que encuentra su propósito en la expansión constante. La filosofía y la búsqueda de verdad son tu combustible esencial.",
  "Con Luna en Tauro, tu seguridad emocional se construye desde la estabilidad material. Necesitas ambientes sólidos y predecibles para florecer.",
  "Saturno retrógrado en Piscis te invita a disolver estructuras kármicas relacionadas con la fe y la espiritualidad. Es un ciclo de purificación profunda.",
  "Marte en Géminis activa tu energía a través de la comunicación y las ideas. Tu mayor fuerza radica en la agilidad mental y la adaptación.",
];

// =====================
// SVG HELPER
// =====================
function svgEl(tag, attrs, text) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  if (attrs) Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k, v));
  if (text !== undefined) el.textContent = text;
  return el;
}

function toRad(deg) { return (deg - 90) * Math.PI / 180; }

// =====================
// COMPUTE ASPECTS
// =====================
function computeAspects(planets) {
  const aspects = [];
  for (let i = 0; i < planets.length - 1; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      let diff = Math.abs(planets[i].lon - planets[j].lon) % 360;
      if (diff > 180) diff = 360 - diff;
      for (const def of ASPECT_DEFS) {
        if (Math.abs(diff - def.angle) <= def.orb) {
          aspects.push({ p1: i, p2: j, def, diff: diff.toFixed(1) });
          break;
        }
      }
    }
  }
  return aspects;
}

// =====================
// DRAW PROFESSIONAL CHART
// =====================
function drawChart() {
  const wrap = document.getElementById('chart-wrapper');
  wrap.classList.remove('chart-placeholder');
  wrap.innerHTML = '';

  const SIZE = 500;
  const CX = SIZE / 2, CY = SIZE / 2;
  // Ring radii
  const R_OUTER  = SIZE * 0.475; // outer zodiac edge
  const R_ZODIAC = SIZE * 0.39;  // inner zodiac / outer planet band
  const R_HOUSE  = SIZE * 0.30;  // house ring outer
  const R_INNER  = SIZE * 0.23;  // house ring inner / aspect circle

  const ASC_LON = PLANETS[10].lon; // Ascendant offset

  const svg = svgEl('svg', { viewBox:`0 0 ${SIZE} ${SIZE}`, xmlns:"http://www.w3.org/2000/svg" });
  svg.style.cssText = 'width:100%;max-width:520px;display:block;margin:0 auto;opacity:0;transform:scale(0.9) rotate(-8deg);transition:all 1.4s cubic-bezier(.16,1,.3,1)';

  // ---- DEFS ----
  const defs = svgEl('defs');
  // Glow filter
  const filt = svgEl('filter', { id:'glow', x:'-50%', y:'-50%', width:'200%', height:'200%' });
  const blur = svgEl('feGaussianBlur', { stdDeviation:'3', result:'coloredBlur' });
  const merge = svgEl('feMerge');
  merge.appendChild(svgEl('feMergeNode', { in:'coloredBlur' }));
  merge.appendChild(svgEl('feMergeNode', { in:'SourceGraphic' }));
  filt.appendChild(blur); filt.appendChild(merge);
  defs.appendChild(filt);
  // Radial gradient for center
  const rg = svgEl('radialGradient', { id:'centerGrad', cx:'50%', cy:'50%', r:'50%' });
  const s1 = svgEl('stop', { offset:'0%', 'stop-color':'rgba(212,175,55,0.12)' });
  const s2 = svgEl('stop', { offset:'100%', 'stop-color':'rgba(3,4,8,0)' });
  rg.appendChild(s1); rg.appendChild(s2);
  defs.appendChild(rg);
  svg.appendChild(defs);

  // ---- BACKGROUND ----
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:R_OUTER, fill:'rgba(5,7,14,0.95)', stroke:'none' }));

  // ---- ZODIAC RING: 12 sectors with element fills ----
  for (let i = 0; i < 12; i++) {
    const aDeg1 = (i * 30) + ASC_LON;
    const aDeg2 = aDeg1 + 30;
    const a1 = toRad(aDeg1), a2 = toRad(aDeg2);
    const sign = SIGNS[i];

    // Sector fill
    const path = svgEl('path', {
      d: `M ${CX + R_OUTER * Math.cos(a1)} ${CY + R_OUTER * Math.sin(a1)}
          A ${R_OUTER} ${R_OUTER} 0 0 1 ${CX + R_OUTER * Math.cos(a2)} ${CY + R_OUTER * Math.sin(a2)}
          L ${CX + R_ZODIAC * Math.cos(a2)} ${CY + R_ZODIAC * Math.sin(a2)}
          A ${R_ZODIAC} ${R_ZODIAC} 0 0 0 ${CX + R_ZODIAC * Math.cos(a1)} ${CY + R_ZODIAC * Math.sin(a1)}
          Z`,
      fill: ELEMENT_FILL[sign.elem],
    });
    svg.appendChild(path);

    // Sign glyph at midpoint
    const mid = toRad(aDeg1 + 15);
    const tr = (R_OUTER + R_ZODIAC) / 2;
    svg.appendChild(svgEl('text', { x: CX + tr * Math.cos(mid), y: CY + tr * Math.sin(mid),
      fill: sign.col, 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size':'13', 'font-family':'serif', opacity:'0.9' }, sign.sym));
  }

  // ---- OUTER RING BORDER ----
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:R_OUTER, fill:'none', stroke:'rgba(212,175,55,0.45)', 'stroke-width':'1.2' }));
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:R_ZODIAC, fill:'none', stroke:'rgba(212,175,55,0.2)', 'stroke-width':'0.8' }));

  // ---- DEGREE TICKS inside zodiac ring ----
  for (let d = 0; d < 360; d++) {
    const a = toRad(d + ASC_LON);
    const isMajor = d % 10 === 0, isMid = d % 5 === 0;
    const len = isMajor ? 7 : isMid ? 4 : 2;
    const r1 = R_ZODIAC, r2 = R_ZODIAC - len;
    svg.appendChild(svgEl('line', {
      x1: CX + r1*Math.cos(a), y1: CY + r1*Math.sin(a),
      x2: CX + r2*Math.cos(a), y2: CY + r2*Math.sin(a),
      stroke: isMajor ? 'rgba(212,175,55,0.5)' : 'rgba(255,255,255,0.12)',
      'stroke-width': isMajor ? '0.9' : '0.5'
    }));
  }

  // ---- SIGN DIVISION LINES (30° each) ----
  for (let i = 0; i < 12; i++) {
    const a = toRad(i * 30 + ASC_LON);
    svg.appendChild(svgEl('line', {
      x1: CX + R_OUTER*Math.cos(a), y1: CY + R_OUTER*Math.sin(a),
      x2: CX + R_ZODIAC*Math.cos(a), y2: CY + R_ZODIAC*Math.sin(a),
      stroke:'rgba(212,175,55,0.3)', 'stroke-width':'0.8'
    }));
  }

  // ---- HOUSE RING ----
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:R_HOUSE, fill:'none', stroke:'rgba(110,68,255,0.3)', 'stroke-width':'0.7' }));
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:R_INNER, fill:'none', stroke:'rgba(110,68,255,0.2)', 'stroke-width':'0.6' }));

  // House cusp lines + numbers
  const HOUSE_OFFSETS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  for (let i = 0; i < 12; i++) {
    const a = toRad(HOUSE_OFFSETS[i] + ASC_LON);
    // Cusp line from inner to zodiac ring
    svg.appendChild(svgEl('line', {
      x1: CX + R_INNER*Math.cos(a), y1: CY + R_INNER*Math.sin(a),
      x2: CX + R_ZODIAC*Math.cos(a), y2: CY + R_ZODIAC*Math.sin(a),
      stroke: (i === 0 || i === 3 || i === 6 || i === 9) ? 'rgba(212,175,55,0.6)' : 'rgba(110,68,255,0.35)',
      'stroke-width': (i === 0 || i === 3 || i === 6 || i === 9) ? '1.2' : '0.7'
    }));
    // House number at midpoint
    const midA = toRad(HOUSE_OFFSETS[i] + 15 + ASC_LON);
    const nr = (R_HOUSE + R_INNER) / 2;
    svg.appendChild(svgEl('text', {
      x: CX + nr*Math.cos(midA), y: CY + nr*Math.sin(midA),
      fill:'rgba(110,68,255,0.75)', 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size':'8', 'font-family':'Inter,sans-serif', 'font-style':'italic'
    }, String(i + 1)));
  }

  // ASC / DS / IC / MC labels
  [['As', 0], ['Ds', 180], ['Ic', 270], ['Mc', 90]].forEach(([lbl, deg]) => {
    const a = toRad(deg + ASC_LON);
    const r = R_ZODIAC + 14;
    svg.appendChild(svgEl('text', {
      x: CX + r*Math.cos(a), y: CY + r*Math.sin(a),
      fill:'#D4AF37', 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size':'9', 'font-weight':'600', 'font-family':'Inter,sans-serif'
    }, lbl));
  });

  // ---- ASPECT LINES (center circle) ----
  const aspects = computeAspects(PLANETS);
  const PLANET_POS = PLANETS.map(p => {
    const a = toRad(p.lon + ASC_LON);
    const r = R_INNER;
    return { x: CX + r*Math.cos(a), y: CY + r*Math.sin(a) };
  });

  aspects.forEach(asp => {
    const p1 = PLANET_POS[asp.p1], p2 = PLANET_POS[asp.p2];
    svg.appendChild(svgEl('line', {
      x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
      stroke: asp.def.col,
      'stroke-width': asp.def.type === 'soft' ? '1' : asp.def.type === 'hard' ? '0.9' : '0.7',
      opacity: asp.def.type === 'neutral' ? '0.4' : '0.65',
      'stroke-dasharray': asp.def.type === 'neutral' ? '3,3' : 'none'
    }));
  });

  // ---- INNER CENTER FILL ----
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:R_INNER, fill:'url(#centerGrad)' }));

  // ---- PLANET GLYPHS in planet band (between R_HOUSE and R_ZODIAC) ----
  // Detect overlapping and offset
  const PLANET_BAND_R = (R_ZODIAC + R_HOUSE) / 2;
  const sortedPlanets = [...PLANETS].sort((a,b) => a.lon - b.lon);
  const placed = [];
  sortedPlanets.forEach(p => {
    let lon = p.lon;
    // Anti-overlap: nudge if too close to previously placed
    placed.forEach(pp => {
      let diff = ((lon - pp.lon) + 360) % 360;
      if (diff < 8) lon = pp.lon + 8;
    });
    placed.push({ ...p, lon });
    const a = toRad(lon + ASC_LON);
    const px = CX + PLANET_BAND_R * Math.cos(a);
    const py = CY + PLANET_BAND_R * Math.sin(a);

    // Small degree number
    const degText = Math.floor(p.lon % 30);
    svg.appendChild(svgEl('text', {
      x: CX + (PLANET_BAND_R + 10)*Math.cos(a), y: CY + (PLANET_BAND_R + 10)*Math.sin(a),
      fill:'rgba(255,255,255,0.35)', 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size':'7', 'font-family':'Inter,sans-serif'
    }, String(degText)));

    // Tick line from zodiac edge to planet
    const origA = toRad(p.lon + ASC_LON);
    svg.appendChild(svgEl('line', {
      x1: CX + R_ZODIAC*Math.cos(origA), y1: CY + R_ZODIAC*Math.sin(origA),
      x2: CX + (R_ZODIAC - 6)*Math.cos(origA), y2: CY + (R_ZODIAC - 6)*Math.sin(origA),
      stroke: p.col, 'stroke-width':'1.2'
    }));

    // Planet glyph
    svg.appendChild(svgEl('text', {
      x: px, y: py, fill: p.col, 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size': p.sym.length > 1 ? '8' : '13',
      'font-family':'serif', filter:'url(#glow)'
    }, p.sym + (p.retro ? 'ℜ' : '')));
  });

  // ---- CENTER STAR ----
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:'5', fill:'#D4AF37', filter:'url(#glow)' }));
  svg.appendChild(svgEl('circle', { cx:CX, cy:CY, r:'2.5', fill:'#fff' }));

  wrap.appendChild(svg);
  requestAnimationFrame(() => { svg.style.opacity = '1'; svg.style.transform = 'scale(1) rotate(0deg)'; });

  // ---- ASPECT GRID ----
  drawAspectGrid(aspects);
}

// =====================
// ASPECT GRID (Triangle Matrix)
// =====================
function drawAspectGrid(aspects) {
  const container = document.getElementById('aspect-grid-container');
  if (!container) return;
  container.classList.remove('hidden');

  const gridPlanets = PLANETS.slice(0, 10); // main 10 planets
  const CELL = 28;
  const N = gridPlanets.length;
  const W = N * CELL + 2;
  const H = N * CELL + 2;

  const svg = svgEl('svg', { viewBox:`0 0 ${W + CELL} ${H + CELL}`, width:'100%' });

  // Column headers (top)
  gridPlanets.forEach((p, i) => {
    svg.appendChild(svgEl('text', {
      x: CELL + i*CELL + CELL/2, y: CELL/2 + 4,
      fill: p.col, 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size':'11', 'font-family':'serif'
    }, p.sym));
  });

  // Row headers (left) & cells
  gridPlanets.forEach((p, row) => {
    svg.appendChild(svgEl('text', {
      x: CELL/2, y: CELL + row*CELL + CELL/2 + 4,
      fill: p.col, 'text-anchor':'middle', 'dominant-baseline':'middle',
      'font-size':'11', 'font-family':'serif'
    }, p.sym));

    // Only draw upper triangle (col > row)
    for (let col = row + 1; col < N; col++) {
      const x = CELL + col*CELL, y = CELL + row*CELL;

      // Cell background
      svg.appendChild(svgEl('rect', { x, y, width:CELL, height:CELL,
        fill:'rgba(255,255,255,0.02)', stroke:'rgba(255,255,255,0.06)', 'stroke-width':'0.5' }));

      // Find aspect between row planet and col planet
      const asp = aspects.find(a =>
        (a.p1 === row && a.p2 === col) || (a.p1 === col && a.p2 === row)
      );
      if (asp) {
        svg.appendChild(svgEl('text', {
          x: x + CELL/2, y: y + CELL/2 + 4,
          fill: asp.def.col, 'text-anchor':'middle', 'dominant-baseline':'middle',
          'font-size':'11', 'font-family':'serif'
        }, asp.def.sym));
      }
    }
    // Diagonal cell (same planet)
    const dx = CELL + row*CELL, dy = CELL + row*CELL;
    svg.appendChild(svgEl('rect', { x:dx, y:dy, width:CELL, height:CELL,
      fill:'rgba(212,175,55,0.08)', stroke:'rgba(212,175,55,0.15)', 'stroke-width':'0.5' }));
  });

  container.innerHTML = '';
  container.appendChild(svg);
}

// =====================
// PLANET TABLE
// =====================
function populatePlanetTable() {
  const tbody = document.getElementById('planet-tbody');
  tbody.innerHTML = '';
  PLANETS.forEach(p => {
    const signIdx = Math.floor(p.lon / 30) % 12;
    const sign = SIGNS[signIdx];
    const degInSign = Math.floor(p.lon % 30);
    const minInDeg = Math.floor((p.lon % 1) * 60);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="color:${p.col};font-size:1.1em">${p.sym}</td>
      <td>${p.name}${p.retro ? ' <span class="retro">ℜ</span>' : ''}</td>
      <td style="color:${sign.col}">${sign.sym} ${sign.name}</td>
      <td>${degInSign}° ${minInDeg}'</td>
      <td>Casa ${p.house}</td>
      <td class="${p.retro ? 'retro' : 'direct'}">${p.retro ? '℞ Rx' : '▶ D'}</td>
    `;
    tbody.appendChild(tr);
  });
  document.getElementById('planet-table').classList.remove('hidden');
}

function showInsight() {
  const box = document.getElementById('insight-box');
  const txt = document.getElementById('insight-text');
  txt.textContent = INSIGHTS[Math.floor(Math.random() * INSIGHTS.length)];
  box.classList.remove('hidden');
}

// =====================
// CINEMATIC SOLAR SYSTEM BACKGROUND
// =====================
const canvas = document.getElementById('cosmic-bg');
const ctx = canvas.getContext('2d');
let stars = [], nebulas = [], planets = [], asteroids = [];
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let targetMouseX = mouseX;
let targetMouseY = mouseY;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

class Star {
  constructor() { this.init(true); }
  init(randomX = false) {
    this.x = randomX ? Math.random() * canvas.width : canvas.width + Math.random() * 100;
    this.y = Math.random() * canvas.height;
    this.r = Math.random() * 1.2;
    this.baseAlpha = Math.random() * 0.5 + 0.1;
    this.speed = Math.random() * 0.1 + 0.02; // Move left
    this.twinkleSpeed = Math.random() * 0.02 + 0.01;
    this.twinkleAngle = Math.random() * Math.PI * 2;
    this.z = Math.random() * 2 + 1; // For parallax
  }
  update(dx, dy) {
    this.x -= this.speed;
    // Parallax
    this.x += dx / this.z;
    this.y += dy / this.z;

    this.twinkleAngle += this.twinkleSpeed;
    this.alpha = this.baseAlpha + Math.sin(this.twinkleAngle) * 0.3;

    if (this.x < 0 || this.y < 0 || this.y > canvas.height) this.init();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, this.alpha)})`;
    ctx.fill();
  }
}

class Nebula {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.r = Math.random() * 400 + 200;
    this.color = Math.random() > 0.5 ? '110,68,255' : '212,175,55';
    this.baseAlpha = Math.random() * 0.02 + 0.01;
    this.speed = Math.random() * 0.02 + 0.01;
    this.z = Math.random() * 4 + 3;
  }
  update(dx, dy) {
    this.x -= this.speed;
    this.x += dx / this.z;
    this.y += dy / this.z;
    if (this.x + this.r < 0) {
      this.x = canvas.width + this.r;
      this.y = Math.random() * canvas.height;
    }
  }
  draw() {
    const grd = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r);
    grd.addColorStop(0, `rgba(${this.color},${this.baseAlpha})`);
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

class Planet {
  constructor(a, b, speed, size, color, glowColor) {
    this.a = a; // semi-major axis
    this.b = b; // semi-minor axis
    this.speed = speed;
    this.angle = Math.random() * Math.PI * 2;
    this.size = size;
    this.color = color;
    this.glowColor = glowColor;
  }
  update() {
    this.angle += this.speed;
  }
  draw(cx, cy, px, py) {
    const x = cx + this.a * Math.cos(this.angle) + px;
    const y = cy + this.b * Math.sin(this.angle) + py;

    // Draw orbit path (faint)
    ctx.beginPath();
    ctx.ellipse(cx + px, cy + py, this.a, this.b, 0, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Planet Glow
    ctx.beginPath();
    ctx.arc(x, y, this.size * 2.5, 0, Math.PI * 2);
    const grd = ctx.createRadialGradient(x, y, 0, x, y, this.size * 2.5);
    grd.addColorStop(0, this.glowColor);
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.fill();

    // Planet Core
    ctx.beginPath();
    ctx.arc(x, y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

class Asteroid {
  constructor() {
    this.reset();
    this.x = Math.random() * canvas.width; // Initial scatter
  }
  reset() {
    this.x = canvas.width + 10;
    this.y = Math.random() * canvas.height;
    this.speedX = -(Math.random() * 2 + 1);
    this.speedY = (Math.random() - 0.5) * 0.5;
    this.size = Math.random() * 1.5 + 0.5;
    this.alpha = Math.random() * 0.4 + 0.1;
  }
  update(dx, dy) {
    this.x += this.speedX + dx;
    this.y += this.speedY + dy;
    if (this.x < -10 || this.y < -10 || this.y > canvas.height + 10) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(180, 180, 190, ${this.alpha})`;
    ctx.fill();
    // Tail
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.speedX * 4, this.y - this.speedY * 4);
    ctx.strokeStyle = `rgba(180, 180, 190, ${this.alpha * 0.5})`;
    ctx.lineWidth = this.size;
    ctx.stroke();
  }
}

function initBg() {
  stars = Array.from({length: 300}, () => new Star());
  nebulas = Array.from({length: 4}, () => new Nebula());
  asteroids = Array.from({length: 15}, () => new Asteroid());
  
  planets = [
    new Planet(180, 120, 0.003, 4, '#a78bfa', 'rgba(167,139,250,0.4)'), // Inner
    new Planet(320, 200, 0.0015, 7, '#38bdf8', 'rgba(56,189,248,0.3)'), // Middle
    new Planet(500, 300, 0.0008, 10, '#f59e0b', 'rgba(245,158,11,0.2)') // Outer
  ];
}

function animateBg() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Parallax deltas
  const dx = (targetMouseX - mouseX) * 0.05;
  const dy = (targetMouseY - mouseY) * 0.05;
  mouseX += dx;
  mouseY += dy;
  
  const parallaxX = (window.innerWidth / 2 - mouseX) * 0.02;
  const parallaxY = (window.innerHeight / 2 - mouseY) * 0.02;

  nebulas.forEach(n => { n.update(dx, dy); n.draw(); });
  stars.forEach(s => { s.update(dx, dy); s.draw(); });
  
  // Draw Central Sun
  const cx = canvas.width * 0.75 + parallaxX * 1.5;
  const cy = canvas.height * 0.4 + parallaxY * 1.5;
  
  // Sun Glow
  const t = Date.now() * 0.002;
  const glowSize = 60 + Math.sin(t) * 10;
  ctx.beginPath();
  ctx.arc(cx, cy, glowSize, 0, Math.PI * 2);
  const sunGrd = ctx.createRadialGradient(cx, cy, 10, cx, cy, glowSize);
  sunGrd.addColorStop(0, 'rgba(212,175,55,0.8)');
  sunGrd.addColorStop(0.4, 'rgba(212,175,55,0.2)');
  sunGrd.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGrd;
  ctx.fill();
  
  // Sun Core
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#fde047';
  ctx.fill();

  planets.forEach(p => { p.update(); p.draw(cx, cy, parallaxX, parallaxY); });
  asteroids.forEach(a => { a.update(dx, dy); a.draw(); });

  requestAnimationFrame(animateBg);
}

document.addEventListener('mousemove', e => {
  targetMouseX = e.clientX;
  targetMouseY = e.clientY;
});

// =====================
// CURSOR GLOW
// =====================
const cursorGlow = document.getElementById('cursor-glow');
document.addEventListener('mousemove', e => {
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top = e.clientY + 'px';
});

// =====================
// STICKY HEADER
// =====================
window.addEventListener('scroll', () => {
  document.getElementById('main-header').classList.toggle('scrolled', window.scrollY > 30);
});

// Mobile menu
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobile-menu').classList.toggle('open');
});

// =====================
// SCROLL REVEAL & CINEMATIC PARALLAX
// =====================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('active');
      revealObserver.unobserve(e.target); // Trigger once
    }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

// Auto-inject classes to keep HTML clean
const revealElements = document.querySelectorAll('.service-card, .price-card, .testimonial-card, .step-card, .credential-card, .section-title, .section-sub, .about-image-wrap, .about-text');
revealElements.forEach((el, index) => {
  el.classList.add('reveal', 'fade-up');
  
  // Auto-stagger based on parent grid
  if (el.parentElement.style.display === 'grid' || el.parentElement.classList.contains('services-grid') || el.parentElement.classList.contains('pricing-grid') || el.parentElement.classList.contains('testimonials-grid')) {
    const siblings = Array.from(el.parentElement.children);
    const sibIndex = siblings.indexOf(el);
    if (sibIndex === 1) el.classList.add('delay-1');
    if (sibIndex === 2) el.classList.add('delay-2');
    if (sibIndex === 3) el.classList.add('delay-3');
    if (sibIndex > 3) el.classList.add('delay-4');
  }

  revealObserver.observe(el);
});

// Extra scroll parallax for the background system
window.addEventListener('scroll', () => {
  targetMouseY += window.scrollY * 0.05;
});

// =====================
// CURRENCY TOGGLE
// =====================
let currentCurrency = 'COP';
function setCurrency(cur) {
  currentCurrency = cur;
  document.querySelectorAll('.curr-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-' + cur.toLowerCase()).classList.add('active');
  document.querySelectorAll('.price-val').forEach(el => {
    const v = el.dataset[cur.toLowerCase()];
    el.textContent = parseFloat(v).toLocaleString(cur === 'COP' ? 'es-CO' : 'en-US');
  });
  document.querySelectorAll('.price-currency').forEach(el => {
    el.textContent = ' ' + cur;
  });
}
window.setCurrency = setCurrency;

// =====================
// FORM SUBMIT
// =====================
document.getElementById('astral-form').addEventListener('submit', e => {
  e.preventDefault();
  const btn = document.getElementById('calc-btn');
  const btnTxt = document.getElementById('calc-btn-text');
  btn.disabled = true;

  const steps = [
    '⟳ Localizando coordenadas geográficas...',
    '⟳ Calculando posiciones planetarias...',
    '⟳ Trazando casas astrológicas...',
    '⟳ Calculando aspectos y tensiones...',
    '✓ CARTA ASTRAL GENERADA',
  ];
  let i = 0;
  const interval = setInterval(() => {
    btnTxt.textContent = steps[i];
    i++;
    if (i >= steps.length) {
      clearInterval(interval);
      drawChart();
      populatePlanetTable();
      showInsight();
      btn.disabled = false;
      btnTxt.textContent = '⬡ REGENERAR CARTA';
      document.getElementById('chart-wrapper').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, 500);
});

// =====================
// INIT
// =====================
resizeCanvas();
initBg();
animateBg();
window.addEventListener('resize', () => { resizeCanvas(); initBg(); });

// =====================
// AUTH STATE & NAVIGATION
// =====================
const token = localStorage.getItem('moiras_token');
const userName = localStorage.getItem('moiras_name');
const navBtn = document.querySelector('.btn-nav');

if (token && userName) {
  // User is logged in
  if(navBtn) {
    navBtn.textContent = 'Mi Portal';
    navBtn.href = '#';
    navBtn.onclick = (e) => {
      e.preventDefault();
      if(confirm('¿Deseas cerrar sesión?')) {
        localStorage.removeItem('moiras_token');
        localStorage.removeItem('moiras_name');
        window.location.reload();
      }
    };
  }
}

// =====================
// CHATBOT ORÁCULO
// =====================
const botToggle = document.getElementById('bot-toggle');
const botWindow = document.getElementById('bot-window');
const botClose = document.getElementById('bot-close');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatBody = document.getElementById('chat-body');

if(botToggle && botWindow) {
  botToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    botWindow.classList.toggle('open');
    if(botWindow.classList.contains('open')) {
      botToggle.style.transform = 'scale(0)';
    }
  });
  
  if(botClose) {
    botClose.addEventListener('click', (e) => {
      e.stopPropagation();
      botWindow.classList.remove('open');
      botToggle.style.transform = 'scale(1)';
    });
  }

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (botWindow.classList.contains('open') && !botWindow.contains(e.target) && e.target !== botToggle) {
      botWindow.classList.remove('open');
      botToggle.style.transform = 'scale(1)';
    }
  });

  function addMessage(text, type) {
    const msg = document.createElement('div');
    msg.className = `msg ${type}`;
    msg.textContent = text;
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function handleBotResponse(query) {
    const q = query.toLowerCase();
    
    // Gated Content Check
    if (q.includes('ritual') || q.includes('hechizo') || q.includes('sanacion') || q.includes('magia')) {
      if (!token) {
        addMessage('Esa información pertenece al conocimiento reservado de Las Moiras. Para consultas sobre rituales avanzados, debes iniciar sesión o unirte a nuestra membresía.', 'bot gated');
        return;
      } else {
        addMessage(`Bienvenid@ ${userName}. Los rituales son ceremonias de alta energía. ¿Qué tipo de ritual buscas específicamente (Limpieza, Amor, Éxito)?`, 'bot');
        return;
      }
    }

    // Public FAQs & Company Info
    if (q.includes('precio') || q.includes('cuesta') || q.includes('valor')) {
      addMessage('Nuestra Carta Astral PDF cuesta $79.000 COP. Las sesiones en vivo comienzan desde $45.000 COP. ¿Te gustaría agendar una?', 'bot');
    } else if (q.includes('pdf') || q.includes('carta')) {
      addMessage('El PDF es un reporte profundo de más de 40 páginas generado por nuestro motor astrológico. Se entrega instantáneamente a tu correo tras el pago.', 'bot');
    } else if (q.includes('cita') || q.includes('agendar') || q.includes('reserva')) {
      addMessage('Puedes agendar desde la sección "Servicios" o "Rituales". Solo haz clic en "Reservar" y elige tu horario en el calendario.', 'bot');
    } else if (q.includes('quienes somos') || q.includes('empresa') || q.includes('experiencia')) {
      addMessage('Somos "El Hilo de las Moiras", un colectivo de mujeres expertas en artes esotéricas con más de 12 años de experiencia. Estamos certificadas por ISAR y especializadas en Astrología y Tarot Rider-Waite.', 'bot');
    } else if (q.includes('contacto') || q.includes('telefono') || q.includes('hablar') || q.includes('ayuda')) {
      addMessage('Puedes contactarnos enviando un correo a hola@elhilodelasmoiras.com o conversando directamente por este chat. Toda la gestión se realiza de forma segura dentro de la plataforma.', 'bot');
    } else if (q.includes('devolucion') || q.includes('cancelar') || q.includes('reembolso') || q.includes('llegue tarde')) {
      addMessage('Por respeto al tiempo y la energía de todos, tenemos una política estricta de NO-SHOW. No realizamos devoluciones de dinero por inasistencia y solo damos 10 minutos de gracia para entrar a las sesiones en vivo.', 'bot');
    } else if (q.includes('membresia') || q.includes('plan') || q.includes('suscripcion')) {
      addMessage('Ofrecemos tres planes de Membresía (Hilo, Tela y Destino) que te dan acceso a rituales semanales, descuentos, chats grupales y sesiones exclusivas mes a mes.', 'bot');
    } else if (q.includes('ubicacion') || q.includes('donde estan') || q.includes('presencial')) {
      addMessage('Somos una plataforma 100% digital. Todas nuestras sesiones, lecturas y rituales se realizan de manera remota a través de Google Meet para poder conectar con almas en todo el mundo.', 'bot');
    } else if (q.includes('hola') || q.includes('saludos') || q.includes('buen dia') || q.includes('buenas')) {
      addMessage('¡Hola! Que los astros iluminen tu camino hoy. ¿En qué te puedo ayudar? Puedes preguntarme sobre precios, servicios, rituales o sobre nosotras.', 'bot');
    } else {
      addMessage('Los astros están alineados, pero no comprendo del todo tu pregunta. Intenta preguntarme sobre precios, cartas astrales, devoluciones, membresías o cómo contactarnos.', 'bot');
    }
  }

  chatSend.addEventListener('click', () => {
    const txt = chatInput.value.trim();
    if(txt) {
      addMessage(txt, 'user');
      chatInput.value = '';
      setTimeout(() => handleBotResponse(txt), 600);
    }
  });

  chatInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') chatSend.click();
  });
}

// =====================
// MODAL DE RESERVAS Y PAGOS
// =====================
const bookingModal = document.getElementById('booking-modal');
const closeBooking = document.getElementById('close-booking');
const payBtn = document.getElementById('pay-btn');
const bookingTerms = document.getElementById('booking-terms');
let selectedService = '';

document.querySelectorAll('a[href="#contacto"], a[href="#precios"]').forEach(btn => {
  if(btn.textContent.includes('Reservar') || btn.textContent.includes('Unirme')) {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = e.target.closest('.service-card') || e.target.closest('.price-card');
      selectedService = card ? card.querySelector('h3, h4').textContent : 'Servicio Premium';
      document.getElementById('booking-title').textContent = 'Agendar: ' + selectedService;
      bookingModal.style.display = 'flex';
    });
  }
});

if(closeBooking) {
  closeBooking.addEventListener('click', () => {
    bookingModal.style.display = 'none';
  });
}

if(payBtn) {
  payBtn.addEventListener('click', () => {
    if(!bookingTerms.checked) {
      alert('Debes aceptar explícitamente los Términos y Condiciones y la Política de No-Show para proceder.');
      return;
    }
    const dateStr = document.getElementById('booking-date').value;
    if(!dateStr) {
      alert('Por favor selecciona una fecha y hora.');
      return;
    }
    
    // Simulate Payment Gateway Open (Wompi / MercadoPago Modal would trigger here)
    const btnTxt = payBtn.textContent;
    payBtn.textContent = 'Procesando Tarjeta...';
    payBtn.disabled = true;

    setTimeout(() => {
      // Simulate Successful Payment & Backend Call
      alert(`¡Pago exitoso! Tu sesión "${selectedService}" para el ${dateStr} ha sido confirmada.\n\nRecibirás un correo con el link de Google Meet. Recuerda llegar puntual.`);
      bookingModal.style.display = 'none';
      payBtn.textContent = btnTxt;
      payBtn.disabled = false;
      document.getElementById('booking-date').value = '';
      bookingTerms.checked = false;
    }, 2000);
  });
}
