const socket = io();

const statusEl = document.getElementById('status');
const findGameBtn = document.getElementById('find-game-btn');
const replayBtn = document.getElementById('replay-btn');
const cells = document.querySelectorAll('.cell');

let mySymbol = null;
let currentTurn = null;
let roomId = null;
let board = Array(9).fill(null);

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

findGameBtn.addEventListener('click', () => {
  socket.emit('find-game');
  statusEl.textContent = "Recherche d'un adversaire...";
  findGameBtn.disabled = true;
  findGameBtn.classList.add('searching');
});

replayBtn.addEventListener('click', () => {
  replayBtn.hidden = true;
  mySymbol = null;
  currentTurn = null;
  roomId = null;
  board = Array(9).fill(null);
  resetBoard();
  socket.emit('find-game');
  statusEl.textContent = "Recherche d'un adversaire...";
  findGameBtn.classList.add('searching');
});

cells.forEach((cell) => {
  cell.addEventListener('click', () => {
    const index = parseInt(cell.dataset.index, 10);
    if (currentTurn !== mySymbol || board[index] !== null) return;
    socket.emit('make-move', { index, roomId });
  });
});

socket.on('waiting', () => {
  statusEl.textContent = "En attente d'un autre joueur...";
});

socket.on('game-start', ({ symbol, roomId: id }) => {
  mySymbol = symbol;
  roomId = id;
  currentTurn = 'X';
  board = Array(9).fill(null);
  findGameBtn.classList.remove('searching');
  resetBoard();
  updateTurnStatus();
});

socket.on('move-made', ({ index, symbol, board: newBoard }) => {
  board = newBoard;
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol.toLowerCase());
  cell.disabled = true;
  currentTurn = symbol === 'X' ? 'O' : 'X';
  updateTurnStatus();
});

socket.on('game-over', ({ winner, isDraw }) => {
  statusEl.removeAttribute('data-turn');
  if (isDraw) {
    statusEl.textContent = 'Match nul !';
  } else if (winner === mySymbol) {
    statusEl.textContent = 'Vous avez gagné !';
    highlightWinner(winner);
  } else {
    statusEl.textContent = 'Vous avez perdu.';
    highlightWinner(winner);
  }
  disableBoard();
  replayBtn.hidden = false;
});

socket.on('opponent-left', () => {
  statusEl.removeAttribute('data-turn');
  statusEl.textContent = 'Adversaire déconnecté.';
  disableBoard();
  replayBtn.hidden = false;
});

function updateTurnStatus() {
  if (currentTurn === mySymbol) {
    statusEl.textContent = "C'est votre tour.";
    statusEl.dataset.turn = `my-${mySymbol}`;
  } else {
    statusEl.textContent = "Tour de l'adversaire...";
    statusEl.removeAttribute('data-turn');
  }
}

function resetBoard() {
  cells.forEach((cell) => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.disabled = false;
  });
}

function disableBoard() {
  cells.forEach((cell) => { cell.disabled = true; });
}

function highlightWinner(winner) {
  const line = WINNING_LINES.find(([a, b, c]) =>
    board[a] === winner && board[b] === winner && board[c] === winner
  );
  if (line) {
    line.forEach((i) => cells[i].classList.add('winner'));
  }
}
