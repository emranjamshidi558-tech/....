const boardElement = document.getElementById("board");
const blueScoreElement = document.getElementById("blueScore");
const redScoreElement = document.getElementById("redScore");
const bluePowerElement = document.getElementById("bluePower");
const redPowerElement = document.getElementById("redPower");
const blueTurnElement = document.getElementById("blueTurn");
const redTurnElement = document.getElementById("redTurn");
const roundLabel = document.getElementById("roundLabel");
const statusText = document.getElementById("statusText");
const helpDialog = document.getElementById("helpDialog");
const resultDialog = document.getElementById("resultDialog");

const SIZE = 6;
const TURNS_PER_ROUND = 6;
let cells = [];
let currentPlayer = "blue";
let moveCount = 0;
let round = 1;
let gameOver = false;
let bluePower = 10;
let redPower = 10;

function createBoard() {
  boardElement.innerHTML = "";
  cells = Array(SIZE * SIZE).fill(null);

  for (let index = 0; index < SIZE * SIZE; index += 1) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell";
    cell.setAttribute("aria-label", `خانه ${index + 1}`);
    cell.addEventListener("click", () => play(index));
    boardElement.appendChild(cell);
  }
}

function play(index) {
  if (gameOver || cells[index]) return;

  cells[index] = currentPlayer;
  boardElement.children[index].classList.add(currentPlayer);

  if (currentPlayer === "blue") {
    bluePower -= 1;
  } else {
    redPower -= 1;
  }

  conquerNeighbors(index);
  moveCount += 1;
  updateScores();

  if (moveCount >= TURNS_PER_ROUND * 3) {
    finishGame();
    return;
  }

  if (moveCount > 0 && moveCount % TURNS_PER_ROUND === 0) {
    round += 1;
  }

  currentPlayer = currentPlayer === "blue" ? "red" : "blue";
  updateInterface();
}

function neighborIndexes(index) {
  const row = Math.floor(index / SIZE);
  const column = index % SIZE;
  const neighbors = [];

  if (row > 0) neighbors.push(index - SIZE);
  if (row < SIZE - 1) neighbors.push(index + SIZE);
  if (column > 0) neighbors.push(index - 1);
  if (column < SIZE - 1) neighbors.push(index + 1);

  return neighbors;
}

function conquerNeighbors(index) {
  const neighbors = neighborIndexes(index);
  const enemy = currentPlayer === "blue" ? "red" : "blue";
  const enemyNeighbors = neighbors.filter((neighborIndex) => cells[neighborIndex] === enemy);

  if (enemyNeighbors.length >= 2) {
    enemyNeighbors.forEach((neighborIndex) => {
      cells[neighborIndex] = currentPlayer;
      boardElement.children[neighborIndex].classList.remove(enemy);
      boardElement.children[neighborIndex].classList.add(currentPlayer);
    });
  }
}

function countTerritories(player) {
  return cells.filter((owner) => owner === player).length;
}

function updateScores() {
  const blueCount = countTerritories("blue");
  const redCount = countTerritories("red");
  blueScoreElement.textContent = `${blueCount} قلمرو`;
  redScoreElement.textContent = `${redCount} قلمرو`;
  bluePowerElement.textContent = String(Math.max(0, bluePower));
  redPowerElement.textContent = String(Math.max(0, redPower));
}

function updateInterface() {
  roundLabel.textContent = `دور ${round}`;

  if (currentPlayer === "blue") {
    statusText.textContent = "نوبت بازیکن آبی";
    blueTurnElement.textContent = "نوبت شما";
    blueTurnElement.classList.remove("inactive");
    redTurnElement.textContent = "منتظر بمانید";
    redTurnElement.classList.add("inactive");
  } else {
    statusText.textContent = "نوبت بازیکن قرمز";
    redTurnElement.textContent = "نوبت شما";
    redTurnElement.classList.remove("inactive");
    blueTurnElement.textContent = "منتظر بمانید";
    blueTurnElement.classList.add("inactive");
  }
}

function finishGame() {
  gameOver = true;
  const blueCount = countTerritories("blue");
  const redCount = countTerritories("red");
  const resultTitle = document.getElementById("resultTitle");
  const resultText = document.getElementById("resultText");

  if (blueCount === redCount) {
    resultTitle.textContent = "نبرد مساوی شد!";
  } else if (blueCount > redCount) {
    resultTitle.textContent = "آبی فاتح شد!";
  } else {
    resultTitle.textContent = "قرمز فاتح شد!";
  }

  resultText.textContent = `نتیجه نهایی: آبی ${blueCount} — قرمز ${redCount}`;
  statusText.textContent = "نبرد پایان یافت";
  blueTurnElement.textContent = "پایان نبرد";
  redTurnElement.textContent = "پایان نبرد";
  resultDialog.showModal();
}

function restartGame() {
  currentPlayer = "blue";
  moveCount = 0;
  round = 1;
  gameOver = false;
  bluePower = 10;
  redPower = 10;
  resultDialog.close();
  createBoard();
  updateScores();
  updateInterface();
  statusText.textContent = "جایگاه خود را انتخاب کنید";
}

document.getElementById("closeHelp").addEventListener("click", () => helpDialog.close());
document.getElementById("startGame").addEventListener("click", () => helpDialog.close());
document.getElementById("restartGame").addEventListener("click", restartGame);
document.getElementById("helpButton").addEventListener("click", () => helpDialog.showModal());
document.getElementById("soundButton").addEventListener("click", (event) => {
  event.currentTarget.textContent =
    event.currentTarget.textContent === "◖◗" ? "×" : "◖◗";
});

createBoard();
updateScores();
updateInterface();
