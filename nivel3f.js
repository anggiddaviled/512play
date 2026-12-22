// ===== NIVEL 3 · Parte 3c: PlayStation y descanso =====
const PS_P = { x:140, y:285 }, DESC_P = { x:106, y:245 };
const PS = { modo:"", vida:{}, atq:{}, tipo:{}, bloq:{}, espera:0, escudo:0, bot:0 };
const psRival = q => q === "ella" ? "el" : "ella";
function psInicio(){
  Object.assign(PS, { modo:"ps", vida:{ella:100, el:100}, atq:{}, tipo:{}, bloq:{}, espera:0, escudo:0 });
}
psInicio(); PS.modo = "";

const psBase = lavAccion;
lavAccion = function(k, v){
  if (k === "ps"){ psInicio(); destino = null; return; }
  if (k === "desc"){ PS.modo = "desc"; destino = null; return; }
  if (k === "psFin"){ PS.modo = ""; return; }
  if (k === "bloq"){ PS.bloq[v] = T()+0.9; return; }
  if (k === "golpe"){
    if (PS.vida.ella <= 0 || PS.vida.el <= 0) return;
    const r = psRival(v.q);
    PS.vida[r] = Math.max(0, PS.vida[r] - v.d);
    PS.atq[v.q] = T()+0.25; PS.tipo[v.q] = v.tipo;
    return;
  }
  psBase(k, v);
};

function psAtacar(q, tipo){
  const frenado = T() < (PS.bloq[psRival(q)] || 0);
  const dano = frenado ? 2 : tipo === "patada" ? 18 : 8;
  lavHacer("golpe", { q:q, d:dano, tipo:tipo });
}

const psCss = "position:fixed;z-index:25;display:none;font-size:17px;padding:12px 10px;";
const psJugar = lavBoton("Jugar PlayStation", psCss + "right:12px;bottom:110px", () => lavHacer("ps"));
const psDesc = lavBoton("Descansar juntos", psCss + "right:12px;bottom:160px", () => lavHacer("desc"));
const psPatada = lavBoton("Patada 🦵", psCss + "left:12px;bottom:20px", () => {
  if (T() < PS.espera) return;
  PS.espera = T()+1.2; psAtacar(yo.tipo, "patada");
});
const psGolpe = lavBoton("Golpe 👊", psCss + "left:36%;bottom:20px", () => {
  if (T() < PS.espera) return;
  PS.espera = T()+0.4; psAtacar(yo.tipo, "golpe");
});
const psBloq = lavBoton("Bloquear 🛡️", psCss + "right:12px;bottom:20px", () => {
  if (T() < PS.escudo) return;
  PS.escudo = T()+2; lavHacer("bloq", yo.tipo);
});
const psSalir = lavBoton("Levantarse", psCss + "left:12px;top:12px", () => lavHacer("psFin"));

function psPersona(x, y, ropa, pelo){
  circulo(x, y+30, 30, ropa); circulo(x, y-8, 20, pelo);
}
function psTexto(txt, x, y, tam, color){
  ctx.fillStyle = color || "#fff"; ctx.textAlign = "center";
  ctx.font = "bold " + tam + "px sans-serif"; ctx.fillText(txt, x, y);
}

function bucle24(){
  requestAnimationFrame(bucle24);
  if (!libre) return;
  const t = T(), aqui = yo.zona === "n3hogar";
  const cerca = q => Math.hypot(yo.x-q.x, yo.y-q.y) < 30;
  psJugar.style.display = aqui && !PS.modo && cerca(PS_P) ? "block" : "none";
  psDesc.style.display = aqui && !PS.modo && cerca(DESC_P) ? "block" : "none";
  [psGolpe, psPatada, psBloq, psSalir].forEach(b => b.style.display = "none");
  if (!aqui || !PS.modo) return;

  destino = null;
  [kaAcariciar, lavCambiar, lavProbar, kaProbar].forEach(b => b.style.display = "none");
  psSalir.style.display = "block";
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  ctx.fillStyle = "#2a1c3d"; ctx.fillRect(0, 0, 360, 640);

  if (PS.modo === "ps"){
    const fin = PS.vida.ella <= 0 || PS.vida.el <= 0;
    [psGolpe, psPatada, psBloq].forEach(b => b.style.display = fin ? "none" : "block");
    psGolpe.style.opacity = psPatada.style.opacity = t < PS.espera ? 0.4 : 1;
    psBloq.style.opacity = t < PS.escudo ? 0.4 : 1;

    if (!conn && !fin && t > PS.bot){           // rival automático al jugar sola
      PS.bot = t + 0.7 + Math.random()*0.6;
      const r = psRival(yo.tipo), azar = Math.random();
      if (azar < 0.2) lavHacer("bloq", r);
      else psAtacar(r, azar < 0.45 ? "patada" : "golpe");
    }

    ctx.fillStyle = "#111"; ctx.fillRect(30, 80, 300, 210);
    ctx.fillStyle = "#3b6fb5"; ctx.fillRect(42, 92, 276, 186);
    ctx.fillStyle = "#35d07f";
    ctx.fillRect(52, 102, PS.vida.ella, 10); ctx.fillRect(208, 102, PS.vida.el, 10);
    [["ella", 110, 1, "🥋"], ["el", 250, -1, "🤺"]].forEach(([q, x, dir, icono]) => {
      const atacando = t < (PS.atq[q] || 0), px = x + (atacando ? 90*dir : 0);
      psTexto(icono, px, 235, 56);
      if (atacando) psTexto(PS.tipo[q] === "patada" ? "🦵" : "👊", px + 35*dir, 235, 30);
      if (t < (PS.bloq[q] || 0)) psTexto("🛡️", x + 30*dir, 225, 36);
    });

    const gana = PS.vida.el <= 0 ? "ella" : PS.vida.ella <= 0 ? "el" : "";
    const salto = q => gana === q ? Math.abs(Math.sin(t*9))*30 : 0;
    const incl = fin ? 0 : Math.sin(t*5)*4;
    psPersona(105, 430-salto("ella")+incl, "#d94f8a", "#3a2418");
    psPersona(255, 430-salto("el")-incl, "#f07d1a", "#000");
    psTexto("🎮", 105, 475-salto("ella"), 30); psTexto("🎮", 255, 475-salto("el"), 30);
    if (fin){
      psTexto(gana === "ella" ? "¡Te gané! 😎" : "¡Nooo! 😤", 105, 340, 16);
      psTexto(gana === "el" ? "¡Te gané! 😎" : "¡Nooo! 😤", 255, 340, 16);
      psTexto("Toca Levantarse", 180, 540, 14);
    }
  } else {
    psTexto("🌙", 290, 90, 46);
    ctx.fillStyle = "#b56b8a"; ctx.fillRect(40, 340, 280, 130);
    psPersona(145, 320 + Math.sin(t*1.5)*2, "#d94f8a", "#3a2418");
    psPersona(205, 320 + Math.sin(t*1.5)*2, "#f07d1a", "#000");
    psTexto("💕", 175, 250 - Math.sin(t*2)*6, 26);
    kaGato(270, 390); psTexto("prrr...", 270, 420, 13);
    psTexto("Un ratico en casa, juntos.", 180, 520, 15);
  }
  ctx.restore();
}
bucle24();
