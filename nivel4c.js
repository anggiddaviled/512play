// ===== NIVEL 4 · Parte 2b: la caja pesada =====
const CAJA = { fase:"", ella:0, el:0, hecha:false, fin:0 };

const cajaBase = lavAccion;
lavAccion = function(k, v){
  if (k === "fuerza"){
    if (CAJA.fase !== "esfuerzo") return;
    CAJA[v] = Math.min(50, CAJA[v] + 7);
    if (CAJA.ella + CAJA.el >= 90){ CAJA.fase = ""; CAJA.hecha = true; }
    return;
  }
  if (k === "mudPon" && CAJA.fase) return;
  const eraCaja = k === "mudPon" && MUD.sel === 4;
  cajaBase(k, v);
  if (k === "mudIni" || k === "mudFin") Object.assign(CAJA, { fase:"", ella:0, el:0, hecha:false });
  if (k === "mudSacar") CAJA.fase = "";
  if (k === "mudSel") CAJA.fase = v === 4 && !CAJA.hecha ? "esfuerzo" : "";
  if (eraCaja && MUD.puestos.some(p => p.i === 4)){
    MUD.osos = 0; CAJA.fase = "abrir"; CAJA.fin = T()+5;
  }
};

const cajaPanel = grDiv("position:fixed;inset:0;z-index:40;background:#2a1c3d;display:none;text-align:center;padding-top:40px");
["pointerdown","touchstart","touchend","click"].forEach(e => cajaPanel.addEventListener(e, ev => ev.stopPropagation()));
const cajaLienzo = document.createElement("canvas");
cajaLienzo.width = 300; cajaLienzo.height = 300;
cajaLienzo.style.cssText = "width:340px;max-width:96%;display:block;margin:0 auto 14px";
cajaPanel.appendChild(cajaLienzo);
const cc = cajaLienzo.getContext("2d");
const cajaBoton = lavBoton("¡Fuerza! 💪", "font-size:26px;padding:18px 34px;touch-action:manipulation", () => {
  if (conn) lavHacer("fuerza", yo.tipo);
  else { lavHacer("fuerza", "ella"); lavHacer("fuerza", "el"); }
}, cajaPanel);

function cTxt(t, x, y, tam){
  cc.font = "bold " + tam + "px sans-serif"; cc.textAlign = "center"; cc.fillStyle = "#fff"; cc.fillText(t, x, y);
}
function cPersona(x, y, ropa, cara){
  cc.fillStyle = ropa; cc.fillRect(x-22, y, 44, 60);
  cTxt(cara, x, y+4, 40);
}

let cajaAntes = T();
function bucle29(){
  requestAnimationFrame(bucle29);
  const t = T(), dt = Math.min(t-cajaAntes, 0.1); cajaAntes = t;
  if (!libre) return;
  if (CAJA.fase === "abrir" && t > CAJA.fin) CAJA.fase = "";
  cajaPanel.style.display = MUD.on && CAJA.fase ? "block" : "none";
  if (!MUD.on || !CAJA.fase) return;
  cc.clearRect(0,0,300,300);
  cc.fillStyle = "#777"; cc.fillRect(0,270,300,30);

  if (CAJA.fase === "esfuerzo"){
    cajaBoton.style.display = "inline-block";
    CAJA.ella = Math.max(0, CAJA.ella - 5*dt); CAJA.el = Math.max(0, CAJA.el - 5*dt);
    const p = (CAJA.ella + CAJA.el)/90;
    const tiembla = Math.sin(t*35)*3*(p > 0 ? 1 : 0);
    const y = 230 - p*80;
    cPersona(50 + tiembla, 200 + (1-p)*14, "#d94f8a", p > 0.6 ? "🥵" : "😖");
    cPersona(250 - tiembla, 200 + (1-p)*14, "#f07d1a", p > 0.6 ? "🥵" : "😤");
    cc.save(); cc.translate(150 + tiembla, y);
    cc.rotate((CAJA.el - CAJA.ella)/120 + Math.sin(t*9)*0.08);
    cc.fillStyle = "#b9874f"; cc.fillRect(-70, -40, 140, 80);
    cTxt("📦 PESADA", 0, 6, 18);
    cc.restore();
    cTxt("💦", 80, 180 + (t*60)%30, 22); cTxt("💦", 220, 180 + (t*60+15)%30, 22);
    cTxt(p < 0.3 ? "¡No se mueve!" : p < 0.7 ? "¡Ufff, dale, dale!" : "¡Ya casi, no la sueltes!", 150, 40, 18);
    cc.fillStyle = "#000"; cc.fillRect(30, 60, 240, 14);
    cc.fillStyle = "#ffd25a"; cc.fillRect(30, 60, 240*Math.min(1,p), 14);
  } else {
    cajaBoton.style.display = "none";
    const d = 5 - (CAJA.fin - t);
    cc.fillStyle = "#b9874f"; cc.fillRect(80, 200, 140, 70);
    if (d < 1.2){
      cc.fillRect(80, 185, 140, 16);
      cTxt("¿Qué pesará tanto?", 150, 60, 20);
    } else {
      for (let i = 0; i < 14; i++){
        const salto = Math.min(1, Math.max(0, (d-1.2-i*0.07)*2));
        const x = 150 + (i%7-3)*34*salto, y = 215 - Math.sin(salto*2.6)*(90 + (i%3)*35);
        cTxt("🧸", x, y, 36);
      }
      cTxt("¿¡PUROS OSITOS!? 🧸", 150, 45, 22);
    }
    cPersona(40, 200, "#d94f8a", d < 1.2 ? "🤨" : "😳");
    cPersona(260, 200, "#f07d1a", d < 1.2 ? "😮‍💨" : "🤦");
  }
}
bucle29();
