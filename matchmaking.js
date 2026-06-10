const TicTacToeGame = require('./game');

const queue = [];
const activeRooms = new Map();
const socketRoom = new Map();

function addToQueue(socket, io) {
  if (socketRoom.has(socket.id) || queue.includes(socket)) return;

  if (queue.length > 0) {
    const opponent = queue.shift();

    const roomId = `room-${opponent.id}-${socket.id}`;
    const game = new TicTacToeGame();

    const players = Math.random() < 0.5
      ? { X: opponent, O: socket }
      : { X: socket, O: opponent };

    activeRooms.set(roomId, { game, players });
    socketRoom.set(opponent.id, roomId);
    socketRoom.set(socket.id, roomId);

    opponent.join(roomId);
    socket.join(roomId);

    opponent.emit('game-start', { symbol: players.X === opponent ? 'X' : 'O', roomId });
    socket.emit('game-start', { symbol: players.X === socket ? 'X' : 'O', roomId });
  } else {
    queue.push(socket);
    socket.emit('waiting');
  }
}

function removeFromQueue(socket) {
  const index = queue.indexOf(socket);
  if (index !== -1) {
    queue.splice(index, 1);
  }
}

function handleDisconnect(socket, io) {
  removeFromQueue(socket);

  const roomId = socketRoom.get(socket.id);
  if (!roomId) return;

  const room = activeRooms.get(roomId);
  if (room) {
    const { players } = room;
    const opponent = players.X.id === socket.id ? players.O : players.X;
    socketRoom.delete(opponent.id);
    opponent.emit('opponent-left');
  }

  activeRooms.delete(roomId);
  socketRoom.delete(socket.id);
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, activeRooms, socketRoom };
