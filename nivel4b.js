// ===== NIVEL 4 · Parte 2: la mudanza =====
// [nombre, ancho, alto, icono, color, frágil]
const MUD_OBJ = [
  ["Cama",4,1,"🛏️","#b56b8a"], ["Nevera",2,3,"🧊","#8fc4dd"], ["Armario",2,3,"🚪","#8a5f3b"],
  ["Cocina",2,1,"🍳","#666"], ["Caja pesada",2,2,"📦","#b9874f"], ["TV",2,1,"📺","#333",true],
  ["Espejo",2,1,"🪞","#9bb",true], ["Platos",1,1,"🍽️","#c9a0b8",true]
];
const MUD = { on:false, puestos:[], sel:-1, aviso:"", osos:0 };

function mudCabe(i, col){
  const [, w, h] = MUD_OBJ[i];
  if (col + w > 6) return { error:"No cabe a lo ancho" };
  let base = 0, sobreFragil = false;
  MUD.puestos.forEach(p => {
    const [, pw, ph,,, f] = MUD_OBJ[p.i];
    if (p.col < col+w && col < p.col+pw){
      if (p.fila+ph > base){ base = p.fila+ph; sobreFragil = !!f; }
      else if (p.fila+ph === base && f) sobreFragil = true;
    }
  });
  if (sobreFragil) return { error:"¡Cuidado! Ahí hay algo frágil" };
  if (base + h > 5) return { error:"No cabe: muy alto" };
  return { fila:base };
}

const mudBase = lavAccion;
lavAccion = function(k, v){
  if (k === "mudIni"){ Object.assign(MUD, { on:true, puestos:[], sel:-1, aviso:"", osos:0 }); destino = null; return; }
  if (k === "mudFin"){ MUD.on = false; return; }
  if (k === "mudSel"){ MUD.sel = v; MUD.aviso = v === 4 ? "¡Uffff, cómo pesa esto! 😩" : ""; return; }
  if (k === "mudSacar"){ MUD.puestos.pop(); MUD.sel = -1; MUD.aviso = ""; return; }
  if (k === "mudPon"){
    if (MUD.sel < 0) return;
    const r = mudCabe(MUD.sel, v);
    if (r.error){ MUD.aviso = r.error; return; }
    MUD.puestos.push({ i:MUD.sel, col:v, fila:r.fila });
    if (MUD.sel === 4) MUD.osos = T()+3.5;
    MUD.sel = -1; MUD.aviso = "";
    return;
  }
  mudBase(k, v);
};

const mudPanel = grDiv("position:fixed;inset:0;z-index:30;background:#140a28;display:none;overflow:auto;text-align:center;padding-top:16px");
["pointerdown","touchstart","touchend","click"].forEach(e => mudPanel.addEventListener(e, ev => ev.stopPropagation()));
const mudMsg = grDiv("font-size:16px;margin:0 10px 8px;min-height:44px", mudPanel);
const mudLienzo = document.createElement("canvas");
mudLienzo.width = 300; mudLienzo.height = 262;
mudLienzo.style.cssText = "width:320px;max-width:96%;display:block;margin:0 auto 10px;touch-action:none";
mudPanel.appendChild(mudLienzo);
const mudCtx = mudLienzo.getContext("2d");
mudLienzo.addEventListener("pointerdown", e => {
  if (conn && yo.tipo !== "ella") return;
  const r = mudLienzo.getBoundingClientRect();
  const x = (e.clientX-r.left)*300/r.width;
  const col = Math.floor((x-6)/48);
  if (col >= 0 && col < 6) lavHacer("mudPon", col);
});
const mudLista = grDiv("", mudPanel);
const mudBotones = MUD_OBJ.map((o, i) =>
  lavBoton(o[3] + " " + o[0] + " " + o[1] + "×" + o[2] + (o[5] ? " 🔺" : ""),
    "margin:3px;font-size:14px;padding:7px", () => lavHacer("mudSel", i), mudLista));
const mudPie = grDiv("margin-top:8px", mudPanel);
lavBoton("Sacar lo último", "margin:4px;font-size:15px;padding:8px", () => lavHacer("mudSacar"), mudPie);
lavBoton("Salir", "margin:4px;font-size:15px;padding:8px", () => lavHacer("mudFin"), mudPie);

function mudDibujar(){
  const c = mudCtx;
  c.clearRect(0,0,300,262);
  c.fillStyle = "#3b2d55"; c.fillRect(6,2,288,240);
  c.fillStyle = "#777"; c.fillRect(0,242,300,8);
  c.textAlign = "center";
  c.font = "18px sans-serif"; c.fillText("⚫", 50, 260); c.fillText("⚫", 250, 260);
  c.strokeStyle = "#ffffff22";
  for (let i = 1; i < 6; i++){ c.beginPath(); c.moveTo(6+i*48,2); c.lineTo(6+i*48,242); c.stroke(); }
  MUD.puestos.forEach(p => {
    const [n, w, h, ic, color, f] = MUD_OBJ[p.i];
    const x = 6+p.col*48, y = 242-(p.fila+h)*48;
    c.fillStyle = color; c.fillRect(x+1, y+1, w*48-2, h*48-2);
    c.fillStyle = "#fff"; c.font = "22px sans-serif"; c.fillText(ic + (f ? "🔺" : ""), x+w*24, y+h*24+4);
    c.font = "bold 10px sans-serif"; c.fillText(n, x+w*24, y+h*24+19);
  });
  if (MUD.osos > T()){
    c.font = "34px sans-serif";
    for (let i = 0; i < 6; i++) c.fillText("🧸", 40+i*44, 90 + Math.sin(T()*6+i)*25);
  }
}

const mudProbar = lavBoton("Jugar mudanza", "position:fixed;right:10px;top:396px;font-size:13px;padding:6px 10px;display:none",
  () => lavHacer("mudIni"));

function bucle28(){
  requestAnimationFrame(bucle28);
  if (!libre) return;
  mudProbar.style.display = N3_PRUEBAS && !MUD.on && (yo.zona === "fuera" || enN3(yo)) ? "block" : "none";
  mudPanel.style.display = MUD.on ? "block" : "none";
  if (!MUD.on) return;
  const listo = MUD.puestos.length === MUD_OBJ.length;
  const franky = !conn || yo.tipo === "el";
  mudBotones.forEach((b, i) => {
    b.style.display = franky && !MUD.puestos.some(p => p.i === i) ? "inline-block" : "none";
    b.style.background = MUD.sel === i ? "#ffd25a" : "";
  });
  mudMsg.textContent = listo ? "¡Todo cargado! Ahora, al camión 🚚"
    : MUD.osos > T() ? "La caja pesada... ¡estaba llena de ositos! 🧸"
    : MUD.aviso ? MUD.aviso
    : MUD.sel < 0 ? "Franky: elige qué cargar (" + MUD.puestos.length + "/8)"
    : "Ella: toca la columna para " + MUD_OBJ[MUD.sel][0];
  mudDibujar();
}
bucle28();
