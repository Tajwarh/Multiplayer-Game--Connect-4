"use strict";

window.addEventListener("load", () => {
  const ROWS = 6;
  const COLS = 7;

  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("status");
  const resetBtn = document.getElementById("resetBtn");
  const showHints = document.getElementById("showHints");

  let game = null;

  function createGame() {
    return {
      grid: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
      current: 1,
      gameOver: false,
      winner: 0,
      winningCells: []
    };
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function buildBoard() {
    boardEl.innerHTML = "";
    boardEl.style.setProperty("--rows", ROWS);
    boardEl.style.setProperty("--cols", COLS);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.row = r;
        cell.dataset.col = c;

        const hole = document.createElement("div");
        hole.className = "hole";
        cell.appendChild(hole);

        boardEl.appendChild(cell);
      }
    }
  }

  function clearHover() {
    boardEl.querySelectorAll(".cell.col-hover").forEach((cell) => {
      cell.classList.remove("col-hover");
    });
  }

  function highlightColumn(col) {
    if (!showHints.checked) return;
    clearHover();
    boardEl.querySelectorAll(`.cell[data-col="${col}"]`).forEach((cell) => {
      cell.classList.add("col-hover");
    });
  }

  function showWinner() {
    boardEl.querySelectorAll(".cell.win").forEach((cell) => {
      cell.classList.remove("win");
    });

    for (const spot of game.winningCells) {
      const cell = boardEl.querySelector(
        `.cell[data-row="${spot.r}"][data-col="${spot.c}"]`
      );
      if (cell) cell.classList.add("win");
    }
  }

  function addPiece(row, col, player) {
    const cell = boardEl.querySelector(
      `.cell[data-row="${row}"][data-col="${col}"]`
    );
    if (!cell) return;

    const oldPiece = cell.querySelector(".piece");
    if (oldPiece) oldPiece.remove();

    const piece = document.createElement("div");
    piece.className = `piece ${player === 1 ? "p1" : "p2"} drop`;
    cell.appendChild(piece);
  }

  function findRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (game.grid[r][col] === 0) return r;
    }
    return -1;
  }

  function insideBoard(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS;
  }

  function checkLine(r, c, dr, dc, player) {
    const cells = [{ r, c }];
    let row = r + dr, col = c + dc;
    while (insideBoard(row, col) && game.grid[row][col] === player) {
      cells.push({ r: row, c: col });
      row += dr; col += dc;
    }
    row = r - dr; col = c - dc;
    while (insideBoard(row, col) && game.grid[row][col] === player) {
      cells.unshift({ r: row, c: col });
      row -= dr; col -= dc;
    }
    return cells;
  }

  function checkWinner(row, col, player) {
    const dirs = [
      { dr: 0, dc: 1 },   // horizontal
      { dr: 1, dc: 0 },   // vertical
      { dr: 1, dc: 1 },   // diagonal down-right
      { dr: 1, dc: -1 }   // diagonal down-left
    ];

    for (const dir of dirs) {
      const line = checkLine(row, col, dir.dr, dir.dc, player);
      if (line.length >= 4) {
        game.winningCells = line;
        return player;
      }
    }

    // Check for tie
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (game.grid[r][c] === 0) return 0;
      }
    }
    return 3; // tie
  }

  function dropPiece(col) {
    if (game.gameOver) return;
    if (col < 0 || col >= COLS) return;

    const row = findRow(col);
    if (row === -1) {
      setStatus("Column full!");
      return;
    }

    const player = game.current;
    game.grid[row][col] = player;
    addPiece(row, col, player);

    const winner = checkWinner(row, col, player);

    if (winner === 1 || winner === 2) {
      game.gameOver = true;
      game.winner = winner;
      showWinner();
      setStatus(`Player ${winner} wins!`);
    } else if (winner === 3) {
      game.gameOver = true;
      game.winner = 3;
      setStatus("It's a draw!");
    } else {
      game.current = game.current === 1 ? 2 : 1;
      setStatus(`Player ${game.current}'s turn`);
    }
  }

  // Event Listeners
  boardEl.addEventListener("click", (e) => {
    const cell = e.target.closest(".cell");
    if (!cell) return;
    dropPiece(Number(cell.dataset.col));
  });

  boardEl.addEventListener("mousemove", (e) => {
    const cell = e.target.closest(".cell");
    if (!cell) return;
    highlightColumn(Number(cell.dataset.col));
  });

  boardEl.addEventListener("mouseleave", clearHover);

  window.addEventListener("keydown", (e) => {
    if (e.key >= "1" && e.key <= "3") {
      dropPiece(Number(e.key) - 1);
    }
  });

  resetBtn.addEventListener("click", () => {
    game = createGame();
    buildBoard();
    setStatus("Player 1's turn");
  });

  showHints.addEventListener("change", clearHover);

  // Initialize
  game = createGame();
  buildBoard();
  setStatus("Player 1's turn");
});