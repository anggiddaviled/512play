// ===== NIVEL 3 · Parte 2c: escondites y gorila =====
const ESC = [[80,336],[310,300],[295,440]];
let escJuez = false;
const escondido = p => ESC.some(([x,y]) => lavCerca(p, x, y, 22));

const accionBase = lavAccion;
lavAccion = function(k, v){
  if (k === "despierta"){ LAV.despierta = T()+4; return; }
  if (k === "libre"){ LAV.despierta = 0; LAV.alerta = 40; return; }
  accionBase(k, v);
  if (k === "regano"){ LAV.despierta = 0; if (v === 3) LAV.hasta = T()+10; }
};
const reiniciarBase = lavReiniciar;
lavReiniciar = function(){ reiniciarBase(); LAV.despierta = 0; escJuez = false; };

lavRuido = function(n){
  if (LAV.despierta) return;
  lavHacer("ruido", n);
  if (LAV.alerta >= 100){ escJuez = true; lavHacer("despierta"); }
};

function bucle21(){
  requestAnimationFrame(bucle21);
  if (!libre || yo.zona !== "n3casa" || LAV.f === "no") return;
  const t = T();

  if (escJuez && LAV.despierta && t > LAV.despierta){
    escJuez = false;
    const salvados = escondido(yo) && (!conn || escondido(otro));
    if (salvados) lavHacer("libre");
    else lavHacer("regano", LAV.faltas+1);
  }

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  ESC.forEach(([x,y]) => {
    ctx.strokeStyle = "#5b3b5e"; ctx.lineWidth = 2; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.arc(x, y, 20, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
    if (!escondido(yo) || Math.hypot(yo.x-x, yo.y-y) >= 22) lavIcono(x, y-16, "🧺", 18);
  });

  if (LAV.despierta){
    ctx.fillStyle = "#b3261e"; ctx.fillRect(30, 40, 300, 30);
    ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("¡Se despierta! Escóndanse " + Math.max(0, Math.ceil(LAV.despierta-t)), 180, 60);
  }

  if (LAV.f === "fallo"){
    const d = 10 - (LAV.hasta - t);          // segundos desde el tercer regaño
    if (d > 4) LAV.dicho = d < 5.5 ? "..." : "¡¡GRRRAAAAA!!";
    const tam = d < 5 ? 30 : Math.min(130, 30 + (d-5)*60);
    const golpe = d > 6.5 ? Math.abs(Math.sin(t*14))*10 : 0;
    lavIcono(230, 300+golpe, d < 6 ? "👴" : "🦍", tam);
    if (d > 6.5){
      lavIcono(230, 370, "💥", 30);
      if (navigator.vibrate && golpe > 9) navigator.vibrate(40);
    }
    if (d > 7.5){                             // salen corriendo
      if (Math.abs(yo.x-155) > 4) yo.x += (155-yo.x)*0.12;
      else yo.y = Math.min(590, yo.y+5);
    }
    if (d > 8.8){
      ctx.fillStyle = "#000c"; ctx.fillRect(0, 230, 360, 80);
      ctx.fillStyle = "#ff4d5e"; ctx.font = "bold 28px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("MISIÓN FALLIDA", 180, 280);
    }
  }
  ctx.restore();
}
bucle21();
