// ===== NIVEL 2 · Bloque 1: casa de mamá y hamaca =====
const recuerdos = [];
const H = { prog:0, ok:0, nota:null, noSit:0 };
let antes9 = T();

// Level 1 ahora termina en la calle frente a la casa de mamá
const cambiarZona9 = cambiarZona;
cambiarZona = function(p, z){
  if (z === "camino") z = "frente";
  cambiarZona9(p, z);
  p.sentado = false; p.hold = false;
};
function ir(z, x, y){
  cambiarZona(yo, z); yo.x = x; yo.y = y; destino = null;
  enviar({ ev:"zona", z:z });
}

// ---- Por dónde se puede caminar ----
const pasable9 = pasable;
pasable = function(x, y){
  const z = yo.zona;
  if (z === "frente"){
    if (x >= 150 && x <= 210 && y >= 380 && y <= 470) return true;   // escalera
    if (x >= 10 && x <= 350 && y >= 470 && y <= 610) return true;    // calle
    return x >= 10 && x <= 80 && y >= 30 && y <= 470;                // calle hacia los Volkswagen
  }
  if (z === "porche"){
    if (x < 24 || x > 336 || y < 272 || y > 592) return false;
    if (x > 296 && !(y > 380 && y < 440)) return false;              // media pared (con puerta)
    return Math.hypot(x-60, y-330) >= 30 && Math.hypot(x-150, y-370) >= 34;
  }
  if (z === "hamaca"){
    if (x < 20 || x > 340 || y < 60 || y > 605) return false;
    if (Math.hypot(x-70, y-230) < 24 || Math.hypot(x-250, y-230) < 24) return false;
    return !(Math.abs(x-160) < 60 && Math.abs(y-236) < 12);
  }
  if (z === "vw") return x >= 10 && x <= 350 && y >= 60 && y <= 610;
  return pasable9(x, y);
};

// ---- Hamaca ----
function sentar(v){
  yo.sentado = v; yo.hold = false; destino = null;
  if (v){ yo.x = yo.tipo === "ella" ? 140 : 180; yo.y = 236; }
  else { yo.x = 160; yo.y = 290; H.noSit = T() + 1.5; }
  enviar({ ev:"n2", k:"sit", v:v });
}
function iniciarMecer(){
  H.ok = T();
  H.nota = Object.assign({ t0:T()+3 }, H.nota || {});
  H.hojas = [];
  for (let i = 0; i < 30; i++) H.hojas.push({ x:30+Math.random()*300, t0:T()+Math.random()*6, v:30+Math.random()*40 });
}
function tomarNota(propia){
  if (H.nota && H.nota.tomada) return;
  H.nota = Object.assign(H.nota || { t0:0 }, { tomada:true });
  recuerdos.push("«Siempre estaré aquí para escucharte, incluso cuando no encuentres las palabras»");
  btnRec.textContent = "📝 " + recuerdos.length; btnRec.style.display = "block";
  aviso("Recuerdo guardado 📝");
  if (propia) enviar({ ev:"n2", k:"nota" });
}
addEventListener("pointerdown", e => {
  if (e.target !== c || yo.zona !== "hamaca" || !H.nota || H.nota.tomada || T() < H.nota.t0 + 2.5) return;
  const x = (e.clientX-ox)/s, y = (e.clientY-oy)/s;
  if (Math.hypot(x-160, y-300) < 32) tomarNota(true);
}, true);

// ---- Botones y panel de recuerdos ----
const estiloB = "position:fixed;bottom:16px;font-size:18px;padding:14px 20px;display:none;touch-action:none;user-select:none;";
const btnMecer = document.createElement("button");
btnMecer.textContent = "MECER"; btnMecer.style.cssText = estiloB + "left:20px;background:#7a4fb5";
const btnBajar = document.createElement("button");
btnBajar.textContent = "Bajar"; btnBajar.style.cssText = estiloB + "right:20px;background:#3a2a55";
const btnRec = document.createElement("button");
btnRec.style.cssText = "position:fixed;top:72px;right:10px;font-size:15px;padding:6px 10px;display:none";
const panelRec = document.createElement("div");
panelRec.style.cssText = "position:fixed;left:16px;right:16px;top:110px;padding:14px;border-radius:12px;background:#140a28f5;border:2px solid #c9a6ff;display:none;white-space:pre-line;z-index:20";
[btnMecer, btnBajar, btnRec, panelRec].forEach(b => document.body.appendChild(b));
const soltar = () => { if (yo.hold){ yo.hold = false; enviar({ ev:"n2", k:"hold", v:false }); } };
btnMecer.onpointerdown = e => { e.preventDefault(); yo.hold = true; enviar({ ev:"n2", k:"hold", v:true }); };
["onpointerup","onpointerleave","onpointercancel"].forEach(ev => btnMecer[ev] = soltar);
btnMecer.oncontextmenu = e => e.preventDefault();
btnBajar.onclick = () => sentar(false);
btnRec.onclick = () => {
  panelRec.textContent = recuerdos.join("\n\n");
  panelRec.style.display = panelRec.style.display === "none" ? "block" : "none";
};

// Conexión: sentarse, mecer y nota
const configurar9 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "sit"){ otro.sentado = d.v; if (!d.v) otro.hold = false; }
    else if (d.k === "hold") otro.hold = d.v;
    else if (d.k === "nota") tomarNota(false);
  });
  configurar9();
};

// ---- Dibujo de los escenarios ----
function rect(x, y, w, h, color){ ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function dibujarFrente(){
  rect(0, 0, 360, 640, "#0e1424");
  rect(10, 470, 340, 140, "#3a3550"); rect(10, 30, 70, 440, "#3a3550");
  rect(100, 40, 250, 340, "#c9b8a0");
  rect(130, 90, 60, 50, "#2a3a55"); rect(240, 90, 60, 50, "#2a3a55"); rect(190, 200, 44, 100, "#4a3020");
  rect(100, 380, 250, 14, "#8a7a6a");
  rect(100, 400, 48, 40, "#2f5a36"); rect(212, 400, 48, 40, "#2f5a36");
  for (let i = 0; i < 5; i++){ circulo(108+i*9, 415, 3, "#f48fb1"); circulo(220+i*9, 415, 3, "#ffd25a"); }
  for (let y = 390; y < 470; y += 14) rect(150, y, 60, 4, "#b8a894");
}
function dibujarPorche(){
  rect(0, 0, 360, 640, "#1a1420");
  rect(0, 0, 360, 270, "#cdbba0");
  rect(40, 70, 70, 80, "#2a3a55"); rect(250, 70, 70, 80, "#2a3a55"); rect(150, 60, 60, 140, "#4a3020");
  rect(0, 270, 360, 330, "#8a7a6a");
  rect(300, 270, 60, 120, "#b8a894"); rect(300, 440, 60, 150, "#b8a894");
  rect(300, 380, 60, 60, "#4a3020");
  for (let i = 0; i < 3; i++) rect(322+i*10, 386, 4, 48, "#2a1a10");
  rect(40, 320, 40, 30, "#6b4a2a"); circulo(60, 322, 28, "#2f5a36"); circulo(52, 316, 5, "#f48fb1");
  circulo(150, 370, 22, "#c8a165"); circulo(112, 392, 12, "#b8904f"); circulo(190, 350, 12, "#b8904f");
  rect(150, 585, 60, 15, "#b8a894");
}
function dibujarHamaca(t){
  const amp = H.ok ? Math.min(1, (t-H.ok)/6) : 0, sac = amp*3*Math.sin(t*9);
  rect(0, 0, 360, 640, "#102418"); rect(20, 60, 320, 545, "#3d2f22");
  rect(280, 56, 60, 8, "#b8a894"); rect(40, 598, 60, 10, "#4a3020");
  for (let i = 0; i < 14; i++) circulo(40+(i*37)%90, 390+Math.floor(i/3)*38, 5, i%2 ? "#f48fb1" : "#ffd25a");
  for (let i = 0; i < 5; i++) circulo(40+i*22, 560, 14, "#1f4d2b");
  circulo(70, 230, 14, "#5b3b2a"); circulo(250, 230, 14, "#5b3b2a");
  const dy = amp*18*Math.sin(t*(2+4*amp));
  ctx.fillStyle = "#7a4fb5"; ctx.beginPath(); ctx.ellipse(160, 236+dy*0.4, 56, 12, 0, 0, 6.3); ctx.fill();
  return { amp, sac, dy };
}
function dibujarVW(){
  rect(0, 0, 360, 640, "#0f1218");
  for (let i = 0; i < 6; i++) rect(30+(i%3)*110, 140+Math.floor(i/3)*140, 80, 44, "#2a2f3a");
  ctx.fillStyle = "#c9a6ff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Cementerio de Volkswagen", 180, 100);
  ctx.fillText("(próximo bloque)", 180, 122);
}

// ---- Botón temporal para probar ----
const atajo3 = document.createElement("button");
atajo3.textContent = "Ir al Nivel 2";
atajo3.style.cssText = "position:fixed;top:108px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo3.onclick = () => ir("frente", 180, 560);
document.body.appendChild(atajo3);

const ZONAS = ["frente", "porche", "hamaca", "vw"];
function bucle9(){
  requestAnimationFrame(bucle9);
  const t = T(), dt = Math.min(t-antes9, 0.1); antes9 = t;
  if (!libre) return;
  atajo3.style.display = yo.zona === "fuera" ? "block" : "none";
  const z = yo.zona;
  if (!ZONAS.includes(z)){
    [btnMecer, btnBajar].forEach(b => b.style.display = "none");
    return;
  }
  barraBtn.style.display = "none";
  // Puertas
  if (z === "frente"){
    if (yo.x >= 150 && yo.x <= 210 && yo.y <= 392) return ir("porche", 180, 560);
    if (yo.x <= 80 && yo.y <= 36) return ir("vw", 45, 590);
  } else if (z === "porche"){
    if (yo.y >= 588 && yo.x >= 150 && yo.x <= 210) return ir("frente", 180, 420);
    if (yo.x >= 328 && yo.y > 380 && yo.y < 440) return ir("hamaca", 300, 100);
  } else if (z === "hamaca"){
    if (yo.y <= 64 && yo.x >= 280) return ir("porche", 270, 410);
    if (yo.y >= 600 && yo.x <= 110) return ir("frente", 330, 540);
    if (!yo.sentado && t > H.noSit && Math.hypot(yo.x-160, yo.y-236) < 40) sentar(true);
  } else if (yo.y >= 606) return ir("frente", 45, 60);

  // Mecer: los dos sentados y presionando a la vez 4 s
  const juntos2 = yo.sentado && (!conn || otro.sentado);
  const ambosHold = yo.hold && (!conn || otro.hold);
  if (z === "hamaca" && juntos2 && !H.ok){
    H.prog = ambosHold ? Math.min(4, H.prog+dt) : Math.max(0, H.prog-dt*2);
    if (H.prog >= 4) iniciarMecer();
  }
  btnMecer.style.display = z === "hamaca" && juntos2 && !H.ok ? "block" : "none";
  btnBajar.style.display = z === "hamaca" && yo.sentado ? "block" : "none";

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  let mov = { amp:0, sac:0, dy:0 };
  if (z === "frente") dibujarFrente();
  else if (z === "porche") dibujarPorche();
  else if (z === "hamaca") mov = dibujarHamaca(t);
  else dibujarVW();

  [ella, el].sort((a, b) => a.y-b.y).forEach(p => {
    if (p.zona !== z) return;
    const sube = p.sentado ? mov.dy*0.4 : 0;
    ctx.save(); ctx.translate(0, sube);
    persona(p, t); barraVida(p, CFG.vida);
    ctx.restore();
  });

  if (z === "hamaca"){
    // copas de los árboles (se sacuden) y hojas
    circulo(70+mov.sac, 215, 48, "rgba(31,77,43,.75)");
    circulo(250-mov.sac, 215, 48, "rgba(31,77,43,.75)");
    if (H.ok) (H.hojas || []).forEach(h => {
      if (t < h.t0) return;
      const y = 120 + ((t-h.t0)*h.v) % 520;
      circulo(h.x+Math.sin(y/20)*10, y, 4, "#6aa84f");
    });
    if (H.nota && !H.nota.tomada && t >= H.nota.t0){
      const k = Math.min(1, (t-H.nota.t0)/2.5);
      rect(150, 110+190*k, 20, 14, "#fff3b0");
      ctx.fillStyle = "#5b3b5e"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("✉", 160, 121+190*k);
    }
    if (juntos2 && !H.ok){
      rect(80, 590, 200, 10, "#000"); rect(81, 591, 198*H.prog/4, 8, "#c9a6ff");
    }
  }
  ctx.restore();
}
bucle9();
