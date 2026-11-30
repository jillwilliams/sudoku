const endGameMessage = document.getElementById("errors");
var numSelected = null;
var tileSelected = null;
var errors = 0;
var isGuessMode = false; 

var board = [
    "--74916-5",
    "2---6-3-9",
    "-----7-1-",
    "-586----4",
    "--3----9-",
    "--62--187",
    "9-4-7---2",
    "67-83----",
    "81--45---"
];

var solution = [
    "387491625",
    "241568379",
    "569327418",
    "758619234",
    "123784596",
    "496253187",
    "934176852",
    "675832941",
    "812945763"
];

window.onload = function() {
    setGame();

    const guessBtn = document.getElementById("guess-btn");
    if (guessBtn) {
        guessBtn.addEventListener("click", function() {
            isGuessMode = !isGuessMode;
            this.classList.toggle("active", isGuessMode);
        });
    }
};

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
            tile.classList.add("tile");
            document.getElementById("board").appendChild(tile);
        }
    }
}

function selectNumber() {
    if (numSelected != null) {
        numSelected.classList.remove("number-selected");
    }
    numSelected = this;
    numSelected.classList.add("number-selected");
}

function selectTile() {
    if (!numSelected || this.classList.contains("tile-start")) {
        return;
    }

    // Allow overwriting a guess or a wrong number, but block overwriting a confirmed answer
    let isEditable = this.innerText == "" || this.classList.contains("tile-guess") || this.classList.contains("tile-wrong");
    if (!isEditable) {
        return;
    }

    let coords = this.id.split("-");
    let r = parseInt(coords[0]);
    let c = parseInt(coords[1]);

    if (isGuessMode) {
        // Toggle off if clicking the same guessed number again
        if (this.classList.contains("tile-guess") && this.innerText == numSelected.id) {
            this.innerText = "";
            this.classList.remove("tile-guess", "tile-wrong");
        } else {
            this.innerText = numSelected.id;
            this.classList.add("tile-guess");

            if (solution[r][c] != numSelected.id) {
                this.classList.add("tile-wrong");
            } else {
                this.classList.remove("tile-wrong");
            }
        }
        return;
    }

    // Normal placement mode
    this.classList.remove("tile-guess");

    if (solution[r][c] == numSelected.id) {
        this.innerText = numSelected.id;
        this.classList.remove("tile-wrong");
    } else {
        this.innerText = numSelected.id;
        this.classList.add("tile-wrong");
        errors += 1;
        document.getElementById("errors").innerText = errors;
    }
}
