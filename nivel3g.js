// ===== NIVEL 3 · Parte 4: Entrelacs =====
N3.n3jefe = { lim:[16,120,344,600], cosas:[] };
const J = {};
function jReset(fase){
  Object.assign(J, { fase:fase, atrapado:"ella", suelta:0, corte:0, ronda:0, giro:0, nudos:0, pulso:{}, ancla:null, inmune:0 });
}
jReset(0);
const J_PAL = [[45,450],[315,450]], J_PODER = { ella:[80,420], el:[280,420] };

const jBase = lavAccion;
lavAccion = function(k, v){
  if (k !== "jefe") return jBase(k, v);
  if (v.a === "inicio"){
    jReset(1); n3Ir(yo, "n3jefe", yo.tipo === "ella" ? 100 : 260, 500);
    n3Ir(otro, "n3jefe", otro.tipo === "ella" ? 100 : 260, 500);
    yo.vida = CFG.vida; destino = null;
  }
  if (v.a === "suelta") J.suelta++;
  if (v.a === "corte") J.corte++;
  if (J.fase === 1 && J.suelta >= 5 && J.corte >= 3){
    J.ronda++; J.suelta = J.corte = 0; J.ancla = null;
    J.atrapado = J.atrapado === "ella" ? "el" : "ella";
    if (J.ronda === 3) J.fase = 2;
  }
  if (v.a === "giro"){ J.giro = v.n; if (J.giro >= 4) J.fase = 3; }
  if (v.a === "poder") J.pulso[v.q] = T();
  if (v.a === "nudo"){ J.nudos = v.n; J.pulso = {}; if (v.n >= 3){ J.fase = 4; J.fin = T(); } }
};
const jMandar = (a, extra) => lavHacer("jefe", Object.assign({ a:a, q:yo.tipo }, extra));

const jCss = "position:fixed;z-index:25;display:none;font-size:18px;padding:12px 16px;right:12px;bottom:20px";
const jSoltar = lavBoton("¡Soltarme! 💪", jCss, () => jMandar("suelta"));
const jCortar = lavBoton("Cortar ✂️", jCss, () => jMandar("corte"));
const jPoder = lavBoton("Unir poderes ✨", jCss, () => jMandar("poder"));
const jVolver = lavBoton("Volver a casa 🏠", jCss, () => {
  J.fase = 0; J.frase = T()+8; n3Viajar("n3hogar", 180, 450);
});
const jProbar = lavBoton("Ir al jefe", "position:fixed;left:10px;top:540px;font-size:13px;padding:6px 10px;display:none",
  () => jMandar("inicio"));

let jAntes = T(), jEnvio = 0;
function bucle25(){
  requestAnimationFrame(bucle25);
  const t = T(), dt = Math.min(t-jAntes, 0.1); jAntes = t;
  if (!libre) return;
  const aqui = yo.zona === "n3jefe";
  jProbar.style.display = !aqui && (enN3(yo) || yo.zona === "fuera") ? "block" : "none";
  [jSoltar, jCortar, jPoder, jVolver].forEach(b => b.style.display = "none");
  if (yo.zona === "n3hogar" && J.frase > t)
    caja({ quien:"Recuerdo", txt:"No sabíamos cuánto significarían estos pequeños momentos hasta que se convirtieron en recuerdos." });
  if (!aqui) return;
  [lavProbar, kaProbar].forEach(b => b.style.display = "none");
  const manda = !conn || yo.tipo === "ella";

  if (J.fase === 1){
    if (yo.tipo === J.atrapado){
      if (!J.ancla) J.ancla = [yo.x, yo.y];
      [yo.x, yo.y] = J.ancla; destino = null;
      if (J.suelta < 5) jSoltar.style.display = "block";
    } else if (J.corte < 3 && Math.hypot(ella.x-el.x, ella.y-el.y) < 55) jCortar.style.display = "block";
  }
  if (J.fase === 2){
    for (let i = 0; i < 3; i++){
      const ang = t*1.3 + i*2.1, r = [60,105,162][i];
      const bx = 180+Math.cos(ang)*r, by = 360+Math.sin(ang)*r;
      if (t > J.inmune && Math.hypot(yo.x-bx, yo.y-by) < 20){
        J.inmune = t+1.2; yo.vida -= 15; yo.y = Math.min(590, yo.y+45); destino = null;
      }
    }
    const en = (p, q) => Math.hypot(p.x-q[0], p.y-q[1]) < 30;
    const juntos = (en(ella, J_PAL[0]) && en(el, J_PAL[1])) || (en(ella, J_PAL[1]) && en(el, J_PAL[0]));
    if (manda && juntos){
      J.giro += dt;
      if (t > jEnvio || J.giro >= 4){ jEnvio = t+0.3; jMandar("giro", { n:J.giro }); }
    }
    if (yo.vida <= 0){ yo.vida = CFG.vida; yo.x = 180; yo.y = 560; }
  }
  if (J.fase === 3){
    const enSitio = p => Math.hypot(p.x-J_PODER[p.tipo][0], p.y-J_PODER[p.tipo][1]) < 30;
    if (enSitio(ella) && enSitio(el)){
      jPoder.style.display = "block";
      const a = t - J.pulso.ella < 2, b = t - J.pulso.el < 2;
      if (manda && (conn ? a && b : a || b)) jMandar("nudo", { n:J.nudos+1 });
    }
  }

  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  const gano = J.fase === 4;
  ctx.fillStyle = gano ? "#e8d5c0" : "#24123a"; ctx.fillRect(0, 0, 360, 640);
  if (!gano){
    const cy = 230 + Math.sin(t*2)*6;
    ["👕","🧦","👖","🫧","👚","🧵","🩳","🫧"].forEach((i, n) => {
      const a = n*0.785 + t*0.4, r = 55 - J.nudos*8;
      ctx.strokeStyle = "#c9a3ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(180, cy);
      ctx.quadraticCurveTo(180+Math.cos(a+1)*90, cy+Math.sin(a+1)*90, 180+Math.cos(a)*r, cy+Math.sin(a)*r); ctx.stroke();
      lavIcono(180+Math.cos(a)*r, cy+Math.sin(a)*r, i, 34);
    });
    lavIcono(180, cy, J.fase === 3 ? "💖" : "👁️", J.fase === 3 ? 44 : 36);
  }
  if (J.fase === 2){
    J_PAL.forEach(q => { circulo(q[0], q[1], 24, "#ffd25a55"); lavIcono(q[0], q[1], "🕹️", 24); });
    for (let i = 0; i < 3; i++){
      const a = t*1.3 + i*2.1, r = [60,105,162][i];
      lavIcono(180+Math.cos(a)*r, 360+Math.sin(a)*r, "🫧", 30);
    }
  }
  if (J.fase === 3){ circulo(80, 420, 24, "#d94f8a88"); circulo(280, 420, 24, "#f07d1a88"); }
  [ella, el].sort((a,b) => a.y-b.y).forEach(p => persona(p, t));
  if (J.fase === 1){
    const p = J.atrapado === "ella" ? ella : el;
    lavIcono(p.x, p.y, "🕸️", 40);
  }
  if (J.fase === 2) barraVida(yo, CFG.vida);

  const msg = ["", "El nudo " + J.ronda + "/3: suéltate " + J.suelta + "/5 · corten " + J.corte + "/3",
    "Centrifugado: cada quien en una palanca " + Math.floor(J.giro*25) + "%",
    "Deshacer el nudo " + J.nudos + "/3: a sus círculos, a la vez",
    "¡Recuerdo recuperado! 🏠"][J.fase];
  ctx.fillStyle = "#000c"; ctx.fillRect(10, 40, 340, 28);
  ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.fillText(msg || "", 180, 59);
  ctx.restore();
  if (gano) jVolver.style.display = "block";
}
bucle25();
