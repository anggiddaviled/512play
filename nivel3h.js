// ===== NIVEL 3 · Parte 5: conexión =====
const N3_PRUEBAS = location.search.includes("pruebas");
const conBoton = lavBoton("", "position:fixed;left:50%;transform:translateX(-50%);top:90px;z-index:20;display:none;font-size:18px;padding:10px 16px;white-space:nowrap", () => {
  if (yo.zona === "abuela") n3Viajar("n3casa", 150, 60);
  else jMandar("inicio");
});
let conGanado = false;

function bucle26(){
  requestAnimationFrame(bucle26);
  if (!libre) return;
  if (!N3_PRUEBAS){
    [atajo12, lavProbar, kaProbar, jProbar].forEach(b => b.style.display = "none");
    if (typeof atajo11 !== "undefined") atajo11.style.display = "none";
  }
  if (J.fase === 4) conGanado = true;

  const enAbuela = yo.zona === "abuela";
  const enHogar = yo.zona === "n3hogar";
  const listos = LAV.f === "listo" && KA.vino;
  const alJefe = enHogar && listos && !conGanado && !PS.modo;
  conBoton.style.display = enAbuela || alJefe ? "block" : "none";
  conBoton.textContent = enAbuela ? "Entrar a la casa 🏠" : "Enfrentar el nudo 🧶";

  if (enHogar && !listos && !conGanado && !PS.modo){
    const falta = [];
    if (!KA.vino) falta.push("conocer a Kashi 👜");
    if (LAV.f !== "listo") falta.push("lavar la ropa 🧺");
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    ctx.fillStyle = "#000b"; ctx.fillRect(10, 2, 340, 24);
    ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Falta: " + falta.join(" y "), 180, 19);
    ctx.restore();
  }
}
bucle26();
