// ===== IRA: la transformación de ella (aparece con Abstand) =====
// Valores ajustables. Lo que dijiste tú: inmovilizar 2 s con enfriamiento de 3 s, curar 30 %, bola de fuego 50 %.
// Lo demás (duración, enfriamientos) es PROPUESTA mía.
const IRA = { dura:8, cd:30, hielo:{ dura:2, cd:3 }, cura:{ pct:0.30, cd:10 }, fuego:{ pct:0.5, cd:8 } };
const IR = { hasta:0, listoIra:0, listoH:0, listoC:0, listoF:0, bola:null, curaVis:0 };
ST.cong = 0; ST.congVis = 0;
const iraActiva = () => T() < IR.hasta;

// ---- Botones ----
const barraIra = document.createElement("div");
barraIra.style.cssText = "position:fixed;left:10px;bottom:90px;display:none;flex-direction:column;gap:6px;z-index:15";
document.body.appendChild(barraIra);
function mkBtn(txt, fn){
  const b = document.createElement("button");
  b.textContent = txt; b.style.cssText = "font-size:15px;padding:10px 12px;background:#b3261e;color:#fff";
  b.onclick = fn; barraIra.appendChild(b); return b;
}
const bIra = mkBtn("🔥 IRA", () => activarIra());
const bHielo = mkBtn("Inmovilizar", () => habilidadIra("hielo"));
const bCura = mkBtn("Sanar", () => habilidadIra("cura"));
const bFuego = mkBtn("Bola de fuego", () => habilidadIra("fuego"));

function activarIra(){
  const t = T();
  if (t < IR.listoIra || iraActiva()) return;
  IR.hasta = t+IRA.dura; IR.listoIra = IR.hasta+IRA.cd;       // el enfriamiento cuenta desde que termina
  ella.iraHasta = IR.hasta;
  aviso("¡IRA! 🔥");
  enviar({ ev:"n2", k:"iraOn", d:IRA.dura });
}
function enemigoCercano(){
  return monstruos().filter(m => !m.borra && m.zona === "tierra")
    .sort((a, b) => Math.hypot(a.x-ella.x, a.y-ella.y) - Math.hypot(b.x-ella.x, b.y-ella.y))[0];
}
function habilidadIra(a){
  const t = T();
  if (!iraActiva()) return;
  if (a === "hielo"){
    if (t < IR.listoH) return;
    IR.listoH = t+IRA.hielo.dura+IRA.hielo.cd;
    ST.cong = t+IRA.hielo.dura; ST.congVis = ST.cong;
    aviso("¡Inmovilizados! ❄️");
    enviar({ ev:"n2", k:"iraAct", a:"hielo" });
  } else if (a === "cura"){
    if (t < IR.listoC) return;
    IR.listoC = t+IRA.cura.cd; IR.curaVis = t;
    [ella, el].forEach(p => p.vida = Math.min(CFG.vida, p.vida+CFG.vida*IRA.cura.pct));
    aviso("¡Los sana a los dos! 💚");
    enviar({ ev:"n2", k:"iraAct", a:"cura" });
  } else {
    if (t < IR.listoF) return;
    const m = enemigoCercano();
    if (!m){ aviso("No hay enemigos a la vista"); return; }
    IR.listoF = t+IRA.fuego.cd;
    if (m.e === "abs") ST.hp = Math.max(1, Math.round(ST.hp*IRA.fuego.pct));   // nunca lo derrota: eso es del ataque conjunto
    else m.vida = Math.max(1, Math.round(m.vida*IRA.fuego.pct));
    IR.bola = { x0:ella.x, y0:ella.y, x1:m.x, y1:m.y, t0:t };
    enviar({ ev:"n2", k:"iraAct", a:"fuego", x:m.x, y:m.y });
  }
}

// Mientras están inmovilizados, el jefe y los hilos se detienen
const pensarJefeB8 = pensarJefe;
pensarJefe = function(t, dt){
  if (t < ST.cong){
    if (ST.fase === 1 || ST.fase === 3){ ST.ts0 += dt; return; }
    if (ST.fase === 4) ST.ts0 += dt;
  }
  pensarJefeB8(t, dt);
};
const pensarHilosB8 = pensarHilos;
pensarHilos = function(t, dt){ if (t < ST.cong) return; pensarHilosB8(t, dt); };

// ---- Conexión: que el otro teléfono también la vea ----
const configurarB8 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "iraOn"){ ella.iraHasta = T()+d.d; aviso("¡IRA! 🔥"); }
    else if (d.k === "iraAct"){
      if (d.a === "hielo") ST.congVis = T()+IRA.hielo.dura;
      else if (d.a === "cura") IR.curaVis = T();
      else IR.bola = { x0:ella.x, y0:ella.y, x1:d.x, y1:d.y, t0:T() };
    } else f(d);
  });
  configurarB8();
};

// ---- Ella transformada: conserva su identidad, con aura y cuernos ----
const personaB8 = persona;
persona = function(p, t){
  personaB8(p, t);
  if (p.zona === yo.zona && p.iraHasta > T()){
    ctx.save();
    circulo(p.x, p.y, 24+3*Math.sin(t*12), "rgba(255,70,40,.28)");
    ctx.fillStyle = "#b3261e";
    ctx.beginPath(); ctx.moveTo(p.x-9, p.y-17); ctx.lineTo(p.x-14, p.y-30); ctx.lineTo(p.x-3, p.y-19); ctx.fill();
    ctx.beginPath(); ctx.moveTo(p.x+9, p.y-17); ctx.lineTo(p.x+14, p.y-30); ctx.lineTo(p.x+3, p.y-19); ctx.fill();
    circulo(p.x-3, p.y-5, 1.8, "#ff4d3a"); circulo(p.x+3, p.y-5, 1.8, "#ff4d3a");
    ctx.restore();
  }
};

function bucle16(){
  requestAnimationFrame(bucle16);
  const t = T();
  const aqui = libre && yo.zona === "tierra" && yo.tipo === "ella";
  barraIra.style.display = aqui ? "flex" : "none";
  if (libre && yo.zona === "tierra"){
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    if (t < ST.congVis){
      circulo(BOSS.x, BOSS.y, 75, "rgba(150,220,255,.22)");
      ctx.fillStyle = "#cfefff"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("❄", BOSS.x, BOSS.y+6);
    }
    if (t-IR.curaVis < 0.8){
      const k = (t-IR.curaVis)/0.8;
      [ella, el].forEach(p => { if (p.zona === "tierra") circulo(p.x, p.y, 14+30*k, "rgba(110,231,135," + (0.45*(1-k)) + ")"); });
    }
    if (IR.bola && t-IR.bola.t0 < 0.5){
      const k = (t-IR.bola.t0)/0.5, b = IR.bola;
      circulo(b.x0+(b.x1-b.x0)*k, b.y0+(b.y1-b.y0)*k, 9, "rgba(255,140,40,.9)");
      circulo(b.x0+(b.x1-b.x0)*k, b.y0+(b.y1-b.y0)*k, 15, "rgba(255,80,40,.3)");
    }
    ctx.restore();
  }
  if (!aqui) return;
  const act = iraActiva();
  bIra.textContent = act ? "🔥 IRA " + Math.ceil(IR.hasta-t) + "s" : (t < IR.listoIra ? "IRA " + Math.ceil(IR.listoIra-t) : "🔥 IRA");
  bIra.style.opacity = !act && t < IR.listoIra ? 0.45 : 1;
  [[bHielo, "Inmovilizar", IR.listoH], [bCura, "Sanar", IR.listoC], [bFuego, "Bola de fuego", IR.listoF]].forEach(([b, n, l]) => {
    b.style.display = act ? "block" : "none";
    b.textContent = n + (t < l ? " " + Math.ceil(l-t) : "");
    b.style.opacity = t < l ? 0.45 : 1;
  });
}
bucle16();
// ===== PARCHE fase 3: ciclo más largo para que el escudo llegue a tiempo =====
// "¡ESCUDO!" aparece a los 6.5 s y el corte llega a los 9.2 s.
// El escudo dura 3 s: si lo activas cuando aparece el aviso, siempre cubre el corte.
const pensarJefeB9 = pensarJefe;
let sub3 = "", r03 = 0;
pensarJefe = function(t, dt){
  if (ST.fase === 3 && ST.sub === "aviso"){
    if (sub3 !== "aviso") r03 = t;
    if (t < ST.cong) r03 += dt;                     // si están inmovilizados, el reloj se detiene
    const r = t - r03;
    const f = r < 6.5 ? r*(3/6.5) : 3 + (r-6.5)*(2.5/2.7);
    ST.ts0 = t - f;                                 // el tiempo interno avanza más despacio
  }
  sub3 = ST.fase === 3 ? ST.sub : "";
  pensarJefeB9(t, dt);
};
