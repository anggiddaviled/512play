// ===== NIVEL 2 · Bloque 7 (parte 2): minijuego de la moto roja =====
const LMOTO = 24000;                              // largo del recorrido (unos 3 minutos)
let sem2 = 777;
const rnd2 = () => (sem2 = (sem2*1103515245 + 12345) % 2147483648) / 2147483648;
const curva = z => 45*Math.sin(z/700) + 25*Math.sin(z/290+1);
const OBS = [];
for (let zz = 900; zz < LMOTO-500; zz += 220+rnd2()*140){
  const r = rnd2();
  if (r < 0.3) OBS.push({ z:zz, tipo:"hueco", u:(rnd2()*2-1)*55, r:16, hit:false });
  else if (r < 0.65) OBS.push({ z:zz, tipo:"piedra", u:(rnd2()*2-1)*60, r:12, hit:false });
  else OBS.push({ z:zz, tipo:"bache", u:0, r:999, hit:false });      // desnivel: hay que frenar
}
const MV = { f:"espera", z:0, X:0, v:0, B:100, steer:0, sv:0, t0:0, tCh:-9, taps:{ ella:0, el:0 },
  inv:0, tSnap:0, fin0:0, ini:false, sal:false, envio:0, envioDir:0 };
const inp = { acel:false, fren:false, izq:false, der:false };
let tilt = 0, permisoPedido = false;
addEventListener("deviceorientation", e => { if (e.gamma !== null) tilt = e.gamma; });
const steerLocal = () => ((inp.izq ? -1 : 0) + (inp.der ? 1 : 0)) ||
  (Math.abs(tilt) < 4 ? 0 : Math.max(-1, Math.min(1, tilt/25)));
function pedirPermiso(){
  if (permisoPedido) return; permisoPedido = true;
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function")
    DeviceOrientationEvent.requestPermission().catch(() => {});
}

// ---- Botones ----
const grpIzq = document.createElement("div"), grpDer = document.createElement("div");
const baseG = "position:fixed;bottom:14px;display:none;gap:10px;z-index:15;";
grpIzq.style.cssText = baseG + "left:14px"; grpDer.style.cssText = baseG + "right:14px";
document.body.appendChild(grpIzq); document.body.appendChild(grpDer);
function btnHold(txt, key, color, grupo){
  const b = document.createElement("button");
  b.textContent = txt;
  b.style.cssText = "font-size:20px;padding:20px 22px;touch-action:none;user-select:none;color:#fff;background:" + color;
  b.onpointerdown = e => { e.preventDefault(); inp[key] = true; pedirPermiso(); };
  ["onpointerup", "onpointerleave", "onpointercancel"].forEach(ev => b[ev] = () => { inp[key] = false; });
  b.oncontextmenu = e => e.preventDefault();
  grupo.appendChild(b);
}
btnHold("◀", "izq", "#3a2a55", grpIzq); btnHold("▶", "der", "#3a2a55", grpIzq);
btnHold("FRENAR", "fren", "#b3261e", grpDer); btnHold("ACELERAR", "acel", "#2e7d32", grpDer);
const btnLev = document.createElement("button");
btnLev.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);font-size:20px;padding:16px 22px;display:none;background:#c0852b;color:#fff;z-index:16";
document.body.appendChild(btnLev);
btnLev.onclick = () => {
  if (MV.f !== "caida") return;
  if (esJefe()) MV.taps[yo.tipo]++; else enviar({ ev:"n2", k:"mtap" });
};

// ---- Simulación (la hace el anfitrión) ----
function reiniciarMoto(t){
  MV.f = "espera"; MV.z = 0; MV.X = curva(0); MV.v = 0; MV.B = 100; MV.taps = { ella:0, el:0 };
  MV.t0 = t; MV.inv = 0; MV.sal = false; OBS.forEach(o => o.hit = false);
}
function simular(t, dt){
  if (MV.f === "espera"){
    if (conn && !(ella.zona === "moto" && el.zona === "moto")) MV.t0 = t;
    else if (t > MV.t0+3.5) MV.f = "conduce";
    return;
  }
  if (MV.f === "fin") return;
  if (MV.f === "caida"){
    const listo = conn ? (MV.taps.ella >= 5 && MV.taps.el >= 5) : (MV.taps.ella >= 5);
    if (listo){ MV.f = "conduce"; MV.B = 50; MV.inv = t+1.5; MV.taps = { ella:0, el:0 }; }
    return;
  }
  if (inp.fren) MV.v = Math.max(0, MV.v-200*dt);
  else if (inp.acel) MV.v = Math.min(260, MV.v+90*dt);
  else MV.v = Math.max(0, MV.v-30*dt);
  const wob = t-MV.tCh < 1 ? 0.5*Math.sin(t*18) : 0;
  MV.sv = Math.max(-1, Math.min(1, (conn ? MV.steer : steerLocal()) + wob));
  MV.X += MV.sv*140*dt; MV.z += MV.v*dt;
  const u = MV.X - curva(MV.z);
  if (Math.abs(u) > 80){ MV.v *= (1-1.2*dt); MV.B -= 15*dt; }
  else if (t-MV.tCh > 3) MV.B = Math.min(100, MV.B+4*dt);
  if (t > MV.inv) OBS.forEach(o => {
    if (o.hit || Math.abs(o.z-MV.z) > 14) return;
    const choca = o.tipo === "bache" ? MV.v > 130 : Math.abs(u-o.u) < o.r+10;
    if (choca){ o.hit = true; MV.B -= 25; MV.v *= 0.4; MV.tCh = t; }       // golpe: pierden velocidad y se tambalean
  });
  if (MV.B <= 0){ MV.f = "caida"; MV.v = 0; MV.B = 0; MV.taps = { ella:0, el:0 }; }   // demasiados golpes: se caen
  if (MV.z >= LMOTO){ MV.f = "fin"; MV.fin0 = t; }
}

// ---- Conexión ----
const configurarB10 = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev !== "n2") return f(d);
    if (d.k === "moto"){
      MV.f = d.f; MV.z = d.z; MV.X = d.X; MV.v = d.v; MV.B = d.B; MV.sv = d.s;
      MV.tSnap = T(); MV.tCh = T()-d.tc; MV.taps = { ella:d.ta, el:d.tb };
    } else if (d.k === "mdir") MV.steer = d.s;
    else if (d.k === "mtap"){ if (MV.f === "caida") MV.taps.el++; }
    else f(d);
  });
  configurarB10();
};

// ---- Dibujo ----
function dibujarMoto(t){
  const jefe = esJefe(), dts = jefe ? 0 : Math.min(0.2, t-MV.tSnap);
  const z = MV.z + (jefe ? 0 : MV.v*dts);
  const sv = jefe ? MV.sv : steerLocal();
  const u = (MV.X + (jefe ? 0 : sv*140*dts)) - curva(z);
  rect(0, 0, 360, 640, "#12201a");
  for (let y = 0; y < 640; y += 10){
    const zy = z + (520-y)*1.2, xc = 180 + curva(zy) - curva(z);
    rect(xc-80, y, 160, 11, "#3a3a42");
    rect(xc-83, y, 3, 11, "#e8e8e8"); rect(xc+80, y, 3, 11, "#e8e8e8");
    if (Math.floor(zy/70)%2 === 0) rect(xc-2, y, 4, 11, "#ffd25a");
  }
  OBS.forEach(o => {
    const y = 520 - (o.z-z)/1.2;
    if (y < -30 || y > 670) return;
    const xc = 180 + curva(o.z) - curva(z);
    if (o.tipo === "bache"){ rect(xc-80, y-6, 160, 12, "#8a6a3a"); rect(xc-80, y-6, 160, 3, "#b08a4a"); }
    else if (o.tipo === "hueco") circulo(xc+o.u, y, o.r, "#07070a");
    else { circulo(xc+o.u, y, o.r, "#6a6a74"); circulo(xc+o.u-3, y-3, 4, "#8a8a94"); }
  });
  const wob = t-MV.tCh < 1 ? 0.25*Math.sin(t*18) : 0;
  ctx.save(); ctx.translate(180+u, 520); ctx.rotate(MV.f === "caida" ? 1.4 : wob + sv*0.25);
  ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.ellipse(0, 0, 9, 24, 0, 0, 6.3); ctx.fill();
  circulo(0, -22, 5, "#111"); circulo(0, 22, 5, "#111");
  circulo(0, -4, 7, "#7b1e3a"); circulo(0, 8, 7, "#1b1b1f");              // ella y él
  ctx.restore();
  rect(40, 14, 280, 8, "#000"); rect(41, 15, 278*Math.min(1, z/LMOTO), 6, "#c9a6ff");
  rect(40, 28, 280, 8, "#000"); rect(41, 29, 278*Math.max(0, MV.B)/100, 6, MV.B < 35 ? "#ff4d5e" : "#6ee787");
  ctx.fillStyle = "#ddd"; ctx.font = "10px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Hacia la casa de la abuela · Equilibrio", 180, 48);
}

let antes18 = T();
function bucle18(){
  requestAnimationFrame(bucle18);
  const t = T(), dt = Math.min(t-antes18, 0.1); antes18 = t;
  if (!libre) return;
  atajo11.style.display = yo.zona === "fuera" ? "block" : "none";
  if (yo.zona !== "moto"){ grpIzq.style.display = grpDer.style.display = btnLev.style.display = "none"; MV.ini = false; return; }
  if (!MV.ini){ MV.ini = true; reiniciarMoto(t); }
  barraBtn.style.display = "none";
  const ella1 = !conn || yo.tipo === "ella", el1 = !conn || yo.tipo === "el";
  grpDer.style.display = ella1 && MV.f !== "caida" ? "flex" : "none";
  grpIzq.style.display = el1 && MV.f !== "caida" ? "flex" : "none";
  btnLev.style.display = MV.f === "caida" ? "block" : "none";
  btnLev.textContent = "LEVANTAR (" + (MV.taps[yo.tipo] || 0) + "/5)";

  if (esJefe()){
    simular(t, dt);
    if (conn && conn.open && t-MV.envio > 0.066){
      MV.envio = t;
      enviar({ ev:"n2", k:"moto", f:MV.f, z:MV.z, X:MV.X, v:MV.v, B:MV.B, s:MV.sv, tc:t-MV.tCh, ta:MV.taps.ella, tb:MV.taps.el });
    }
  } else if (conn && conn.open && t-MV.envioDir > 0.05){
    MV.envioDir = t; enviar({ ev:"n2", k:"mdir", s:steerLocal() });
  }

  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  dibujarMoto(t);
  let msg = "";
  if (MV.f === "espera") msg = esJefe() && MV.t0 ? "¡Preparados! " + Math.max(1, Math.ceil(MV.t0+3.5-t)) : "¡Preparados!";
  else if (MV.f === "caida") msg = "¡Se cayeron! Toquen LEVANTAR los dos";
  else if (MV.f === "fin") msg = "¡Llegamos!";
  else if (MV.z < 1500) msg = ella1 && el1 ? "Acelera y dirige con el teléfono" : (ella1 ? "ACELERA y FRENA en los baches" : "Inclina el teléfono para dirigir");
  ctx.fillStyle = "#fff"; ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center"; ctx.fillText(msg, 180, 90);
  ctx.restore();

  if (MV.f === "fin"){
    if (!MV.sal){ if (!MV.fin0 || !esJefe()) MV.fin0 = MV.fin0 || t; }
    if (t-MV.fin0 > 2){ MV.sal = true; ir("abuela", yo.tipo === "ella" ? 150 : 210, 120); }
  }
}
const atajo11 = document.createElement("button");
atajo11.textContent = "Ir a la moto";
atajo11.style.cssText = "position:fixed;top:396px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo11.onclick = () => { preparar(); ir("moto", 180, 520); };
document.body.appendChild(atajo11);
bucle18();
