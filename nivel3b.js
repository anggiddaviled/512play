// ===== NIVEL 3 · Parte 2a: lavandería cooperativa =====
// ropa y jabón: 0 sin recoger, 1 en la mano, 2 en la lavadora
const LAV = { f:"no", ropa:0, jabon:0, ella:-9, el:-9, visito:false };
const LAV_M = { x:136, y:410 }, LAV_ROPA = { x:260, y:330 }, LAV_JABON = { x:65, y:325 };
const lavCerca = (p, q, r) => p.zona === "n3casa" && Math.hypot(p.x-q.x, p.y-q.y) < r;

function lavAccion(k, quien){
  if (k === "inicio" && LAV.f === "no") LAV.f = "juego";
  if (k === "ropa") LAV.ropa = Math.max(LAV.ropa, 1);
  if (k === "ropaOk") LAV.ropa = 2;
  if (k === "jabon") LAV.jabon = Math.max(LAV.jabon, 1);
  if (k === "jabonOk") LAV.jabon = 2;
  if (k === "pulso") LAV[quien] = T();
  if (k === "listo") LAV.f = "listo";
}
function lavHacer(k){
  lavAccion(k, yo.tipo);
  enviar({ ev:"n3", k:k, q:yo.tipo });
}
const lavConfig = configurar;
configurar = function(){
  const orig = conn.on.bind(conn);
  conn.on = (ev, f) => orig(ev, ev !== "data" ? f : d => {
    if (d.ev === "n3") lavAccion(d.k, d.q); else f(d);
  });
  lavConfig();
};

function lavBoton(txt, css, accion){
  const b = document.createElement("button");
  b.textContent = txt;
  b.style.cssText = "position:fixed;display:none;z-index:15;" + css;
  b.onclick = accion;
  document.body.appendChild(b);
  return b;
}
const lavActivar = lavBoton("Activar lavadora", "right:12px;bottom:12px", () => lavHacer("pulso"));
const lavCambiar = lavBoton("Cambiar", "left:12px;bottom:12px", () => { [yo, otro] = [otro, yo]; destino = null; });
const lavProbar = lavBoton("Probar lavado", "left:10px;top:468px;font-size:13px;padding:6px 10px", () => {
  Object.assign(LAV, { f:"juego", ropa:0, jabon:0, visito:true });
  n3Viajar("n3casa", 160, 440);
});

function lavItem(q, icono){
  ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#000";
  ctx.fillText(icono, q.x, q.y+6);
}

function bucle20(){
  requestAnimationFrame(bucle20);
  if (!libre) return;
  const enMapa = enN3(yo);
  lavProbar.style.display = enMapa || yo.zona === "fuera" ? "block" : "none";
  lavCambiar.style.display = enMapa && !conn ? "block" : "none";
  lavActivar.style.display = "none";
  if (!enMapa) return;
  if (yo.zona === "n3hogar") LAV.visito = true;
  if (yo.zona !== "n3casa") return;
  if (LAV.f === "no" && LAV.visito && yo.y > 285 && yo.y < 455) lavHacer("inicio");
  if (LAV.f === "no") return;

  const franky = yo.tipo === "el";
  if (LAV.f === "juego"){
    if (franky && LAV.ropa === 0 && lavCerca(yo, LAV_ROPA, 24)) lavHacer("ropa");
    if (franky && LAV.ropa === 1 && lavCerca(yo, LAV_M, 42)) lavHacer("ropaOk");
    if (!franky && LAV.jabon === 0 && lavCerca(yo, LAV_JABON, 24)) lavHacer("jabon");
    if (!franky && LAV.jabon === 1 && lavCerca(yo, LAV_M, 42)) lavHacer("jabonOk");
  }
  const cargado = LAV.ropa === 2 && LAV.jabon === 2;
  const juntosM = lavCerca(ella, LAV_M, 60) && lavCerca(el, LAV_M, 60);
  if (LAV.f === "juego" && cargado && juntosM){
    lavActivar.style.display = "block";
    const a = T()-LAV.ella < 2, b = T()-LAV.el < 2;
    if (conn ? (a && b) : (a || b)) lavHacer("listo");
  }

  let msg = "";
  if (LAV.f === "listo") msg = "¡La lavadora está andando! 🫧";
  else if (cargado) msg = juntosM ? "Activen los dos a la vez" : "Acérquense los dos a la lavadora";
  else if (franky) msg = ["Franky: recoge la ropa 🧺", "Llévala a la lavadora", "Espera el jabón"][LAV.ropa];
  else msg = ["Busca el jabón 🧴", "Llévalo a la lavadora", "Espera la ropa"][LAV.jabon];

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  if (LAV.ropa === 0) lavItem(LAV_ROPA, "🧺");
  if (LAV.ropa === 1) lavItem({ x:el.x, y:el.y-28 }, "🧺");
  if (LAV.jabon === 0) lavItem(LAV_JABON, "🧴");
  if (LAV.jabon === 1) lavItem({ x:ella.x, y:ella.y-28 }, "🧴");
  if (LAV.f === "listo") lavItem({ x:LAV_M.x, y:LAV_M.y + Math.sin(T()*30)*2 }, "🫧");
  ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "#000"; ctx.fillRect(20, 4, 320, 22);
  ctx.fillStyle = "#fff"; ctx.fillText(msg, 180, 20);
  ctx.restore();
}
bucle20();
