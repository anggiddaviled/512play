// ===== NIVEL 2 · Bloque 1: casa de mamá y hamaca =====
const recuerdos = [];
const H = { prog:0, ok:0, nota:null, noSit:0 };
let antes9 = T();

// El Nivel 1 ahora termina en la calle frente a la casa de mamá
const cambiarZona9 = cambiarZona;
cambiarZona = function(p, z){
  if (z === "camino") z = "frente";
  cambiarZona9(p, z);
  p.sentado = false; p.hold = false;
};
function ir(z, x, y){
  cambiarZona(yo, z); yo.x = x; yo.y = y; destino = null;
  enviar({ ev:"zona", z:z });
}

// ---- Por dónde se puede caminar ----
const pasable9 = pasable;
pasable = function(x, y){
  const z = yo.zona;
  if (z === "frente"){
    if (x >= 150 && x <= 210 && y >= 380 && y <= 470) return true;
    if (x >= 10 && x <= 350 && y >= 470 && y <= 610) return true;
    return x >= 10 && x <= 80 && y >= 30 && y <= 470;
  }
  if (z === "porche"){
    if (x < 24 || x > 336 || y < 272 || y > 592) return false;
    if (x > 296 && !(y > 380 && y < 440)) return false;
    return Math.hypot(x-60, y-330) >= 30 && Math.hypot(x-150, y-370) >= 34;
  }
  if (z === "hamaca"){
    if (x < 20 || x > 340 || y < 60 || y > 605) return false;
    if (Math.hypot(x-70, y-230) < 24 || Math.hypot(x-250, y-230) < 24) return false;
    return !(Math.abs(x-160) < 60 && Math.abs(y-236) < 12);
  }
  if (z === "vw") return x >= 10 && x <= 350 && y >= 60 && y <= 610;
  return pasable9(x, y);
};

// ---- Hamaca ----
function sentar(v){
  yo.sentado = v; yo.hold = false; destino = null;
  if (v){ yo.x = yo.tipo === "ella" ? 140 : 180; yo.y = 236; }
  else { yo.x = 160; yo.y = 290; H.noSit = T() + 1.5; }
