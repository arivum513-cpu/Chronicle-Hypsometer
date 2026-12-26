const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const progressText = document.getElementById("progress");
const message = document.getElementById("message");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

let level = 1;
let score = 0;
let timeLeft = 60;
let target = 3;
let progress = 0;
let activations = 0;
let conveyorDirection = 1;
let conveyorSpeed = 2;
let conveyorOffset = 0;
let running = false;
let gameOver = false;
let timerInterval;

const player = {
    x: 90,
    y: 350,
    width: 35,
    height: 35,
    speed: 7
};

let keys = {};
let inkDrops = [];
let particles = [];

function setupLevel() {
    target = level === 1 ? 3 : 6;
    conveyorSpeed = level === 2 ? 4 : 2;
    progress = 0;
    activations = 0;
    player.speed = level === 2 ? 7 : 5;
    player.x = 90;
    player.y = 350;

    inkDrops = level === 1
        ? [{ x: 400, y: 345, size: 22 }]
        : [
           { x: 300, y: 345, size: 22, direction: 1,speed:2 },
{ x: 580, y: 210, size: 25, direction: -1 ,speed:3},
{ x: 730, y: 350, size: 20, direction: 1 ,speed:4}
        ];

    progressText.textContent="0/"+target;
    levelText.textContent = level;
}

function drawBackground() {
    ctx.fillStyle = "#e8d3a5";
    ctx.fillRect(0, 0, 850, 480);

    ctx.strokeStyle = "#a88952";
    ctx.lineWidth = 2;

    for (let y = 35; y < 480; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(850, y);
        ctx.stroke();
    }

    ctx.fillStyle = "#8a6137";
    ctx.font = "bold 18px Georgia";
    ctx.fillText("ANCIENT ELEVATION LABORATORY", 230, 35);
}

function drawMachine() {
    // Conveyor belt
    ctx.shadowColor = level === 2 ? "#ffd700" : "#76502f";
ctx.shadowBlur = level === 2 ? 20 : 0;

ctx.fillStyle = level === 2 ? "#b8860b" : "#76502f";
ctx.fillRect(0, 395, 850, 35);

ctx.shadowBlur = 0;
    ctx.fillStyle = "#e8bd70";

    for (let x = 10; x < 850; x += 45) {
    let beltX = (x + conveyorOffset) % 850;
    ctx.fillRect(beltX, 403, 25, 5);
}

    // Barometric tube
    ctx.shadowColor = level === 2 ? "#ffd700" : "#b8e1dc";
ctx.shadowBlur = level === 2 ? 25 : 5;

ctx.fillStyle = level === 2 ? "#ffe28a" : "#b8e1dc";
ctx.fillRect(380, 100, 75, 190);

ctx.shadowBlur = 0;

    ctx.strokeStyle = "#754c28";
    ctx.lineWidth = 5;
    ctx.strokeRect(380, 100, 75, 190);

    // Water inside tube
    ctx.shadowColor = level === 2 ? "#ffd700" : "#55a9c0";
ctx.shadowBlur = level === 2 ? 20 : 0;

ctx.fillStyle = level === 2 ? "#FFD700" : "#55a9c0";
ctx.fillRect(386, 220, 63, 64);

ctx.shadowBlur = 0;
    ctx.fillStyle = "#fff2c9";
    ctx.font = "16px Georgia";
    ctx.fillText("BOILING TUBE", 365, 85);

    // Steam
    ctx.fillStyle = "#ffffff";
    ctx.font = "24px Georgia";
    if (activations % 2 === 1) {
        ctx.fillText("♨️", 400, 180);
    }
}

function drawPlayer() {
    ctx.shadowColor = level === 2 ? "#ffd700" : "#ffcc66";
    ctx.shadowBlur = level === 2 ? 25 : 15;

    ctx.fillStyle = level === 2 ? "#d4a017" : "#713d24";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.shadowBlur = 0;

    ctx.fillStyle = level === 2 ? "#fff2a6" : "#f5d28b";
    ctx.font = "25px Arial";
    ctx.fillText("♟", player.x + 3, player.y + 27);
}

function drawInk() {
    inkDrops.forEach(drop => {
        ctx.shadowColor = "#ff6600";
        ctx.shadowBlur = 15;
        ctx.fillStyle = "#36251e";
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}
function drawParticles() {
    particles.forEach(p => {
        ctx.shadowColor = level === 2 ? "#ffd700" : "#c28a3c";
        ctx.shadowBlur = level === 2 ? 20 : 5;

        ctx.fillStyle = level === 2 ? "#fff2a6" : "#c28a3c";
        ctx.fillRect(p.x, p.y, 5, 5);

        ctx.shadowBlur = 0;
    });
}
function update() {
    if (!running) return;
    conveyorOffset = (conveyorOffset + conveyorSpeed * conveyorDirection + 45) % 45;

    if (keys["ArrowLeft"] || keys["a"]) player.x -= player.speed;
    if (keys["ArrowRight"] || keys["d"]) player.x += player.speed;
    if (keys["ArrowUp"] || keys["w"]) player.y -= player.speed;
    if (keys["ArrowDown"] || keys["s"]) player.y += player.speed;

    player.x = Math.max(0, Math.min(815, player.x));
    player.y = Math.max(55, Math.min(355, player.y));
// Move ink drops in Level 2
if (level === 2) {
    inkDrops.forEach(drop => {
        drop.x += drop.direction * drop.speed;

        if (drop.x > 830 || drop.x < 20) {
            drop.direction *= -1;
            drop.speed = Math.floor(Math.random() * 3) + 2; // Random speed betwe
        }
    });
}
    // Ink collision
    for (const drop of inkDrops) {
        const dx = player.x + 17 - drop.x;
        const dy = player.y + 17 - drop.y;

        if (Math.sqrt(dx * dx + dy * dy) < drop.size + 12) {
            endGame(false);
            return;
        }
    }

    // Move particles
    particles.forEach(p => p.y -= 2);
    particles = particles.filter(p => p.y > 0);

    draw();
    requestAnimationFrame(update);
}

function draw() {
    drawBackground();
    drawMachine();
    drawInk();
    drawParticles();
    drawPlayer();

    if (level === 2 && timeLeft <= 10 && Math.floor(Date.now() / 300) % 2 === 0) {
        ctx.fillStyle = "rgba(255, 0, 0, 0.15)";
        ctx.fillRect(0, 0, 850, 480);
    }
}

function boilTube() {
    if (!running) return;

    const nearMachine =
        player.x < 480 && player.x + player.width > 350 &&
        player.y < 320 && player.y + player.height > 80;

    if (!nearMachine) {
        message.textContent = "Move near the boiling tube first!";
        return;
    }

    progress++;
    if (level === 2) {
        timeLeft += 2;
        timerText.textContent = timeLeft;
    }
    score += level === 2 ? 20 : 10;
    activations++;

    particles.push(
        { x: 410, y: 210 },
        { x: 425, y: 190 },
        { x: 440, y: 210 }
    );

    if (level === 2 && timeLeft <= 10) {
    message.textContent = "⚠️ Hurry! Only " + timeLeft + " seconds left!";
} else {
    message.textContent = "Elevation measured successfully!";
}

    // Every third activation reverses conveyor
    if (activations % 3 === 0) {
    conveyorDirection *= -1;
    message.textContent = "⚠️ Conveyor direction reversed!";
}
    scoreText.textContent = score;
    progressText.textContent = progress+"/"+target;

    if (progress >= target) {
        if (level === 1) {
            clearInterval(timerInterval);
            level = 2;
            timeLeft = 45;
            setupLevel();
            startTimer();
            message.textContent = "Level 2! Dual lane challenge begins!";
            draw();
        } else {
            endGame(true);
        }
    }
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!running) return;

        timeLeft--;
        timerText.textContent = timeLeft;
        if (level === 2 && timeLeft <= 10) {
    message.textContent = "⚠️ Hurry! Only " + timeLeft + " seconds left!";
}

        if (timeLeft <= 0) {
            endGame(false);
        }
    }, 1000);
}

function endGame(won) {
    running = false;
    gameOver = true;
    clearInterval(timerInterval);

    message.textContent = won
        ? "🏆 Congratulations! You completed Chronicle Hypsometer!"
        : "Game Over! Try again!";
}

function startGame() {
    if (running) return;

    if (gameOver) {
        level = 1;
        score = 0;
        timeLeft = 60;
        gameOver = false;
        setupLevel();
    }

    running = true;
    message.textContent = "Measure elevation using the boiling tube!";
    scoreText.textContent = score;
    timerText.textContent = timeLeft;

    startTimer();
    draw();
    requestAnimationFrame(update);
}

function restartGame() {
    clearInterval(timerInterval);

    level = 1;
    score = 0;
    timeLeft = 60;
    running = false;
    gameOver = false;

    setupLevel();

    scoreText.textContent = score;
    timerText.textContent = timeLeft;
    message.textContent = "Press Start Game to begin!";

    draw();
}

document.addEventListener("keydown", e => {
    keys[e.key] = true;

    if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) boilTube();
    }

    if (e.key.toLowerCase() === "r") {
        restartGame();
    }
});

document.addEventListener("keyup", e => {
    keys[e.key] = false;
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);

setupLevel();
draw();