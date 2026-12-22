// ===== NIVEL 3 · Parte 3a: Kashi =====
const KA = { vino:false, escena:0, listoHasta:0, mimo:0 };
const KA_BOLSO = { x:225, y:240 };
const KA_RUTA = [[52,250],[110,305],[230,300],[255,450],[230,300],[110,305]];
const kashiBase = lavAccion;
lavAccion = function(k, v){
  if (k === "kashi"){ if (!KA.escena && !KA.vino) KA.escena = T(); return; }
  if (k === "mimo"){ KA.mimo = T()+2; return; }
  kashiBase(k, v);
};
function kaPos(){
  const u = Date.now()/6000, i = Math.floor(u) % KA_RUTA.length;
  const a = KA_RUTA[i], b = KA_RUTA[(i+1) % KA_RUTA.length];
  const k = Math.min(1, (u % 1)*2);           // camina y luego descansa
  return { x:a[0]+(b[0]-a[0])*k, y:a[1]+(b[1]-a[1])*k };
}
function kaGato(x, y){
  circulo(x, y+5, 9, "#8b8b93"); circulo(x, y-5, 8, "#8b8b93");
  ctx.fillStyle = "#8b8b93"; ctx.beginPath();
  ctx.moveTo(x-8,y-8); ctx.lineTo(x-6,y-17); ctx.lineTo(x-2,y-11);
  ctx.moveTo(x+8,y-8); ctx.lineTo(x+6,y-17); ctx.lineTo(x+2,y-11); ctx.fill();
  circulo(x-3, y-6, 1.8, "#000");             // su ojo derecho
  ctx.strokeStyle = "#000"; ctx.lineWidth = 1.2; // sin ojo izquierdo
  ctx.beginPath(); ctx.moveTo(x+1.5,y-6); ctx.lineTo(x+5,y-6); ctx.stroke();
}
const kaExaminar = lavBoton("EXAMINAR", "position:fixed;right:12px;bottom:12px;z-index:15;display:none",
  () => lavHacer("kashi"));
const kaAcariciar = lavBoton("ACARICIAR", "position:fixed;right:12px;bottom:12px;z-index:15;display:none", () => {
  yo.vida = Math.min(CFG.vida, yo.vida+10); KA.listoHasta = T()+10;
  lavHacer("mimo");
});
const kaProbar = lavBoton("Ir a 1era casa", "position:fixed;left:10px;top:504px;font-size:13px;padding:6px 10px;display:none",
  () => n3Viajar("n3hogar", 250, 130));

function bucle22(){
  requestAnimationFrame(bucle22);
  if (!libre) return;
  const t = T(), aqui = yo.zona === "n3hogar";
  kaProbar.style.display = enN3(yo) || yo.zona === "fuera" ? "block" : "none";
  kaExaminar.style.display = kaAcariciar.style.display = "none";
  if (!aqui) return;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  let dialogo = null;
  if (!KA.vino){
    const d = KA.escena ? t-KA.escena : 0;
    lavIcono(KA_BOLSO.x, KA_BOLSO.y, "👜", 26);
    if (!KA.escena){
      if (Math.hypot(yo.x-KA_BOLSO.x, yo.y-KA_BOLSO.y) < 40) kaExaminar.style.display = "block";
    } else {
      destino = null;
      ctx.fillStyle = "#0006"; ctx.fillRect(0, 0, 360, 640);
      const fy = Math.min(235, 60 + d*50);     // Franky entra
      circulo(195, fy+8, 13, "#f07d1a"); circulo(195, fy-7, 8, "#e3c2a5");
      circulo(195, fy-11, 7, "#000");
      lavIcono(d < 6 ? 214 : KA_BOLSO.x, d < 6 ? fy+8 : KA_BOLSO.y, "👜", 24);
      if (d > 8) kaGato(KA_BOLSO.x, KA_BOLSO.y - Math.min(20, (d-8)*20));
      dialogo = { quien:"Recuerdo", txt: d < 4 ? "Franky llega del trabajo..."
        : d < 8 ? "Trae un bolso negro. Lo deja y lo abre." : "¡Miau! Es Kashi." };
      if (d > 12) KA.vino = true;
    }
  } else {
    const k = kaPos();
    kaGato(k.x, k.y);
    if (KA.mimo > t) lavIcono(k.x, k.y-30, "💕 prrr", 14);
    if (Math.hypot(yo.x-k.x, yo.y-k.y) < 40){
      kaAcariciar.style.display = "block";
      const falta = Math.ceil(KA.listoHasta-t);
      kaAcariciar.disabled = falta > 0;
      kaAcariciar.textContent = falta > 0 ? "ACARICIAR " + falta : "ACARICIAR";
    }
    barraVida(yo, CFG.vida);
  }
  ctx.restore();
  if (dialogo) caja(dialogo);
}
bucle22();
