// ===== NIVEL 4 · Parte 3: el viaje en camión =====
const CAM = { on:false, d:0, x:150, suelto:-1, resto:0, prox:5, msg:"", dir:0, freno:false, envio:0, choque:0 };
const CAM_FIN = 3600, CAM_COSAS = ["📺","🪞","🍽️"];
const CAM_OBS = [[500,110],[850,195],[1350,105],[1600,190],[1900,140],[2250,200],[2600,110],[2850,185],[3100,120],[3300,180]];
const camCentro = d => 150 + (d < 1200 ? 0 : Math.sin((d-1200)/230) * (d < 2400 ? 35 : 55));

function camReset(d, msg){
  Object.assign(CAM, { d:d, x:camCentro(d), suelto:-1, resto:0, prox:4, msg:msg, choque:0 });
}
function camSoltar(){
  if (CAM.suelto >= 0) return;
  CAM.suelto = Math.floor(Math.random()*3); CAM.resto = 3.5;
}
const camBase = lavAccion;
lavAccion = function(k, v){
  if (k === "camIni"){ CAM.on = true; MUD.on = false; CAJA.fase = ""; camReset(0, ""); destino = null; return; }
  if (k === "camFin"){ CAM.on = false; return; }
  if (k === "cam"){ Object.assign(CAM, v); return; }
  if (k === "camSuj"){
    if (CAM.suelto === v){ CAM.suelto = -1; CAM.prox = 3 + Math.random()*3; }
    return;
  }
  camBase(k, v);
};

const camPanel = grDiv("position:fixed;inset:0;z-index:35;background:#140a28;display:none;text-align:center;padding-top:8px;touch-action:none");
["pointerdown","touchstart","touchend","click"].forEach(e => camPanel.addEventListener(e, ev => ev.stopPropagation()));
const camLienzo = document.createElement("canvas");
camLienzo.width = 300; camLienzo.height = 380;
camLienzo.style.cssText = "width:auto;height:58vh;max-width:96%;display:block;margin:0 auto 8px";
camPanel.appendChild(camLienzo);
const kc = camLienzo.getContext("2d");
const camCarga = grDiv("margin-bottom:8px", camPanel), camVolante = grDiv("", camPanel);
const camEst = "font-size:26px;margin:4px;padding:12px 20px;touch-action:none;user-select:none";
const camSujetar = CAM_COSAS.map((ic, i) => lavBoton(ic, camEst, () => lavHacer("camSuj", i), camCarga));
[["◀",-1],["🛑",0],["▶",1]].forEach(([t, dir]) => {
  const b = lavBoton(t, camEst, null, camVolante);
  b.onpointerdown = () => { if (dir) CAM.dir = dir; else CAM.freno = true; };
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => { if (dir) CAM.dir = 0; else CAM.freno = false; };
});
const camLlegar = lavBoton("¡Llegamos! 🏠", camEst, () => lavHacer("camFin"), camPanel);
lavBoton("Salir", "display:block;margin:6px auto;padding:6px 14px", () => lavHacer("camFin"), camPanel);

const camProbar = lavBoton("Al camión 🚚", "position:fixed;right:10px;top:432px;font-size:13px;padding:6px 10px;z-index:31;display:none",
  () => lavHacer("camIni"));

function camMover(dt){
  CAM.d += (CAM.freno ? 60 : 130) * dt;
  CAM.x = Math.max(30, Math.min(270, CAM.x + CAM.dir*130*dt));
  const t = T();
  const golpe = CAM_OBS.some(([d, x]) => Math.abs(d-CAM.d) < 22 && Math.abs(x-CAM.x) < 34)
    || Math.abs(CAM.x-camCentro(CAM.d)) > 85;
  if (golpe && t > CAM.choque){ CAM.choque = t+2; camSoltar(); }
  CAM.prox -= dt;
  if (CAM.prox <= 0) camSoltar();
  if (CAM.suelto >= 0){
    CAM.resto -= dt;
    if (CAM.resto <= 0) camReset(Math.floor(CAM.d/1200)*1200, "¡Se cayó! Repitan este tramo");
  }
  if (CAM.d >= CAM_FIN){ CAM.d = CAM_FIN; CAM.suelto = -1; }
}

function camTxt(t, x, y, tam){
  kc.font = "bold " + tam + "px sans-serif"; kc.textAlign = "center"; kc.fillStyle = "#fff"; kc.fillText(t, x, y);
}
let camAntes = T();
function bucle30(){
  requestAnimationFrame(bucle30);
  const t = T(), dt = Math.min(t-camAntes, 0.1); camAntes = t;
  if (!libre) return;
  const cargado = MUD.on && MUD.puestos.length === MUD_OBJ.length && !CAJA.fase;
  camProbar.style.display = !CAM.on && (cargado || (N3_PRUEBAS && !MUD.on && (yo.zona === "fuera" || enN3(yo)))) ? "block" : "none";
  camPanel.style.display = CAM.on ? "block" : "none";
  if (!CAM.on) return;
  const maneja = !conn || yo.tipo === "el", cuida = !conn || yo.tipo === "ella";
  const llego = CAM.d >= CAM_FIN;
  if (maneja && !llego){
    camMover(dt);
    if (t > CAM.envio){
      CAM.envio = t+0.12;
      enviar({ ev:"n3", k:"cam", v:{ d:CAM.d, x:CAM.x, suelto:CAM.suelto, resto:CAM.resto, msg:CAM.msg } });
    }
  }
  camVolante.style.display = maneja && !llego ? "block" : "none";
  camCarga.style.display = cuida && !llego ? "block" : "none";
  camLlegar.style.display = llego ? "inline-block" : "none";
  camSujetar.forEach((b, i) => b.style.background = CAM.suelto === i ? "#ff4d5e" : "");

  kc.fillStyle = "#4f7a45"; kc.fillRect(0,0,300,380);
  for (let y = 0; y < 380; y += 10){
    const c = camCentro(CAM.d + 310 - y);
    kc.fillStyle = "#55555f"; kc.fillRect(c-100, y, 200, 11);
    if (Math.floor((CAM.d + 310 - y)/30) % 2){ kc.fillStyle = "#fff"; kc.fillRect(c-2, y, 4, 11); }
  }
  CAM_OBS.forEach(([d, x], i) => {
    const y = 310 - (d - CAM.d);
    if (y > -30 && y < 400) camTxt(i%2 ? "🕳️" : "🪨", x, y+10, 30);
  });
  camTxt("🚚", CAM.x, 325, 52);
  if (CAM.suelto >= 0){
    camTxt(CAM_COSAS[CAM.suelto] + " ¡Se cae! " + Math.ceil(CAM.resto), 150, 70, 22);
  } else if (CAM.msg && CAM.d % 1200 < 200) camTxt(CAM.msg, 150, 70, 15);
  if (llego) camTxt("¡Llegaron a su nuevo hogar!", 150, 180, 18);
  kc.fillStyle = "#000a"; kc.fillRect(10,8,280,22);
  kc.fillStyle = "#ffd25a"; kc.fillRect(14,12,272*CAM.d/CAM_FIN,14);
  camTxt("Tramo " + Math.min(3, Math.floor(CAM.d/1200)+1) + "/3", 150, 24, 12);
}
bucle30();
