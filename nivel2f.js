// ===== NIVEL 2 · Bloque 7 (parte 1): casa de la tía, casa de la abuela y final =====
const MOTO_POS = { x:260, y:430 };
const ABU = { x:180, y:520 };
const N2 = { fin:false, tAbu:0, tFin:0, tMoto:0 };
avisoTop = Infinity;                      // apaga el aviso provisional del final del jefe

// PROPUESTA: textos provisionales de la escena con la abuela (cámbialos cuando quieras)
const DIAL_ABU = [
  { quien:"Abuela", txt:"¡Mis niños! Pasen, pasen, que afuera hace frío." },
  { quien:"Ella",   txt:"Perdón por llegar tan tarde, abuela." },
  { quien:"Abuela", txt:"Para mí nunca es tarde cuando vienen juntos." },
  { quien:"Él",     txt:"Queríamos verla antes de dormir." },
  { quien:"Abuela", txt:"Qué lindos. Descansen, que ya es muy de noche." },
  { quien:"Ella",   txt:"Buenas noches, abuela." },
  { quien:"Él",     txt:"Buenas noches, abuela." }
];

const pasableB9 = pasable;
pasable = function(x, y){
  const z = yo.zona;
  if (z === "tia") return x >= 20 && x <= 340 && y >= 250 && y <= 610 && Math.hypot(x-MOTO_POS.x, y-MOTO_POS.y) >= 24;
  if (z === "abuela"){
    if (x < 20 || x > 340 || y < 70 || y > 600) return false;
    if (y < 215) return true;
    if (y < 335) return x >= 150 && x <= 210;                  // escaleras hacia abajo
    return !(x > 40 && x < 120 && y > 470 && y < 520) && Math.hypot(x-ABU.x, y-ABU.y) >= 22;
  }
  if (z === "moto") return false;
  return pasableB9(x, y);
};

function dibujarTia(){
  rect(0, 0, 360, 640, "#0d1220"); rect(0, 250, 360, 390, "#3a4a34");
  rect(60, 60, 240, 190, "#8fd3c4");                                     // fachada verde agua
  rect(70, 70, 70, 60, "#2a3a55"); rect(220, 70, 70, 60, "#2a3a55"); rect(150, 120, 60, 130, "#5a3a28");
  rect(40, 245, 280, 8, "#c9b8a0");
  ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.ellipse(MOTO_POS.x, MOTO_POS.y, 12, 26, 0, 0, 6.3); ctx.fill();
  circulo(MOTO_POS.x, MOTO_POS.y-22, 5, "#111"); circulo(MOTO_POS.x, MOTO_POS.y+22, 5, "#111");
}
function dibujarAbuela(){
  rect(0, 0, 360, 640, "#0d1220");
  rect(10, 70, 340, 145, "#3a3550");                                      // calle (nivel de arriba)
  ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.ellipse(300, 140, 10, 22, 0, 0, 6.3); ctx.fill();
  rect(150, 215, 60, 120, "#8a7a6a");
  for (let y = 220; y < 335; y += 14) rect(150, y, 60, 4, "#b8a894");     // escaleras
  rect(30, 335, 300, 270, "#c9b8a0"); rect(40, 345, 280, 250, "#d9c9ae"); // sala, más abajo que la calle
  rect(40, 470, 80, 50, "#8a5a6a");
  circulo(ABU.x, ABU.y, 12, "#8d7a8a"); circulo(ABU.x, ABU.y-14, 8, "#e3c2a5"); circulo(ABU.x, ABU.y-19, 8, "#cfd0d6");
}

// Atajos temporales
function atajoBtn(txt, top, fn){
  const b = document.createElement("button");
  b.textContent = txt; b.onclick = fn;
  b.style.cssText = "position:fixed;top:" + top + "px;left:10px;font-size:13px;padding:6px 10px;display:none";
  document.body.appendChild(b); return b;
}
const preparar = () => { if (esJefe()){ fase4("fin"); ola.f = "ganado"; } };
const atajo9 = atajoBtn("Ir a la tía", 324, () => { preparar(); ir("tia", 180, 570); });
const atajo10 = atajoBtn("Ir a la abuela", 360, () => { preparar(); ir("abuela", yo.tipo === "ella" ? 150 : 210, 120); });

let antes17 = T();
function bucle17(){
  requestAnimationFrame(bucle17);
  const t = T(), dt = Math.min(t-antes17, 0.1); antes17 = t;
  if (!libre) return;
  const z = yo.zona;
  [atajo9, atajo10].forEach(b => b.style.display = z === "fuera" ? "block" : "none");
  if (z === "tierra" && ST.fase === 5 && yo.y <= 240){ ir("tia", 180, 570); return; }
  if (z !== "tia" && z !== "abuela") return;
  barraBtn.style.display = "none";

  let pista = "";
  if (z === "tia"){
    const cer = p => Math.hypot(p.x-MOTO_POS.x, p.y-MOTO_POS.y) < 60;
    const listos = cer(yo) && (!conn || (ella.zona === "tia" && el.zona === "tia" && cer(ella) && cer(el)));
    N2.tMoto = listos ? N2.tMoto+dt : 0;
    pista = "Acérquense a la moto 🏍️";
    if (N2.tMoto > 1.2){ N2.tMoto = 0; ir("moto", 180, 520); return; }
  } else {
    const ces = p => Math.hypot(p.x-ABU.x, p.y-ABU.y) < 110;
    const listos = ces(yo) && (!conn || (ella.zona === "abuela" && el.zona === "abuela" && ces(ella) && ces(el)));
    if (listos && !N2.tAbu) N2.tAbu = t;
    pista = N2.tAbu ? "" : "Bajen las escaleras y acérquense a la abuela";
    if (N2.tAbu && !N2.fin && t-N2.tAbu > DIAL_ABU.length*3.6+1){ N2.fin = true; N2.tFin = t; }
  }

  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  if (z === "tia") dibujarTia(); else dibujarAbuela();
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => persona(p, t));
  ctx.restore();
  if (pista){ ctx.fillStyle = "#ffeaa0"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText(pista, c.width/2, 40); }
  if (z === "abuela" && N2.tAbu && !N2.fin){
    const k = Math.floor((t-N2.tAbu)/3.6);
    if (k < DIAL_ABU.length) caja(DIAL_ABU[k]);
  }
  if (N2.fin){
    const a = Math.min(1, (t-N2.tFin)/1.5);
    ctx.fillStyle = "rgba(5,5,20," + (0.92*a) + ")"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalAlpha = a; ctx.textAlign = "center";
    ctx.fillStyle = "#ffd25a"; ctx.font = "bold 26px sans-serif"; ctx.fillText("NIVEL 02 COMPLETADO", c.width/2, c.height/2-20);
    ctx.fillStyle = "#fff"; ctx.font = "italic 22px sans-serif"; ctx.fillText("«Juntos llegamos»", c.width/2, c.height/2+20);
    ctx.fillStyle = "#c9a6ff"; ctx.font = "14px sans-serif"; ctx.fillText("Fragmento de conexión guardado 📝", c.width/2, c.height/2+60);
    ctx.globalAlpha = 1;
  }
}
bucle17();
