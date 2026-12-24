// ===== NIVEL 4 · Parte 1: apartamento =====
// [x, y, ancho, alto, color, nombre]
const N4_MURO = "#2b1d18";
N3.n4apto = {
  lim:[26,46,336,628],
  cosas:[
    // muro del patio (el porche queda abierto)
    [20,180,172,7,N4_MURO,""],
    // baño
    [95,180,7,82,N4_MURO,""], [95,184,90,78,"#4b3a55",""], [185,180,7,90,N4_MURO,""],
    [20,262,30,7,N4_MURO,""], [90,262,102,7,N4_MURO,""],
    [26,190,28,24,"#eee","Lavam."], [26,228,28,30,"#eee","Baño"],
    // cocina
    [20,286,45,38,"#9bb","Platos"], [20,330,45,38,"#555","Eléctrica"],
    [20,374,45,40,"#cfe8f5","Nevera"], [20,418,45,30,"#a0714a","Encimera"],
    [20,450,45,30,"#555","Cocina"], [84,462,64,20,"#a0714a","Planchón"],
    // pared derecha: 2 puertas y 1 ventana
    [188,180,7,105,N4_MURO,""], [188,330,7,30,N4_MURO,""], [188,360,7,60,"#9bd",""],
    [188,420,7,20,N4_MURO,""], [188,482,7,152,N4_MURO,""],
    // media pared y hamaca
    [195,326,95,9,"#7a5a48","Media pared"], [225,568,90,32,"#c2503f","Hamaca"],
    // cuarto
    [20,484,100,7,N4_MURO,""], [175,484,17,7,N4_MURO,""],
    [20,512,24,62,"#8a5f3b","Escrit."], [56,506,40,22,"#6d4c33","Gavetero"],
    [110,506,48,14,"#222","TV"], [26,556,100,40,"#b56b8a","Cama"],
    [155,556,30,30,"#c9a0b8","Peinad."], [26,612,70,20,"#6d4c33","Armario"],
    [105,629,60,6,"#9bd",""]
  ]
};

const n4Dibujar = n3Dibujar;
n3Dibujar = function(z){
  if (z !== "n4apto") return n4Dibujar(z);
  n3Caja(0, 0, 360, 640, "#1a0f2e");
  n3Caja(20, 30, 322, 605, "#e8d5c0");
  n3Caja(20, 30, 322, 150, "#6f8f55", "Patio");
  n3Caja(192, 180, 150, 146, "#b8ada0", "Porche");
  n3Caja(192, 335, 150, 300, "#c9bba8");
  n3Caja(110, 385, 1, 1, "#000", "Sala / cocina");
  [[45,70],[90,130],[150,60],[230,110],[300,70],[310,150],[60,150]]
    .forEach(([x,y]) => lavIcono(x, y, "🌿", 30));
  lavIcono(300, 60, "🌳", 40);
  ctx.strokeStyle = "#555"; ctx.lineWidth = 2;
  [410,465].forEach(y => {
    ctx.beginPath(); ctx.moveTo(200, y); ctx.lineTo(335, y); ctx.stroke();
    lavIcono(225, y+6, "👕", 16); lavIcono(285, y+6, "👖", 16);
  });
  N3.n4apto.cosas.forEach(k => n3Caja(...k));
};

const n4Probar = lavBoton("Ir al nivel 4", "position:fixed;left:10px;top:576px;font-size:13px;padding:6px 10px;display:none",
  () => n3Viajar("n4apto", 140, 360));
function bucle27(){
  requestAnimationFrame(bucle27);
  if (!libre) return;
  n4Probar.style.display = N3_PRUEBAS && (yo.zona === "fuera" || enN3(yo)) ? "block" : "none";
}
bucle27();
