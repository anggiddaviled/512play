// ===== NIVEL 3 · Parte 3b: grafiti en primera persona =====
const GR_PUNTO = { x:115, y:360 };
let grOps = [];
try { grOps = JSON.parse(localStorage.getItem("grafiti")) || []; } catch(e){}
function grGuardar(){ try { localStorage.setItem("grafiti", JSON.stringify(grOps)); } catch(e){} }

function grDiv(css, padre){
  const d = document.createElement("div"); d.style.cssText = css;
  (padre || document.body).appendChild(d); return d;
}
const grPanel = grDiv("position:fixed;inset:0;z-index:30;background:#140a28;display:none;overflow:auto;text-align:center;touch-action:none");
["pointerdown","touchstart","touchend","click"].forEach(e => grPanel.addEventListener(e, ev => ev.stopPropagation()));

// ---- El cuarto visto de frente ----
const grCuarto = grDiv("position:relative;width:100%;max-width:420px;aspect-ratio:10/9;margin:20px auto 12px;overflow:hidden", grPanel);
const grCara = (color, forma) => grDiv("position:absolute;inset:0;background:" + color + ";clip-path:polygon(" + forma + ")", grCuarto);
grCara("#cbb79f", "0 0,100% 0,90% 15%,10% 15%");                 // techo
grCara("#8f8577", "10% 74%,90% 74%,100% 100%,0 100%");           // piso
grCara("#c9ad91", "0 0,10% 15%,10% 74%,0 100%");                 // pared izquierda
grCara("#bda085", "100% 0,90% 15%,90% 74%,100% 100%");           // pared derecha
const grLienzo = document.createElement("canvas");
grLienzo.width = 300; grLienzo.height = 200;
grLienzo.style.cssText = "position:absolute;left:10%;top:15%;width:80%;height:59.3%;background:linear-gradient(#f7ecdc,#e8d5bd);touch-action:none";
grCuarto.appendChild(grLienzo);
grDiv("position:absolute;left:10%;width:80%;top:72%;height:2%;background:#6d4c33;pointer-events:none", grCuarto);
const grCtx = grLienzo.getContext("2d");

function grPintar(c, o){
  c.fillStyle = c.strokeStyle = o.c;
  if (o.s){ c.font = "bold " + (o.s.length > 3 ? 20 : 34) + "px sans-serif"; c.textAlign = "center"; c.fillText(o.s, o.x, o.y); return; }
  c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.moveTo(o.a, o.b); c.lineTo(o.x, o.y); c.stroke();
}
function grTodo(){ grCtx.clearRect(0,0,300,200); grOps.forEach(o => grPintar(grCtx, o)); }

const grBase = lavAccion;
lavAccion = function(k, v){
  if (k === "graf"){ grOps.push(v); grPintar(grCtx, v); grGuardar(); return; }
  if (k === "grafBorrar"){ grOps = []; grTodo(); grGuardar(); return; }
  grBase(k, v);
};

let grColor = "#e3344f", grSello = null, grAntes = null;
function grXY(e){
  const r = grLienzo.getBoundingClientRect();
  return [Math.round((e.clientX-r.left)*300/r.width), Math.round((e.clientY-r.top)*200/r.height)];
}
grLienzo.addEventListener("pointerdown", e => {
  const [x,y] = grXY(e);
  if (grSello){ lavHacer("graf", { s:grSello, x:x, y:y+10, c:grColor }); grSello = null; return; }
  grAntes = [x,y];
});
grLienzo.addEventListener("pointermove", e => {
  if (!grAntes) return;
  const [x,y] = grXY(e);
  if (Math.hypot(x-grAntes[0], y-grAntes[1]) < 4) return;
  lavHacer("graf", { a:grAntes[0], b:grAntes[1], x:x, y:y, c:grColor });
  grAntes = [x,y];
});
["pointerup","pointercancel","pointerleave"].forEach(e => grLienzo.addEventListener(e, () => grAntes = null));

const grEstilo = "font-size:20px;margin:4px;padding:6px 10px";
["#e3344f","#2f7de1","#2fa35a","#f0a81a","#8a3fc7","#111111"].forEach(c =>
  lavBoton("●", grEstilo + ";color:" + c + ";background:#fff", () => { grColor = c; grSello = null; }, grPanel));
grDiv("", grPanel);
["❤️","⭐","🐾","♾️"].forEach(i => lavBoton(i, grEstilo, () => grSello = i, grPanel));
lavBoton("Frase", grEstilo, () => {
  const f = prompt("Escribe tu frase y luego toca la pared");
  if (f) grSello = f.slice(0, 24);
}, grPanel);
grDiv("", grPanel);
lavBoton("Borrar todo", grEstilo, () => { if (confirm("¿Borrar la pared?")) lavHacer("grafBorrar"); }, grPanel);
lavBoton("Salir", grEstilo, () => grPanel.style.display = "none", grPanel);

const grAbrir = lavBoton("Ver pared", "position:fixed;right:12px;bottom:60px;z-index:15;display:none", () => {
  destino = null; grTodo(); grPanel.style.display = "block";
  if (grCuarto.animate) grCuarto.animate([{ transform:"scale(.3)", opacity:0 }, { transform:"scale(1)", opacity:1 }], 500);
});

function bucle23(){
  requestAnimationFrame(bucle23);
  if (!libre) return;
  const aqui = yo.zona === "n3hogar";
  grAbrir.style.display = aqui && Math.hypot(yo.x-GR_PUNTO.x, yo.y-GR_PUNTO.y) < 35 ? "block" : "none";
  if (!aqui) return;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  lavIcono(GR_PUNTO.x, 372, "🎨", 14);
  ctx.restore();
}
bucle23();
