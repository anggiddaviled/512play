// ===== NIVEL 3 · Parte 1: mapas y recorrido =====
// [x, y, ancho, alto, color, nombre]
const N3 = {
  n3casa: {
    lim:[26,35,332,627],
    cosas:[
      [26,35,60,34,"#8a5f3b","Escritorio"], [26,69,30,45,"#6d4c33","Biblio"],
      [38,114,102,22,"#a0714a","Barra"], [26,137,44,24,"#cfe8f5","Nevera"],
      [26,162,44,34,"#555","Cocina"], [26,196,44,34,"#a0714a","Mesón"],
      [26,238,44,28,"#9bb","Platos"],
      [182,35,150,120,"#4b3a55","Cuarto abuelos"],
      [182,155,150,116,"#3f3248","Antiguo cuarto"],
      [26,268,102,7,"#2b1d18",""], [176,268,156,7,"#2b1d18",""],
      [26,279,84,30,"#9bc","Lavadero"],
      [26,354,88,54,"#cfe8f5","Ducha"], [26,410,88,52,"#eee","Inodoro"],
      [122,380,28,49,"#ddd","Lav+sec"], [200,402,42,49,"#ddd","Lavadora"],
      [26,466,104,7,"#2b1d18",""], [180,466,152,7,"#2b1d18",""]
    ]
  },
  n3hogar: {
    lim:[16,44,344,602],
    cosas:[
      [16,183,46,6,"#444","Ventana"], [62,183,68,6,"#9bd",""], [130,183,52,6,"#444",""],
      [226,183,14,6,"#444",""], [240,183,66,6,"#9bd",""], [306,183,38,6,"#444",""],
      [160,189,7,86,"#444",""], [160,335,7,100,"#444",""], [160,485,7,45,"#444",""],
      [16,382,74,6,"#444",""], [130,382,30,6,"#444",""], [16,525,144,6,"#444",""],
      [18,205,69,85,"#b56b8a","Cama"], [124,208,32,49,"#222","TV"],
      [18,315,30,65,"#8a5f3b","Repisa"], [62,372,40,10,"#cfe8f5","Espejo"],
      [18,390,56,125,"#cfe8f5","Ducha"], [83,470,28,45,"#eee","Poceta"],
      [120,475,35,35,"#ddd","Lavam."], [22,533,133,44,"#6d4c33","Armario"],
      [293,235,35,90,"#8a5f3b","Repisa"], [204,330,118,65,"#a0714a","Isla / mesón"],
      [305,395,39,70,"#a0714a","Mesón"], [305,465,39,50,"#9bb","Platos"],
      [305,540,39,60,"#a0714a","Mesón"], [195,562,108,40,"#8a5f3b","Repisa"]
    ]
  }
};
const enN3 = p => !!N3[p.zona];

const n3Pasable = pasable;
pasable = function(x, y){
  const m = N3[yo.zona];
  if (!m) return n3Pasable(x, y);
  const [a,b,c2,d] = m.lim;
  if (x < a || x > c2 || y < b || y > d) return false;
  return !m.cosas.some(([ox2,oy2,w,h]) => x > ox2-6 && x < ox2+w+6 && y > oy2-6 && y < oy2+h+6);
};

function n3Ir(p, z, x, y){ cambiarZona(p, z); p.x = x; p.y = y; }
function n3Viajar(z, x, y){
  n3Ir(yo, z, x, y); destino = null; apuntando = false;
  enviar({ ev:"zona", z:z });
  if (!conn) n3Ir(otro, z, x+24, y);
}

function n3Caja(x, y, w, h, color, nombre){
  ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  if (!nombre) return;
  ctx.fillStyle = "#fff"; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center";
  ctx.strokeStyle = "#000"; ctx.lineWidth = 2;
  ctx.strokeText(nombre, x+w/2, y+h/2+3); ctx.fillText(nombre, x+w/2, y+h/2+3);
}

function n3Dibujar(z){
  n3Caja(0, 0, 360, 640, "#1a0f2e");
  if (z === "n3casa"){
    n3Caja(20, 28, 318, 444, "#d9c3a5");
    n3Caja(20, 472, 318, 162, "#8f9a80");
    n3Caja(128, 268, 48, 24, "#8a7560", "Escaleras");
    n3Caja(130, 455, 50, 30, "#8a7560", "Escaleras");
    n3Caja(200, 320, 1, 1, "#000", "Taller del abuelo");
    n3Caja(130, 80, 1, 1, "#000", "Sala");
    n3Caja(180, 560, 1, 1, "#000", "Patio");
    n3Caja(40, 560, 1, 1, "#000", "◀ 1era casa");
  } else {
    n3Caja(12, 40, 336, 143, "#9a9a9a", "Frente");
    n3Caja(12, 183, 336, 423, "#e8d5c0");
    n3Caja(320, 70, 1, 1, "#000", "Patio ▶");
  }
  N3[z].cosas.forEach(k => n3Caja(...k));
}

function bucle19(){
  requestAnimationFrame(bucle19);
  if (!libre) return;
  atajo12.style.display = yo.zona === "fuera" ? "block" : "none";
  if (!enN3(yo)) return;

  // Pasos entre mapas
  if (yo.zona === "n3casa" && yo.x <= 32 && yo.y > 480) n3Viajar("n3hogar", 310, 110);
  else if (yo.zona === "n3hogar" && yo.x >= 338 && yo.y < 170) n3Viajar("n3casa", 50, 540);

  barraBtn.style.display = "none";
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  n3Dibujar(yo.zona);
  [ella, el].sort((a, b) => a.y-b.y).forEach(p => persona(p, T()));
  ctx.restore();
}

const atajo12 = document.createElement("button");
atajo12.textContent = "Ir al nivel 3";
atajo12.style.cssText = "position:fixed;top:432px;left:10px;font-size:13px;padding:6px 10px;display:none";
atajo12.onclick = () => n3Viajar("n3casa", 150, 60);
document.body.appendChild(atajo12);
bucle19();
