// ===== NIVEL 3 · Parte 2: ropa, ruido y puzzle =====
const LAV_PRENDAS = [[150,60],[110,185],[165,245],[280,320],[80,560],[290,600]];
const LAV_TRAMPAS = [[150,298,"🥫"],[150,100,"🦆"],[175,215,"🥄"],[215,300,"🥫"],[170,425,"🦆"],[200,500,"🥫"],[150,560,"🪀"]];
const LAV_PASOS = ["💧","🧴","🔒","▶️"];
const LAV = { visito:false };
function lavReiniciar(){
  Object.assign(LAV, { f:"no", prendas:[], entregada:false, jabon:0, alerta:0, faltas:0, dicho:"", hasta:0 });
}
lavReiniciar();
const LAV_M = { x:136, y:410 }, LAV_JABON = { x:65, y:325 };
const lavCerca = (p, x, y, r) => p.zona === "n3casa" && Math.hypot(p.x-x, p.y-y) < r;
const LAV_REGANOS = [
  "¡Ve, muchachos! ¿Y esa bulla qué? ¡Déjenme dormir un ratico, pues!",
  "¡Oigan, ve! ¿Otra vez con ese ruido? ¡Me van a volver loco con esa lavadera!",
  "¡NO, NO, NO! ¡Esto parece una plaza de mercado! ¡Se acabó, salgan de ahí!"
];

function lavAccion(k, v){
  if (k === "inicio" && LAV.f === "no") LAV.f = "juego";
  if (k === "prenda" && !LAV.prendas.includes(v)) LAV.prendas.push(v);
  if (k === "cesta") LAV.entregada = true;
  if (k === "jabon") LAV.jabon = Math.max(LAV.jabon, v);
  if (k === "ruido") LAV.alerta = Math.min(100, LAV.alerta + v);
  if (k === "regano"){
    LAV.faltas = v; LAV.alerta = 0; LAV.dicho = LAV_REGANOS[v-1]; LAV.hasta = T()+4;
    if (v === 3){ LAV.f = "fallo"; }
  }
  if (k === "listo") LAV.f = "listo";
}
function lavHacer(k, v){ lavAccion(k, v); enviar({ ev:"n3", k:k, v:v }); }
function lavRuido(n){
  lavHacer("ruido", n);
  if (LAV.alerta >= 100) lavHacer("regano", LAV.faltas+1);
}
const lavConfig = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev === "n3") lavAccion(d.k, d.v); else f(d);
  });
  lavConfig();
};

function lavBoton(txt, css, accion, padre){
  const b = document.createElement("button");
  b.textContent = txt; b.style.cssText = css; b.onclick = accion;
  (padre || document.body).appendChild(b);
  return b;
}
const lavCambiar = lavBoton("Cambiar", "position:fixed;left:12px;bottom:12px;z-index:15;display:none",
  () => { [yo, otro] = [otro, yo]; destino = null; });
const lavProbar = lavBoton("Probar lavado", "position:fixed;left:10px;top:468px;font-size:13px;padding:6px 10px;display:none",
  () => { lavReiniciar(); LAV.f = "juego"; LAV.visito = true; n3Viajar("n3casa", 160, 440); });

// ---- Puzzle de la lavadora ----
const lavPanel = document.createElement("div");
lavPanel.style.cssText = "position:fixed;left:16px;right:16px;top:60px;z-index:20;padding:14px;border-radius:12px;background:#140a28f5;text-align:center;display:none";
document.body.appendChild(lavPanel);
const lavTexto = document.createElement("div");
lavTexto.style.cssText = "font-size:20px;margin-bottom:10px";
lavPanel.appendChild(lavTexto);
let lavOrden = null, lavPaso = 0, lavVer = 0;
function lavNuevo(){
  lavOrden = [...LAV_PASOS].sort(() => Math.random()-0.5);
  lavPaso = 0; lavVer = T()+3;
}
LAV_PASOS.forEach(i => lavBoton(i, "margin:4px;font-size:26px", () => {
  if (T() < lavVer) return;
  if (i !== lavOrden[lavPaso]){ lavRuido(35); lavNuevo(); return; }
  if (++lavPaso === 4) lavHacer("listo");
}, lavPanel));

const lavPisada = {};
let lavAntes = T();
function lavIcono(x, y, i, tam){
  ctx.font = (tam || 18) + "px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#000";
  ctx.fillText(i, x, y+6);
}

function bucle20(){
  requestAnimationFrame(bucle20);
  const t = T(), dt = Math.min(t-lavAntes, 0.1); lavAntes = t;
  if (!libre) return;
  const enMapa = enN3(yo);
  lavProbar.style.display = enMapa || yo.zona === "fuera" ? "block" : "none";
  lavCambiar.style.display = enMapa && !conn ? "block" : "none";
  const enCasa = yo.zona === "n3casa";
  if (yo.zona === "n3hogar") LAV.visito = true;
  if (enCasa && LAV.f === "no" && LAV.visito && yo.y > 285 && yo.y < 455) lavHacer("inicio");

  const franky = yo.tipo === "el", todas = LAV.prendas.length === LAV_PRENDAS.length;
  LAV.alerta = Math.max(0, LAV.alerta - 6*dt);
  if (LAV.f === "fallo" && t > LAV.hasta){
    lavReiniciar(); LAV.f = "juego"; destino = null;
    if (enCasa){ yo.x = franky ? 150 : 175; yo.y = 440; }
    if (!conn) n3Ir(otro, "n3casa", franky ? 175 : 150, 440);
  }

  const quieto = LAV.hasta > t;
  if (enCasa && LAV.f === "juego" && !quieto){
    LAV_TRAMPAS.forEach(([x, y], i) => {
      if (lavCerca(yo, x, y, 14) && t > (lavPisada[i] || 0)){ lavPisada[i] = t+2; lavRuido(40); }
    });
    if (franky){
      LAV_PRENDAS.forEach(([x, y], i) => {
        if (!LAV.prendas.includes(i) && lavCerca(yo, x, y, 20)) lavHacer("prenda", i);
      });
      if (todas && !LAV.entregada && lavCerca(yo, LAV_M.x, LAV_M.y, 42)) lavHacer("cesta");
    } else {
      if (LAV.jabon === 0 && lavCerca(yo, LAV_JABON.x, LAV_JABON.y, 24)) lavHacer("jabon", 1);
      if (LAV.jabon === 1 && lavCerca(yo, LAV_M.x, LAV_M.y, 42)) lavHacer("jabon", 2);
    }
  }

  const puzzle = enCasa && !franky && LAV.f === "juego" && !quieto && LAV.entregada &&
    LAV.jabon === 2 && lavCerca(yo, LAV_M.x, LAV_M.y, 55);
  if (puzzle && !lavOrden) lavNuevo();
  if (!puzzle) lavOrden = null;
  lavPanel.style.display = puzzle ? "block" : "none";
  if (puzzle) lavTexto.textContent = t < lavVer ? "Memoriza: " + lavOrden.join(" ") : "Repite el orden (" + lavPaso + "/4)";

  if (!enCasa || LAV.f === "no") return;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  LAV_PRENDAS.forEach(([x, y], i) => { if (!LAV.prendas.includes(i)) lavIcono(x, y, i%2 ? "👕" : "🧦"); });
  LAV_TRAMPAS.forEach(([x, y, i]) => lavIcono(x, y, i, 16));
  if (!LAV.entregada) lavIcono(el.x, el.y-28, "🧺");
  if (LAV.jabon === 0) lavIcono(LAV_JABON.x, LAV_JABON.y, "🧴");
  if (LAV.jabon === 1) lavIcono(ella.x, ella.y-28, "🧴");
  lavIcono(300, 60, LAV.alerta > 60 ? "😠" : "😴", 26);

  let msg;
  if (LAV.f === "listo") msg = "¡La lavadora está andando! 🫧";
  else if (franky) msg = LAV.entregada ? "Cuidado, sin ruido" : todas ? "Lleva la cesta a la lavadora" : "Ropa en la cesta: " + LAV.prendas.length + "/6";
  else msg = LAV.jabon < 2 ? "Lleva el jabón a la lavadora" : LAV.entregada ? "Ve a la lavadora" : "Espera la ropa";
  ctx.fillStyle = "#000"; ctx.fillRect(20, 2, 320, 32);
  ctx.fillStyle = LAV.alerta > 60 ? "#ff4d5e" : "#ffd25a"; ctx.fillRect(30, 25, 300*LAV.alerta/100, 6);
  ctx.fillStyle = "#fff"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(msg, 180, 18);
  ctx.restore();
  if (quieto) caja({ quien:"Abuelo", txt:LAV.dicho });
}
bucle20();
