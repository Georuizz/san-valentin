let heartParticles = [];
let fallingPetals = [];
let finalSlideX = 0;

let roseInterval = null;



const startContainer = document.getElementById("startContainer");
const ball = document.getElementById("ball");
const line = document.getElementById("line");
const text = document.getElementById("text");
const counter = document.getElementById("counter");
const box = document.getElementById("box");

const canvas = document.getElementById("treeCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

let bufferCanvas = document.createElement("canvas");
let bufferCtx = bufferCanvas.getContext("2d");

bufferCanvas.width = canvas.width;
bufferCanvas.height = canvas.height;


// evita estiramiento
canvas.style.width = canvas.width + "px";
canvas.style.height = canvas.height + "px";

// ----------------------
// Desplazamiento horizontal del árbol
let offsetX = 0; // empieza centrado
// ----------------------

let branchTips = [];

/* CLICK */
/* CLICK */
startContainer.onclick = () => {

  startContainer.remove();
  ball.style.display="block";
  // aplicamos offset a la bola para que caiga sobre el tronco
  ball.style.left = `calc(50% + ${offsetX}px)`;
  ball.style.top="200px";

  let y = 200;

  let fall = setInterval(()=>{
    y += 18;
    ball.style.top = y+"px";

    if(y >= 380){
      clearInterval(fall);
      ball.style.display="none";
      line.style.display="block";
      growTrunk();
    }
  },10);
};

/* 🌳 CRECIMIENTO TRONCO COMO RAMA PRINCIPAL */
function growTrunk(){
  let height = 2;
  const maxHeight = 180;
  const trunkBaseY = canvas.height - 0;

  const trunkGrow = setInterval(()=>{
    height += 2;
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // aplicamos offsetX aquí
    drawBranch(canvas.width/2 + offsetX, trunkBaseY, height, Math.PI/2, 5, true);

    if(height >= maxHeight){
      clearInterval(trunkGrow);

      const trunkTopY = trunkBaseY - height;

      // aplicamos offsetX aquí también
      growRoots(canvas.width/2 + offsetX, trunkBaseY);
      growBranches(canvas.width/2 + offsetX, trunkTopY);
    }
  }, 30);
}

/* 🌿 RAMA GENERAL / TRONCO + RAMAS */
function drawBranch(x, y, length, angle, depth, isTrunk = false) {

  if (depth <= 1) {
    branchTips.push({ x, y });
    return;
  }

  const x2 = x + length * Math.cos(angle);
  const y2 = y - length * Math.sin(angle);

  ctx.beginPath();
  ctx.moveTo(x, y);

  if (isTrunk) {
    // 🌳 Tronco totalmente recto
    ctx.lineTo(x2, y2);
  } else {
    // 🌿 Ramas con curva suave fija (NO random)
    const curve = 0.15;

    ctx.quadraticCurveTo(
      x + (length / 2) * Math.cos(angle + curve),
      y - (length / 2) * Math.sin(angle + curve),
      x2, y2
    );
  }

  ctx.lineWidth = isTrunk ? depth * 3 : depth * 1.8;
  ctx.strokeStyle = "#994c18";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  const newLength = length * 0.7;

  drawBranch(x2, y2, newLength, angle + 0.3, depth - 1, false);
  drawBranch(x2, y2, newLength, angle - 0.3, depth - 1, false);

  if (depth > 3) {
    drawBranch(x2, y2, newLength * 0.8, angle + 0.6, depth - 2, false);
    drawBranch(x2, y2, newLength * 0.8, angle - 0.6, depth - 2, false);
  }
}


/* 🌳 TRONCO RECTO CON RAMAS UNIDAS */
function drawStraightTrunk(x, y, height) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height);

  ctx.lineWidth = 2;
  ctx.strokeStyle = "#994c18";
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";
  ctx.stroke();
}

/* 🌱 RAÍCES */
function growRoots(x,y){

  let totalRoots = 9;

  for(let i=0;i<totalRoots;i++){

    let spread = (i/(totalRoots-1))*1.4 - 0.7;
    let angle = Math.PI/2 + spread;

    drawRoot(x,y,70 + Math.random()*30,angle,4);
  }
}

function growBranches(x, y){

  branchTips = [];

  // Espera un poquito y luego dibuja corazones
  setTimeout(()=>{
    drawHeartCloud();
  }, 500);
}


function drawRoot(x,y,length,angle,depth){

  if(depth <= 0) return;

  let curve = (Math.random()*0.5 - 0.25);

  const x2 = x + length*Math.cos(angle);
  const y2 = y + length*Math.sin(angle);

  ctx.beginPath();
  ctx.moveTo(x,y);

  ctx.quadraticCurveTo(
    x + (length/2)*Math.cos(angle+curve),
    y + (length/2)*Math.sin(angle+curve),
    x2,y2
  );

  ctx.lineWidth = depth*2.5;
  ctx.strokeStyle="#994c18";
  ctx.stroke();

  const newLength = length*0.65;

  drawRoot(x2,y2,newLength,angle+0.3,depth-1);
  drawRoot(x2,y2,newLength,angle-0.3,depth-1);
}



/* ❤️ CORAZONES */
function drawHeartCloud(){

  heartParticles = [];

  let totalHearts = 1500;
  let i = 0;

  let centerX = canvas.width/2;

  let centerY = 270;

  let heartInterval = setInterval(()=>{

    if(i >= totalHearts){
  clearInterval(heartInterval);

  // ✅ GUARDAR TODO EL ÁRBOL + CORAZÓN
  bufferCtx.clearRect(0, 0, bufferCanvas.width, bufferCanvas.height);
  bufferCtx.drawImage(canvas, 0, 0);

  setTimeout(() => {
    slideTreeWithHeart(200);
  }, 1500);

  return;
}

    let t = Math.random() * Math.PI * 2;
    let sizeFactor = Math.sqrt(Math.random());


    let x = 16 * Math.pow(Math.sin(t), 3);
    let y = -(13 * Math.cos(t) - 
             5 * Math.cos(2*t) - 
             2 * Math.cos(3*t) - 
             Math.cos(4*t));

    let scale = 13;

    let finalX = centerX + x * scale * sizeFactor;
    let finalY = centerY + y * scale * sizeFactor;

    let size = 10 + Math.random()*12;
    let color = [
        "#f0082b",
        "#ff69b4",
        "#ff85a2",
        "#ffc0cb",
        "#ff4d6d"
    ][Math.floor(Math.random()*5)];

    // 🔥 AQUÍ SE DIBUJA POCO A POCO (como antes)
    ctx.fillStyle = color;
    ctx.font = size + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("❤", finalX, finalY);

    // 🔥 Guardamos para que luego algunos puedan caer
    heartParticles.push({
      x: finalX,
      y: finalY,
      size: size,
      color: color
    });

    i++;

  }, 4);
}

function slideTreeWithHeart(distance){

  let start = 0;
  let speed = 2;

  function animate(){

    start += speed;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bufferCanvas, start, 0);

    if(start < distance){
      requestAnimationFrame(animate);
    } else {

  finalSlideX = distance;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bufferCanvas, finalSlideX, 0);

  startPetalFall();

  // 👇👇👇 AÑADE ESTO
  setTimeout(()=>{
    showText();
    showCounter();
  }, 800);
}
}
  animate();
}


function startPetalFall(){

  setInterval(()=>{

    if(heartParticles.length === 0) return;

    let randomIndex = Math.floor(Math.random() * heartParticles.length);
    let p = heartParticles[randomIndex];

    if(!p) return;

    fallingPetals.push({
      x: p.x,
      y: p.y,
      size: p.size + 6,
      color: p.color,
      drift: Math.random()*1 + 0.5,
      fall: Math.random()*2 + 2
    });

  }, 250);

  animatePetals(); // 👈 IMPORTANTÍSIMO
}


function animatePetals(){

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 👇 usar la misma posición final
  ctx.drawImage(bufferCanvas, finalSlideX, 0);

  for(let i = 0; i < fallingPetals.length; i++){

    let p = fallingPetals[i];

    ctx.fillStyle = p.color;
    ctx.font = p.size + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("❤", p.x, p.y);

    p.x -= p.drift;
    p.y += p.fall;

    if(p.y > canvas.height){
      fallingPetals.splice(i, 1);
      i--;
    }
  }

  requestAnimationFrame(animatePetals);
}

function showText(){

  const fullText =
`Para el amor de mi vida:

Si pudiera elegir un lugar
seguro, sería a tu lado.

Cuanto más tiempo estoy
contigo más te amo.

— I Love You!`;

  text.innerHTML = "";   // importante
  text.style.opacity = 1;

  let i = 0;

  const typing = setInterval(() => {

    const char = fullText[i];

    // si es espacio, lo convertimos en &nbsp;
    if(char === " "){
      text.innerHTML += "&nbsp;";
    }else if(char === "\n"){
      text.innerHTML += "<br>";
    }else{
      text.innerHTML += char;
    }

    i++;

    if(i >= fullText.length){
      clearInterval(typing);
    }

  }, 45);
}


function showCounter(){

  const counter = document.getElementById("counter");

  const startDate = new Date("2023-02-14T00:00:00"); // ← cámbiala

  counter.style.opacity = 1;

  setInterval(()=>{
    const now = new Date();
    let diff = now - startDate;

    let seconds = Math.floor(diff / 1000);
    let minutes = Math.floor(seconds / 60);
    let hours   = Math.floor(minutes / 60);
    let days    = Math.floor(hours / 24);

    hours %= 24;
    minutes %= 60;
    seconds %= 60;

    counter.innerText =
`Mi amor por ti comenzó hace...
${days} días ${hours} horas ${minutes} minutos ${seconds} segundos`;
  }, 1000);
}

window.onload = () => {
  setTimeout(()=>{
    box.style.opacity = 1;
    box.style.transform = "translate(-50%,-50%) scale(1)";
  }, 300);
};

window.addEventListener("DOMContentLoaded", () => {

  const yesBtn = document.getElementById("yesBtn");
  const noBtn = document.getElementById("noBtn");
  const card = document.getElementById("valentineCard");
  const catImg = document.getElementById("catImg");
  const box = document.getElementById("box"); // ✅ IMPORTANTE

  let yesScale = 1;
  let noScale = 1;
  const maxQuestions = 8;

  const sadTexts = [
    "¿Estás segura? 🥺",
    "Piénsalo otra vez… 💔",
    "El gatito está triste 😿",
    "Mira esos ojitos 🥹",
    "No me rompas el corazón 💔",
    "Yo ya me había ilusionado…",
    "Duele más de lo que crees 😔",
    "Última oportunidad 😞"
  ];

const catImages = [
  "imagen1.jpg", // inicio
  "imagen2.jpg",
  "imagen3.jpg",
  "imagen4.jpg",
  "imagen5.jpg",
  "imagen6.jpg",
  "imagen7.jpg"
];

let clickCount = 0;
let maxNo = 6; // cantidad de NO antes del final

noBtn.addEventListener("click", () => {
  clickCount++;

  const title = card.querySelector("h2");

  // Cambiar texto triste
  title.innerText = sadTexts[Math.min(clickCount, sadTexts.length - 1)];

  // Mostrar imagen según NO
  if (clickCount <= maxNo) {
    catImg.src = catImages[clickCount];
  }

  // Agrandar Sí y achicar No
  yesScale += 0.3;
  noScale -= 0.15;

  yesBtn.style.transform = `scale(${yesScale})`;
  noBtn.style.transform = `scale(${Math.max(noScale, 0.4)})`;

  // Mover botón NO
  if (clickCount < maxNo) {
    noBtn.style.position = "absolute";
    noBtn.style.left = Math.random() * 70 + "%";
    noBtn.style.top = Math.random() * 70 + "%";
  }

  // FINAL MALVADO 😈
  if (clickCount >= maxNo) {
    title.innerText = "Ya no me dejas otra opción 😈💘";
    catImg.src = "imagen7.jpg"; // gato enojado
    noBtn.style.display = "none";
    yesBtn.style.transform = "scale(2.5)";
  }
});



  // BOTÓN SÍ
  yesBtn.addEventListener("click", () => {
    stopRoses(); // ❌ MATAR ROSAS
    const title = card.querySelector("h2");
    const desc = card.querySelector("p");

    title.innerText = "Sabía que dirías que sí 😍";
    desc.innerText = "Entra ya… 💖";

    setTimeout(() => {
      card.style.opacity = 0;
      card.style.transform = "scale(1.2)";
    }, 800);

    setTimeout(() => {
      card.style.display = "none"; // ✅ mejor que remove
      box.style.display = "block";
      box.style.opacity = 1;
      box.style.transform = "translate(-50%,-50%) scale(1)";
    }, 1600);
  });

});


function startRoses() {
  if (roseInterval) return;

  roseInterval = setInterval(() => {
    const rose = document.createElement("div");
    rose.className = "rose";
    rose.innerText = Math.random() > 0.5 ? "🌹" : "💖";

    rose.style.left = Math.random() * 100 + "vw";
    rose.style.animationDuration = (3 + Math.random() * 4) + "s";

    document.body.appendChild(rose);
    setTimeout(() => rose.remove(), 8000);
  }, 150);
}

function stopRoses() {
  clearInterval(roseInterval);
  roseInterval = null;
  document.querySelectorAll(".rose").forEach(r => r.remove());
}

// 🌹 ROSAS DESDE QUE ABRE LA PÁGINA
window.addEventListener("DOMContentLoaded", () => {
  startRoses();
});

