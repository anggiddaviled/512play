// ===== NIVEL 2 · Bloque 5b: la barra en tres pedazos =====
// Laberinto nuevo: más rincones sin salida y sin atajos (cada puerta cierra un solo pasillo)
sem = 512;
mapa.forEach(f => f.fill(1));
(function(){
  const dentro = Array.from({ length:CH }, () => Array(CW).fill(false));
  const front = [];
  const abrir = (i, j) => {
    dentro[j][i] = true; mapa[2*j+1][2*i+1] = 0;
    DIR4.forEach(d => {
      const a = i+d[0], b = j+d[1];
      if (a >= 0 && a < CW && b >= 0 && b < CH && !dentro[b][a]) front.push([a, b, i, j]);
    });
  };
  abrir(0, CH-1);
  while (front.length){
    const k = Math.floor(rnd()*front.length);
    const [a, b, i, j] = front.splice(k, 1)[0];
    if (dentro[b][a]) continue;
    mapa[j+b+1][i+a+1] = 0;
    abrir(a, b);
  }
})();
prof.forEach(f => f.fill(-1));
(function(){
  const cola = [[1, TH-2]]; prof[TH-2][1] = 0;
  while (cola.length){
    const [x, y] = cola.shift();
    DIR4.forEach(([dx, dy]) => {
      const a = x+dx, b = y+dy;
      if (mapa[b] && mapa[b][a] === 0 && prof[b][a] < 0){ prof[b][a] = prof[y][x]+1; cola.push([a, b]); }
    });
  }
})();
celdas.length = 0;
prof.forEach((fila, r) => fila.forEach((d, c2) => { if (d >= 0) celdas.push({ c:c2, r:r, d:d }); }));
const meta2 = celdas.reduce((m, q) => q.d > m.d ? q : m);
meta.c = meta2.c; meta.r = meta2.r; meta.d = meta2.d;

const FR = [false, false, false];
const G = { g1:false, t1:0, hasta3:0, abierta3:false };
const centro = q => ({ x:q.c*40+20, y:20+q.r*40+20 });
const vecinosAbiertos = q => DIR4.filter(([dx, dy]) => mapa[q.r+dy] && mapa[q.r+dy][q.c+dx] === 0);

// Rincones sin salida (siempre los mismos)
const hojasC = celdas.filter(q => q.c%2 === 1 && q.r%2 === 1 && q.d > 0);
const hojasFin = hojasC.filter(q => vecinosAbiertos(q).length === 1).sort((a, b) => a.d-b.d);
const ord = hojasFin.length >= 3 ? hojasFin : hojasC.slice().sort((a, b) => a.d-b.d);
const elegir = (obj, lista, excl) => lista.filter(q => !excl.includes(q))
  .sort((a, b) => Math.abs(a.d-obj)-Math.abs(b.d-obj))[0];
const F3 = ord[ord.length-1];
const F2 = elegir(meta.d*0.6, ord, [F3]);
const F1 = elegir(meta.d*0.3, ord, [F3, F2]);
const otras = hojasC.filter(q => ![F1, F2, F3].includes(q));
const PL1 = elegir(meta.d*0.15, otras, []);
const PL2 = elegir(meta.d*0.5, otras, [PL1]);
const LV = elegir(meta.d*0.8, otras, [PL1, PL2]);

// Puertas: cierran el único paso hacia el pedazo 1 y el pedazo 3
const puerta = q => { const d = vecinosAbiertos(q)[0]; return { c:q.c+d[0], r:q.r+d[1] }; };
const PU1 = puerta(F1), PU3 = puerta(F3);
mapa[PU1.r][PU1.c] = 1; mapa[PU3.r][PU3.c] = 1;
BARRA.x = BARRA.y = -999;

// Posiciones de las ratas (lejos de los pedazos)
RATAS_POS.length = 0;
[0.2, 0.35, 0.5, 0.65, 0.8].forEach(f => {
  const q = elegir(meta.d*f, hojasC, [F1, F2, F3, PL1, PL2, LV]);
  const p = q ? centro(q) : null;
  if (p && !RATAS_POS.some(r => r.x === p.x && r.y === p.y)) RATAS_POS.push(p);
});

// Sala de ratas: 3 ratas más alrededor del pedazo 2
const spawnRatas0 = spawnRatas;
spawnRatas = function(){
  spawnRatas0();
  const p = centro(F2);
  [[-14, -14], [14, -14], [0, 16]].forEach(d => {
    OBJ["z"+(idF++)] = { x:p.x+d[0], y:p.y+d[1], vida:40, max:40, zona:"alc", e:"rata", t:T(),
      dir:{ x:0, y:0 }, pego:[], charco:0, borra:0, ult:0 };
  });
};

function abrirG1(){ if (G.g1) return; G.g1 = true; mapa[PU1.r][PU1.c] = 0; aviso("¡Se abrió una puerta! 🔓"); }
function completar(){
  AL.tiene = true; AL.tPick = T();
  aviso("¡Las tres partes se unen! Aparece una escalera 🪜");
}
function recoger(i){
  if (FR[i]) return;
  FR[i] = true; aviso("Pedazo " + (i+1) + " de la barra ✨");
  if (FR.every(Boolean)) completar();
}

// Conexión
const configurarB5c = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "g1") abrirG1();
    else if (d.k === "frag") recoger(d.i);
    else f(d);
  });
  configurarB5c();
};

const ocupa = P => {
  const p0 = centro(P);
  return [ella, el].some(p => p.zona === "alc" && (conn || p === yo) && Math.hypot(p.x-p0.x, p.y-p0.y) < 18);
};

let antes14 = T();
function bucle14(){
  requestAnimationFrame(bucle14);
  const t = T(), dt = Math.min(t-antes14, 0.1); antes14 = t;
  if (!libre) return;
  if (AL.tiene && BARRA.x < 0){ BARRA.x = 60; BARRA.y = 560; }
  if (yo.zona !== "alc") return;

  // Puerta 1: dos placas a la vez (sola, basta una)
  if (!G.g1){
    const a = ocupa(PL1), b = ocupa(PL2);
    G.t1 = (conn ? (a && b) : (a || b)) ? G.t1+dt : 0;
    if (G.t1 > 1.2){ abrirG1(); enviar({ ev:"n2", k:"g1" }); }
  }
  // Puerta 3: la palanca la abre mientras alguien la sostiene
  const pal = ocupa(LV);
  if (pal) G.hasta3 = conn ? t+6 : 1e12;
  const g3 = centro(PU3), c3 = centro(F3);
  const dentro = [ella, el].some(p => p.zona === "alc" &&
    (Math.hypot(p.x-c3.x, p.y-c3.y) < 32 || Math.hypot(p.x-g3.x, p.y-g3.y) < 34));
  const abrir = t < G.hasta3 || dentro;
  if (abrir !== G.abierta3){ G.abierta3 = abrir; mapa[PU3.r][PU3.c] = abrir ? 0 : 1; }

  // Recoger pedazos
  [F1, F2, F3].forEach((q, i) => {
    const p = centro(q);
    if (!FR[i] && Math.hypot(yo.x-p.x, yo.y-p.y) < 20){ recoger(i); enviar({ ev:"n2", k:"frag", i:i }); }
  });

  // Dibujo encima del laberinto
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  [PL1, PL2].forEach(P => {
    const p = centro(P);
    circulo(p.x, p.y, 15, ocupa(P) ? "#9fe8a8" : "#2a3140");
    circulo(p.x, p.y, 10, G.g1 ? "#6ee787" : "#6b7fd6");
  });
  const lv = centro(LV);
  rect(lv.x-8, lv.y-8, 16, 16, "#3a2a10");
  rect(lv.x-3, lv.y-14+(pal ? 10 : 0), 6, 14, pal ? "#6ee787" : "#d6a64a");
  [[PU1, "#6b7fd6", G.g1], [PU3, "#d6a64a", G.abierta3]].forEach(([P, col, abierta]) => {
    const x = P.c*40, y = 20+P.r*40;
    if (!abierta){
      rect(x, y, 40, 40, "#1b2333"); ctx.fillStyle = col;
      for (let k = 4; k < 40; k += 9) ctx.fillRect(x+k, y+2, 4, 36);
    } else rect(x, y+36, 40, 4, col);
  });
  [F1, F2, F3].forEach((q, i) => {
    if (FR[i]) return;
    const p = centro(q);
    circulo(p.x, p.y, 12+2*Math.sin(t*5), "rgba(255,235,150,.3)");
    rect(p.x-11, p.y-3, 22, 6, ["#b87333", "#c9ccd6", "#e8c84a"][i]);
  });
  ctx.restore();
  ctx.fillStyle = "#ffeaa0"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Pedazos: " + FR.filter(Boolean).length + "/3", c.width/2, 52);
}
bucle14();
