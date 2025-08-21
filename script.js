
const canvas = document.getElementById("canvas");
const startButton = document.getElementById("start-button");
const mainmenu = document.querySelector(".mainmenu");
const scoredisplay = document.getElementById("highscore");
const ctx = canvas.getContext("2d");
class bird {
    constructor(x, y, width, height, speed, direction, velocityY, gravity, jumppower, maxvelocityY = 7, jumping = false, jumpduration = 5, jumptimer = 0) {
        this.x = x;
        this.width = width;
        this.height = height;
        this.y = y;
        this.speed = speed;
        this.direction = direction;
        this.velocityY = velocityY;
        this.gravity = gravity;
        this.jumppower = jumppower;
        this.maxvelocityY = maxvelocityY;
        this.jumping = jumping;
        this.jumpduration = jumpduration;
        this.jumptimer = jumptimer;

    }
    move() {
        if (jumpbutton) {
            this.jumping = true;
        }
        if (this.jumping) {
            if (this.jumptimer < this.jumpduration) {
                this.velocityY = -this.jumppower;
                jumpbutton = false;
                this.jumptimer++;
            }
            else {
                this.jumping = false;
                this.jumptimer = 0;
            }

        }
        if (this.velocityY < this.maxvelocityY) {
            this.velocityY += this.gravity;
        }
        this.y += this.velocityY;
    }
    draw() {
        ctx.fillStyle = "red";
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

class pipes {
    constructor(x, y, width, height, gap, isscored = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.gap = gap;
        this.isscored = isscored;
    }
    draw() {
        ctx.fillStyle = "green";
        ctx.fillRect(this.x, this.y, this.width, this.height);

        const bottomPipeY = this.y + this.height + this.gap;
        const bottomPipeHeight = canvas.height - bottomPipeY;

        ctx.fillRect(this.x, bottomPipeY, this.width, bottomPipeHeight);
    }

    move() {
        this.x -= boxspeed;
    }

}

let startButtonClicked = false;

let defultboxwidth = 30;
let defultboxheight = 1000;
let boxspeed = 2.5;
let boxX = canvas.width / 2 - defultboxwidth;
let boxY = canvas.height / 2 - defultboxheight;
let allpipes = [];
let minimumpipegap = 200;
let minimumpipeamount = 10;
let pipegenerationtimer = 0;
let pipegenerationduration = 180;


let birdwidth = 20;
let birdheight = 20;
let birdspeed = 2;
let birdX = canvas.width / 2 - birdwidth;
let birdY = canvas.height / 2 - birdheight;
let jumpbutton = false;
let gravity = 0.4;
let flappy;
let points = 0;
let highscore = 0;


document.addEventListener("keydown", (event) => {
    if (event.key === " ") {
        jumpbutton = true;
    }
});
document.addEventListener("keyup", (event) => {
    if (event.key === " ") {
        jumpbutton = false;
    }
});

function startGame() {

    if (!startButtonClicked) {
        startButtonClicked = true;
        flappy = new bird(birdX, birdY, birdwidth, birdheight, birdspeed, 0.2, 0, garvity, 13);
        mainmenu.style.display = "none";
        canvas.style.display = "block";
    }
}


function update() {
    flappy.move();
    if (flappy.y > canvas.height) {
        flappy.y = 0;
    }
    if (flappy.y < 0) {
        flappy.y = canvas.height;
    }
    if (allpipes.length < minimumpipeamount && pipegenerationtimer > pipegenerationduration) {

        const pipeMargin = 60;
        const randomHeightRange = canvas.height - (2 * pipeMargin) - minimumpipegap;
        const topPipeHeight = Math.random() * randomHeightRange + pipeMargin;

        allpipes.push(new pipes(canvas.width, 0, defultboxwidth, topPipeHeight, minimumpipegap));

        pipegenerationtimer = 0;
    } pipegenerationtimer++;
    allpipes.forEach((pipe) => {
        pipe.move();
        if (pipe.x < 0) {
            allpipes.shift();
        }
    });
}

function collision() {
    for (let i = 0; i < allpipes.length; i++) {
        const pipe = allpipes[i];
        const isAlignedHorizontally = flappy.x + flappy.width > pipe.x && flappy.x < pipe.x + pipe.width;
        if (isAlignedHorizontally) {
            if (flappy.y < pipe.y + pipe.height) {
                console.log("Collision with TOP pipe");
                return true;
            }
            const bottomPipeY = pipe.y + pipe.height + pipe.gap;
            if (flappy.y + flappy.height > bottomPipeY) {
                console.log("Collision with BOTTOM pipe");
                return true;
            }
            if (flappy.y + flappy.height < bottomPipeY && flappy.y > pipe.y + pipe.height) {
                console.log("Collision with gap");
                return false;
            }
        }
    }
    if (flappy.y + flappy.height > canvas.height || flappy.y < 0) {
        console.log("Collision with canvas boundary");

        return true;
    }
}

function pointscount() {
    allpipes.forEach((pipe) => {
        if (flappy.x + flappy.width > pipe.x && !pipe.isscored) {
            points++;
            console.log(points);
            pipe.isscored = true;
        }
    });
}

function gameover() {
    if (collision()) {
        console.log("game over");
        allpipes = [];
        flappy = new bird(birdX, birdY, birdwidth, birdheight, birdspeed, 0.2, 0, 0, 13);
        canvas.style.display = "none";
        mainmenu.style.display = "flex";
        startButtonClicked = false;
        if (points > highscore) {
            highscore = points - 1;
        }
        scoredisplay.textContent = `High Score: ${highscore}`;
        points = 0;
    }

}


function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    flappy.draw();
    allpipes.forEach((pipe) => {
        pipe.draw();
    });
}

function drawScore() {
    if (startButtonClicked) {
        ctx.fillStyle = "black";
        ctx.font = "20px Arial";
        ctx.fillText(`Points: ${points}`, 10, 20);
    }
}

function gameloop() {
    startButton.addEventListener("click", startGame);
    if (startButtonClicked) {
        draw();
        drawScore();
        update();
        collision();
        pointscount();
        gameover();
    }
    requestAnimationFrame(gameloop);

}

gameloop();