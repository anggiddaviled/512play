// ===== NIVEL 3 · Parte 3b: grafiti =====
const GR_PUNTO = { x:260, y:232 };
N3.n3hogar.cosas.push([228,189,64,30,"#f4e6d4",""]);
let grOps = [];
try { grOps = JSON.parse(localStorage.getItem("grafiti")) || []; } catch(e){}
function grGuardar(){ try { localStorage.setItem("grafiti", JSON.stringify(grOps)); } catch(e){} }

const grPanel = document.createElement("div");
grPanel.style.cssText = "position:fixed;inset:0;z-index:30;background:#140a28;display:none;text-align:center;padding-top:50px;touch-action:none";
document.body.appendChild(grPanel);
["pointerdown","touchstart","touchend","click"].forEach(e => grPanel.addEventListener(e, ev => ev.stopPropagation()));
const grLienzo = document.createElement("canvas");
grLienzo.width = 300; grLienzo.height = 200;
grLienzo.style.cssText = "display:block;width:320px;max-width:95%;margin:0 auto 68px;touch-action:none;background:linear-gradient(#f7ecdc,#e3cfb5);box-shadow:0 14px 0 #6d4c33,0 54px 0 #a89878";
grPanel.appendChild(grLienzo);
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
grPanel.appendChild(document.createElement("br"));
["❤️","⭐","🐾","♾️"].forEach(i => lavBoton(i, grEstilo, () => grSello = i, grPanel));
lavBoton("Frase", grEstilo, () => {
  const f = prompt("Escribe tu frase y luego toca la pared");
  if (f) grSello = f.slice(0, 24);
}, grPanel);
grPanel.appendChild(document.createElement("br"));
lavBoton("Borrar todo", grEstilo, () => { if (confirm("¿Borrar la pared?")) lavHacer("grafBorrar"); }, grPanel);
lavBoton("Listo", grEstilo, () => grPanel.style.display = "none", grPanel);

const grAbrir = lavBoton("Pintar pared", "position:fixed;right:12px;bottom:60px;z-index:15;display:none",
  () => { destino = null; grTodo(); grPanel.style.display = "block"; });

function bucle23(){
  requestAnimationFrame(bucle23);
  if (!libre) return;
  const aqui = yo.zona === "n3hogar";
  grAbrir.style.display = aqui && Math.hypot(yo.x-GR_PUNTO.x, yo.y-GR_PUNTO.y) < 40 ? "block" : "none";
  if (!aqui) return;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  ctx.fillStyle = "#f4e6d4"; ctx.fillRect(228, 189, 64, 36);
  ctx.fillStyle = "#6d4c33"; ctx.fillRect(228, 225, 64, 4);
  ctx.translate(236, 191);
  ctx.scale(0.16, 0.16); grOps.forEach(o => grPintar(ctx, o));
  ctx.restore();
}
bucle23();
