const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.textContent = highScore;

let snake = [];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let gameLoop;
let isGameRunning = false;
let gameSpeed = 100;

// Initialize game
function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    score = 0;
    dx = 1;
    dy = 0;
    scoreElement.textContent = score;
    createFood();
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    // Check if food spawns on snake
    snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) {
            createFood();
        }
    });
}

function drawGame() {
    if (!isGameRunning) return;

    clearCanvas();
    moveSnake();
    checkCollision();
    drawFood();
    drawSnake();
}

function clearCanvas() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        // Head is a slightly different color
        ctx.fillStyle = index === 0 ? '#00FF00' : '#00CC00'; 
        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize - 2, gridSize - 2);
        
        // Draw eyes on head
        if (index === 0) {
            ctx.fillStyle = 'black';
            const eyeSize = 4;
            // Simple logic to position eyes based on direction could be added here
            // For now just center them roughly
             ctx.fillRect(part.x * gridSize + 4, part.y * gridSize + 4, eyeSize, eyeSize);
             ctx.fillRect(part.x * gridSize + 12, part.y * gridSize + 4, eyeSize, eyeSize);
        }
    });
}

function drawFood() {
    ctx.fillStyle = 'red';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        createFood();
        // Increase speed slightly
        if (gameSpeed > 50) gameSpeed -= 1;
        clearInterval(gameLoop);
        gameLoop = setInterval(drawGame, gameSpeed);
    } else {
        snake.pop();
    }
}

function checkCollision() {
    const head = snake[0];

    // Wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
    }

    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
        }
    }
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);
    ctx.fillStyle = 'white';
    ctx.font = '40px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
    startBtn.textContent = '重新開始';
    startBtn.style.display = 'inline-block';
}

function startGame() {
    if (isGameRunning) return;
    
    initGame();
    isGameRunning = true;
    startBtn.style.display = 'none';
    gameSpeed = 100;
    
    // Focus on window so key events are captured
    window.focus();
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(drawGame, gameSpeed);
}

startBtn.addEventListener('click', startGame);

document.addEventListener('keydown', (event) => {
    if (!isGameRunning) return;

    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    const keyPressed = event.keyCode;
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = 1;
    }
});

// Initial draw to show something before start
clearCanvas();
ctx.fillStyle = 'white';
ctx.font = '20px "Press Start 2P"';
ctx.textAlign = 'center';
ctx.fillText('按開始遊戲', canvas.width / 2, canvas.height / 2);
