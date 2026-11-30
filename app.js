
var numSelected = null;
var tileSelected = null;
var errors = 0;
var isGuessMode = false;

var board = [];
var solution = [];

window.onload = function() {
    generateSudoku(40); // 40 = number of empty squares (adjust for difficulty) 30 = easy, 40 = med, 50 = hard
    setGame();

    const guessBtn = document.getElementById("guess-btn");
    if (guessBtn) {
        guessBtn.addEventListener("click", function() {
            isGuessMode = !isGuessMode;
            this.classList.toggle("active", isGuessMode);
        });
    }

    const newGameBtn = document.getElementById("new-game-btn");
    if (newGameBtn) {
        newGameBtn.addEventListener("click", function() {
            newGame(40);
        });
    }

    document.addEventListener("keydown", function(e) {
        if ((e.key === "Backspace" || e.key === "Delete") && tileSelected) {
            if (tileSelected.classList.contains("tile-guess") || tileSelected.classList.contains("tile-wrong")) {
                clearTile(tileSelected);
            }
        }
    });
};

// --- SUDOKU GENERATOR ---

function generateSudoku(emptySpaces) {
    // 1. Create an empty 9x9 grid
    let grid = Array.from({ length: 9 }, () => Array(9).fill(0));

    // 2. Fill the grid with a complete, valid solution
    fillGrid(grid);

    // 3. Save the completed grid as the solution (formatted as strings)
    solution = grid.map(row => row.join(""));

    // 4. Remove numbers to create the playable board
    let puzzleGrid = grid.map(row => [...row]);
    let removed = 0;
    while (removed < emptySpaces) {
        let r = Math.floor(Math.random() * 9);
        let c = Math.floor(Math.random() * 9);
        if (puzzleGrid[r][c] !== "-") {
            puzzleGrid[r][c] = "-";
            removed++;
        }
    }

    // 5. Save the puzzle grid as strings matching your original format
    board = puzzleGrid.map(row => row.join(""));
}

function fillGrid(grid) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (grid[r][c] === 0) {
                let nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                for (let num of nums) {
                    if (isValid(grid, r, c, num)) {
                        grid[r][c] = num;
                        if (fillGrid(grid)) {
                            return true;
                        }
                        grid[r][c] = 0; // Backtrack if stuck
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function isValid(grid, row, col, num) {
    // Check row & column
    for (let i = 0; i < 9; i++) {
        if (grid[row][i] === num || grid[i][col] === num) {
            return false;
        }
    }
    // Check 3x3 box
    let startRow = Math.floor(row / 3) * 3;
    let startCol = Math.floor(col / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
            if (grid[r][c] === num) {
                return false;
            }
        }
    }
    return true;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function newGame(emptySpaces = 40) {
    errors = 0;
    tileSelected = null;
    document.getElementById("errors").innerText = errors;
    document.getElementById("board").innerHTML = "";
    document.getElementById("digits").innerHTML = "";

    if (numSelected) {
        numSelected.classList.remove("number-selected");
        numSelected = null;
    }

    generateSudoku(emptySpaces);
    setGame();
}

// --- EXISTING GAME LOGIC ---

function setGame() {
    for (let i = 1; i <= 9; i++) {
        let number = document.createElement("div");
        number.id = i;
        number.innerText = i;
        number.addEventListener("click", selectNumber);
        number.classList.add("number");
        document.getElementById("digits").appendChild(number);
    }

    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            let tile = document.createElement("div");
            tile.id = r.toString() + "-" + c.toString();
            if (board[r][c] != "-") {
                tile.innerText = board[r][c];
                tile.classList.add("tile-start");
            }
            if (r == 2 || r == 5) {
                tile.classList.add("horizontal-line");
            }
            if (c == 2 || c == 5) {
                tile.classList.add("vertical-line");
            }
            
            tile.addEventListener("click", selectTile);
            
            tile.addEventListener("contextmenu", function(e) {
                e.preventDefault();
                if (this.classList.contains("tile-guess")) {
                    clearTile(this);
                }
            });

            tile.classList.add("tile");
            document.getElementById("board").appendChild(tile);
        }
    }
}

function selectNumber() {
    if (numSelected == this) {
        numSelected.classList.remove("number-selected");
        numSelected = null;
        return;
    }

    if (numSelected != null) {
        numSelected.classList.remove("number-selected");
    }
    numSelected = this;
    numSelected.classList.add("number-selected");
}

function clearTile(tile) {
    tile.innerText = "";
    tile.classList.remove("tile-guess", "tile-wrong");
}

function selectTile() {
    if (tileSelected != null) {
        tileSelected.classList.remove("tile-selected");
    }
    tileSelected = this;
    tileSelected.classList.add("tile-selected");

    if (this.classList.contains("tile-start")) {
        return;
    }

    if (isGuessMode && this.classList.contains("tile-guess")) {
        if (!numSelected || this.innerText == numSelected.id) {
            clearTile(this);
            return;
        }
    }

    if (!numSelected) {
        return;
    }

    let isEditable = this.innerText == "" || this.classList.contains("tile-guess") || this.classList.contains("tile-wrong");
    if (!isEditable) {
        return;
    }

    let coords = this.id.split("-");
    let r = parseInt(coords[0]);
    let c = parseInt(coords[1]);

    if (isGuessMode) {
        this.innerText = numSelected.id;
        this.classList.add("tile-guess");
        if (solution[r][c] != numSelected.id) {
            this.classList.add("tile-wrong");
        } else {
            this.classList.remove("tile-wrong");
        }
        return;
    }

    this.classList.remove("tile-guess");

    if (solution[r][c] == numSelected.id) {
        this.innerText = numSelected.id;
        this.classList.remove("tile-wrong");
        
        // Check if the player won after placing a valid number
        if (checkWin()) {
            winGame();
        }
    } else {
        this.innerText = numSelected.id;
        this.classList.add("tile-wrong");
        errors += 1;
        document.getElementById("errors").innerText = errors;
    }
}


function checkWin() {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            let tile = document.getElementById(r.toString() + "-" + c.toString());
            
            // If the tile doesn't match the solution OR is still marked as a guess, they haven't won yet
            if (tile.innerText != solution[r][c] || tile.classList.contains("tile-guess")) {
                return false;
            }
        }
    }
    return true;
}


function winGame() {
    const endGameMessage = document.getElementById("win");
    endGameMessage.innerText = "Congratulations! You Win!";
    
    // Optional: Deselect any active numbers/tiles so the board looks clean
    if (numSelected) {
        numSelected.classList.remove("number-selected");
        numSelected = null;
    }
    if (tileSelected) {
        tileSelected.classList.remove("tile-selected");
        tileSelected = null;
    }
}
