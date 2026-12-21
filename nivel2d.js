// ===== NIVEL 2 · Bloque 6 (parte 1): Abstand, estado y lógica =====
const ST = { fase:0, sub:"calma", ts0:0, prog:0, hp:150, S:0, onda0:-99, pid:0, pidHecho:0,
  st0:-99, sok:true, sinEscudo:0, ronda:0, hold:0, tIni:0, atkYo:0, atkOtro:0, atkCd:0, fin:false };
const BOSS = { x:180, y:140 };
const PLATS = [[[80,270],[280,310]], [[80,340],[280,260]], [[80,260],[280,340]]];
const distP = () => Math.hypot(ella.x-el.x, ella.y-el.y);
L.aviso = Infinity;                 // apaga el aviso viejo del final de la calle

// Zona de combate: camino de tierra
const pasableB6 = pasable;
pasable = function(x, y){
  if (yo.zona !== "tierra") return pasableB6(x, y);
  if (x < 20 || x > 340 || y < 230 || y > 610) return false;
  if (ST.fase === 2){                              // el camino se parte: cada uno en su lado
    if (x > 165 && x < 195) return false;
    return yo.tipo === "ella" ? x <= 165 : x >= 195;
  }
  return true;
};

// ---- Hilos (enemigos pequeños) ----
function surgirHilos(n, lado){
  for (let i = 0; i < n; i++){
    const x = lado === "ella" ? 40+Math.random()*110 : lado === "el" ? 210+Math.random()*110 : 40+Math.random()*280;
    OBJ["z"+(idF++)] = { x:x, y:250, vida:20, max:20, zona:"tierra", e:"hilo", lado:lado, t:T(),
      dir:{ x:0, y:0 }, pego:[], charco:0, borra:0, ult:0 };
  }
}
function hilosFuera(){ Object.keys(OBJ).forEach(k => { if (OBJ[k].e === "hilo") OBJ[k].vida = 0; }); }
function pensarHilos(t, dt){
  const vivos = [ella, el].filter(p => p.zona === "tierra");
  Object.keys(OBJ).filter(k => OBJ[k].e === "hilo" && !OBJ[k].borra).forEach(k => {
    const m = OBJ[k];
    if (activo("jaula") && jaula.obj === m) return;
    const fijo = m.lado ? vivos.find(p => (p === ella ? "ella" : "el") === m.lado) : null;
    const p = fijo || vivos.slice().sort((a, b) => Math.hypot(a.x-m.x, a.y-m.y) - Math.hypot(b.x-m.x, b.y-m.y))[0];
    if (!p) return;
    const dx = p.x-m.x, dy = p.y-m.y, d = Math.hypot(dx, dy) || 1;
    if (d > 16){
      m.x = Math.max(20, Math.min(340, m.x + dx/d*45*dt));
      m.y = Math.max(230, Math.min(610, m.y + dy/d*45*dt));
    } else if (t - m.ult > 1){ herir(p, 5); m.ult = t; }
  });
}

// ---- Efectos que se aplican en cada teléfono ----
function empujar(){
  yo.emp = { t0:T(), dir: yo.tipo === "ella" ? -1 : 1 };
  if (!conn) otro.emp = { t0:T(), dir: -yo.emp.dir };
}
function cambioLocal(n){
  if (n === 1) aviso("¡Abstand! Manténganse juntos 🧵");
  if (n === 2){
    aviso("El camino se parte: ¡activen las palancas a la vez!");
    yo.x = yo.tipo === "ella" ? 80 : 280; yo.y = 450; destino = null;
    if (!conn){ otro.x = 280; otro.y = 450; }
  }
  if (n === 3) aviso("¡Usen el escudo en el momento justo! 🛡️");
  if (n === 4) aviso("¡Su núcleo está expuesto! Ataquen juntos 💥");
  if (n === 5 && !ST.fin){
    ST.fin = true;
    recuerdos.push("Fragmento de conexión: juntos vencieron a Abstand");
    btnRec.textContent = "📝 " + recuerdos.length; btnRec.style.display = "block";
    aviso("¡Se mantuvieron unidos! ✨ Fragmento de conexión");
  }
}

// ---- Cerebro del jefe (solo el anfitrión) ----
function irFase(n){
  ST.fase = n; ST.sub = "calma"; ST.ts0 = T(); ST.prog = 0; ST.ronda = 0; ST.hold = 0; ST.onda0 = -99;
  if (n === 4) ST.hp = 150;
  if (n !== 2) hilosFuera();
  cambioLocal(n);
}
function castigo(){
  ST.S = 0.5; ST.sinEscudo = T()+4; aviso("¡Abstand recupera energía!");
  if (ST.fase === 4) ST.hp = Math.min(150, ST.hp+20); else ST.prog = Math.max(0, ST.prog-1);
  surgirHilos(2, null);
}
function golpeTijera(d){
  const ok = ST.fase === 1 ? d <= 130 : (activo("escudo") && d <= CFG.cerca+40);
  ST.st0 = T(); ST.sok = ok;
  if (ok) ST.prog++;
  else { herir(ella, 12); herir(el, 12); ST.S = Math.min(1, ST.S+0.3); }
  if (ST.prog >= (ST.fase === 1 ? 4 : 3)) irFase(ST.fase+1);
}
function pensarJefe(t, dt){
  const d = distP();
  if (ST.fase === 0){
    const listos = yo.zona === "tierra" && (!conn || (ella.zona === "tierra" && el.zona === "tierra"));
    ST.tIni = listos ? ST.tIni+dt : 0;
    if (ST.tIni > 2.5) irFase(1);
    return;
  }
  if (ST.fase === 5) return;
  if (ST.fase !== 2){
    ST.S = Math.max(0, Math.min(1, ST.S + (d > 150 ? 0.12 : d < 90 ? -0.3 : 0)*dt));
    if (ST.S >= 1) castigo();
  }
  const ts = t - ST.ts0;
  if (ST.fase === 1 || ST.fase === 3){
    if (ST.sub === "calma" && ts > 1.5){ ST.onda0 = t; ST.pid++; ST.sub = "aviso"; ST.ts0 = t; }
    else if (ST.sub === "aviso" && ts > (ST.fase === 1 ? 4 : 5.5)){ golpeTijera(d); if (ST.fase < 5) { ST.sub = "calma"; ST.ts0 = t; } }
  }
  if (ST.fase === 2){
    const pl = PLATS[Math.min(ST.ronda, 2)];
    const okL = Math.hypot(ella.x-pl[0][0], ella.y-pl[0][1]) < 22;
    const okR = Math.hypot(el.x-pl[1][0], el.y-pl[1][1]) < 22;
    const ambas = conn ? (okL && okR) : okL;
    ST.hold = ambas ? Math.min(3, ST.hold+dt) : Math.max(0, ST.hold-dt*2);
    if (ST.hold >= 3){
      ST.hold = 0; ST.ronda++;
      if (ST.ronda >= 3) irFase(3); else surgirHilos(2, ST.ronda === 1 ? "el" : "ella");
    }
  }
  if (ST.fase === 4){
    if (ts > 8){ ST.onda0 = t; ST.pid++; ST.ts0 = t; }
    const ok = conn ? (ST.atkYo && ST.atkOtro && Math.abs(ST.atkYo-ST.atkOtro) < 1.2) : ST.atkYo;
    if (ok){
      if (d <= 110){
        ST.hp -= 38; ST.st0 = t; ST.sok = true;
        if (ST.hp <= 0) irFase(5);
      } else aviso("¡Tienen que estar juntos!");
      ST.atkYo = ST.atkOtro = 0;
    }
  }
}

// ---- Conexión: el anfitrión manda el estado del jefe ----
function aplicarAbs(d){
  const t = T();
  if (d.f !== ST.fase){ ST.fase = d.f; cambioLocal(d.f); }
  ST.sub = d.sub; ST.ts0 = t-d.ts; ST.prog = d.p; ST.hp = d.hp; ST.S = d.S;
  ST.onda0 = d.on >= 0 ? t-d.on : -99; ST.pid = d.pid;
  ST.st0 = d.st >= 0 ? t-d.st : -99; ST.sok = d.so;
  ST.sinEscudo = t+d.sh; ST.ronda = d.r; ST.hold = d.hd;
}
const configurarB6 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "abs") aplicarAbs(d);
    else if (d.k === "atk") ST.atkOtro = T();
    else f(d);
  });
  configurarB6();
};

// Abstand puede bloquear el escudo unos segundos
const usarB6 = usar;
usar = function(n, obj){
  if (n === "escudo" && yo.zona === "tierra" && T() < ST.sinEscudo){ aviso("Abstand bloquea el escudo 🧵"); return; }
  usarB6(n, obj);
};
// ===== NIVEL 2 · Bloque 6 (parte 2): dibujo, botones y bucle =====
function dibujarAbstand(t){
  const x = BOSS.x, y = BOSS.y + 6*Math.sin(t*1.5);
  ctx.save();
  ctx.strokeStyle = "rgba(205,205,215,.55)"; ctx.lineWidth = 1.5;
  for (let i = -7; i <= 7; i++){
    ctx.beginPath(); ctx.moveTo(x+i*4, y-75);
    ctx.quadraticCurveTo(x+i*9+Math.sin(t*2+i)*4, y, x+i*2, y+70); ctx.stroke();
  }
  const abre = ST.sub === "aviso" ? 0.7+0.3*Math.sin(t*10) : 0.25;
  [-1, 1].forEach(sd => {
    const ex = x+sd*75, ey = y+40+Math.sin(t*2+sd)*6;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x+sd*10, y-15); ctx.quadraticCurveTo(x+sd*45, y-35, ex, ey); ctx.stroke();
    ctx.lineWidth = 3;                       // tijeras
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex+sd*22*Math.cos(abre), ey+22*Math.sin(abre)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex+sd*22*Math.cos(abre), ey-22*Math.sin(abre)); ctx.stroke();
  });
  circulo(x, y-5, 11, ST.fase === 4 ? "rgba(255,210,90,.85)" : "rgba(60,60,80,.8)");
  if (ST.fase === 4) circulo(x, y-5, 18+3*Math.sin(t*6), "rgba(255,210,90,.25)");
  ctx.restore();
}
function hilo(m, t){
  ctx.save(); ctx.globalAlpha = m.borra ? Math.max(0, 1-(t-m.borra)) : 1;
  circulo(m.x, m.y, 9, "#2a2633");
  ctx.strokeStyle = "rgba(205,205,215,.6)"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++){ ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x-6+i*6, m.y-18+Math.sin(t*6+i)*3); ctx.stroke(); }
  circulo(m.x-3, m.y-1, 1.5, "#e7c6ff"); circulo(m.x+3, m.y-1, 1.5, "#e7c6ff");
  ctx.restore(); barraVida(m, m.max);
}
function dibujarTierra(){
  const t = T();
  rect(0, 0, 360, 640, "#150f0a"); rect(70, 0, 220, 640, "#5a4630");
  for (let y = 20; y < 640; y += 70){ rect(20, y, 6, 30, "#3a2a1a"); rect(334, y, 6, 30, "#3a2a1a"); }
  for (let i = 0; i < 8; i++) circulo(12+(i%2)*336, 60+i*80, 22, "#1f3a22");
  if (ST.fase === 2){
    rect(165, 230, 30, 380, "#030303");
    const pl = PLATS[Math.min(ST.ronda, 2)];
    [[pl[0], "#6b7fd6"], [pl[1], "#ff8fa8"]].forEach(([p, col]) => {
      circulo(p[0], p[1], 20, "#222"); circulo(p[0], p[1], 15, col);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath();
      ctx.arc(p[0], p[1], 20, -1.57, -1.57+6.28*ST.hold/3); ctx.stroke();
    });
  } else if (ST.fase >= 3){
    ctx.strokeStyle = "rgba(205,205,215,.25)"; ctx.lineWidth = 1.5;
    for (let y = 250; y < 600; y += 60){ ctx.beginPath(); ctx.moveTo(165, y); ctx.lineTo(195, y+10); ctx.stroke(); }
  }
  monstruos().forEach(m => { if (m.e === "hilo") hilo(m, t); });
  dibujarAbstand(t);
  if (ST.onda0 > 0 && t-ST.onda0 < 1.8){
    ctx.strokeStyle = "rgba(255,143,168," + (1-(t-ST.onda0)/1.8) + ")"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(BOSS.x, BOSS.y, (t-ST.onda0)*320, 0, 6.3); ctx.stroke();
  }
  if (ella.zona === "tierra" && el.zona === "tierra"){        // el hilo que los une
    ctx.strokeStyle = "rgba(255," + Math.round(143-110*ST.S) + "," + Math.round(168-120*ST.S) + ",.85)";
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ella.x, ella.y); ctx.lineTo(el.x, el.y); ctx.stroke();
  }
}
const escenarioB6 = escenario;
escenario = function(){ if (yo.zona === "tierra") dibujarTierra(); else escenarioB6(); };

// Botón de ataque coordinado (fase 4)
const btnAtk = document.createElement("button");
btnAtk.textContent = "ATAQUE JUNTOS";
btnAtk.style.cssText = "position:fixed;bottom:90px;right:14px;font-size:17px;padding:14px 18px;display:none;background:#c0852b;color:#fff";
document.body.appendChild(btnAtk);
btnAtk.onclick = () => {
  if (T() < ST.atkCd) return;
  ST.atkCd = T()+2;
  if (esJefe()) ST.atkYo = T(); else enviar({ ev:"n2", k:"atk" });
};

// Atajos temporales
const atajo7 = document.createElement("button");
atajo7.textContent = "Ir al jefe";
atajo7.style.cssText = "position:fixed;top:252px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo7.onclick = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } entrarTierra(); };
const atajo8 = document.createElement("button");
atajo8.textContent = "Saltar fase";
atajo8.style.cssText = "position:fixed;top:288px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo8.onclick = () => irFase(Math.min(5, ST.fase+1));
document.body.appendChild(atajo7); document.body.appendChild(atajo8);

function entrarTierra(){
  ir("tierra", yo.tipo === "ella" ? 150 : 210, 570);
  if (!conn){ otro.zona = "tierra"; otro.x = 210; otro.y = 570; }
}

let antes15 = T(), envio15 = 0, avisoTop = 0;
function bucle15(){
  requestAnimationFrame(bucle15);
  const t = T(), dt = Math.min(t-antes15, 0.1); antes15 = t;
  if (!libre) return;
  atajo7.style.display = yo.zona === "fuera" ? "block" : "none";
  if (yo.zona === "calle" && yo.y <= 66 && yo.x >= 100 && yo.x <= 260){ entrarTierra(); return; }
  if (yo.zona !== "tierra"){ btnAtk.style.display = "none"; atajo8.style.display = "none"; return; }
  if (yo.y >= 606){ ir("calle", 180, 110); return; }
  atajo8.style.display = esJefe() ? "block" : "none";
  btnAtk.style.display = ST.fase === 4 ? "block" : "none";

  // En modo prueba la pareja es una compañera que te sigue
  if (!conn){
    otro.zona = "tierra";
    let tx = Math.min(335, yo.x+40), ty = yo.y;
    if (ST.fase === 2){ const pl = PLATS[Math.min(ST.ronda, 2)]; tx = pl[1][0]; ty = pl[1][1]; }
    const dx = tx-otro.x, dy = ty-otro.y, dd = Math.hypot(dx, dy);
    if (dd > 2){ const v = Math.min(dd, 90*dt); otro.x += dx/dd*v; otro.y += dy/dd*v; }
  }
  // Ondas que empujan en direcciones opuestas
  if (ST.fase !== 2 && ST.onda0 > 0 && ST.pid > ST.pidHecho && t-ST.onda0 < 2.6){
    if (Math.hypot(yo.x-BOSS.x, yo.y-BOSS.y) <= (t-ST.onda0)*320){ ST.pidHecho = ST.pid; empujar(); }
  }
  [yo, otro].forEach(p => {
    if (!p.emp) return;
    if (t-p.emp.t0 > 0.4){ p.emp = null; return; }
    const nx = p.x + p.emp.dir*220*dt;
    if (p === yo ? pasable(nx, p.y) : (nx > 20 && nx < 340)) p.x = nx;
  });

  if (esJefe()){
    pensarJefe(t, dt); pensarHilos(t, dt);
    if (conn && conn.open && t-envio15 > 0.1){
      envio15 = t;
      enviar({ ev:"n2", k:"abs", f:ST.fase, sub:ST.sub, ts:t-ST.ts0, p:ST.prog, hp:ST.hp, S:ST.S,
        on:ST.onda0 > 0 ? t-ST.onda0 : -1, pid:ST.pid, st:ST.st0 > 0 ? t-ST.st0 : -1, so:ST.sok,
        sh:Math.max(0, ST.sinEscudo-t), r:ST.ronda, hd:ST.hold });
    }
  }

  // Pantalla: indicadores y mensajes
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  rect(0, 0, 360, 40, "#150f0a");
  ctx.textAlign = "center"; ctx.fillStyle = "#ffeaa0"; ctx.font = "bold 13px sans-serif";
  ctx.fillText("Abstand · Fase " + Math.max(1, Math.min(4, ST.fase)) + "/4", 180, 14);
  rect(60, 20, 240, 8, "#000"); rect(61, 21, 238*ST.S, 6, ST.S > 0.7 ? "#ff4d5e" : "#ff8fa8");
  ctx.fillStyle = "#ddd"; ctx.font = "10px sans-serif"; ctx.fillText("Separación", 180, 37);
  if (ST.fase === 4){ rect(60, 44, 240, 8, "#000"); rect(61, 45, 238*Math.max(0, ST.hp)/150, 6, "#ffd25a"); }
  const ts = t-ST.ts0;
  let msg = "";
  if (ST.fase === 0) msg = "Algo se acerca...";
  else if (ST.fase === 1) msg = ST.sub === "aviso" ? "¡Júntense! " + Math.max(0, Math.ceil(4-ts)) : "Fase 1: juntos " + ST.prog + "/4";
  else if (ST.fase === 2) msg = "Palancas a la vez: " + ST.ronda + "/3";
  else if (ST.fase === 3) msg = ST.sub === "aviso" && ts >= 3 ? (Math.floor(t*6)%2 ? "¡ESCUDO! 🛡️" : "¡ESCUDO!") : "Fase 3: cortes evitados " + ST.prog + "/3";
  else if (ST.fase === 4) msg = "¡Ataquen juntos!";
  else if (ST.fase === 5) msg = "¡Juntos lo lograron!";
  ctx.fillStyle = "#fff"; ctx.font = "bold 18px sans-serif"; ctx.fillText(msg, 180, 78);
  if (t-ST.st0 < 0.5){
    ctx.fillStyle = ST.sok ? "rgba(110,231,135,.22)" : "rgba(255,60,80,.3)"; ctx.fillRect(0, 0, 360, 640);
  }
  ctx.restore();
  if (ST.fase === 5 && yo.y <= 240 && t > avisoTop){ aviso("La casa de la tía Celina viene en el próximo bloque ✨"); avisoTop = t+5; }
}
bucle15();
