console.log("Hello guys welcome to Minesweeper");

var WIDTH = 20;
var HEIGHT = 10;
var MINE_NUM = 20;

var MINE_BG_COLOR = "pink";
var FLAG_BG_COLOR = "gold";
var EMPTY_BG_COLOR = "lightgray";

var fg_color = {1:"blue", 2:"green", 3:"purple", 4:"olive", 5:"chocolate", 6:"magenta", 7:"darkorange", 8:"red"};
var clear_num = WIDTH * HEIGHT - MINE_NUM;
var open_num = 0;
var cells = [];

var gameover_audio = new Audio("sounds/パンチで壁を破壊.mp3");
var dig_audio = new Audio("sounds/つるはしで掘る3.mp3");
var flag_audio = new Audio("sounds/旗を指す1.mp3");

function Cell(i, j) {
    this.mine = false;
    this.mine_num = 0;
    this.label = null;
    this.place_i = i;
    this.place_j = j;
}

Cell.prototype.create_cell = function() {
    var div = document.createElement("div");
    div.className = "cell";
    div.style.background = EMPTY_BG_COLOR;
    div.style.gridColumn = this.place_i + 1;
    div.style.gridRow = this.place_j + 1;
    div.dataset.i = this.place_i;
    div.dataset.j = this.place_j;
    div.addEventListener("click", open_cell);
    div.addEventListener("contextmenu", raise_flag);
    document.getElementById("grid").appendChild(div);
    this.label = div;
};

Cell.prototype.open = function() {
    var text, bg, fg;
    if (this.mine === true) {
        text = "x";
        bg = MINE_BG_COLOR;
        fg = "darkred";
    } else if (this.mine_num === 0) {
        text = "";
        bg = EMPTY_BG_COLOR;
        fg = "black";
    } else {
        text = this.mine_num;
        bg = EMPTY_BG_COLOR;
        fg = fg_color[this.mine_num];
    }
    this.label.textContent = text;
    this.label.style.background = bg;
    this.label.style.color = fg;
    this.label.className = "cell sunken";
};

Cell.prototype.flag = function() {
    if (!this.label.classList.contains("cell") || this.label.classList.contains("sunken")) {
        return;
    }
    if (this.label.textContent !== "F") {
        this.label.textContent = "F";
        this.label.style.background = FLAG_BG_COLOR;
    } else {
        this.label.textContent = "";
        this.label.style.background = EMPTY_BG_COLOR;
    }
};

Cell.prototype.delete = function() {
    if (this.label && this.label.parentNode) {
        this.label.parentNode.removeChild(this.label);
    }
};

function isRaised(cell) {
    return !cell.label.classList.contains("sunken");
}

function open_neighbor(i, j) {
    if (!(j >= 0 && i >= 0 && j < HEIGHT && i < WIDTH)) {
        return;
    }
    if (cells[j][i].mine === true) {
        return;
    }
    if (!isRaised(cells[j][i])) {
        return;
    }

    cells[j][i].open();
    open_num += 1;

    if (cells[j][i].mine_num === 0) {
        open_neighbor(i-1, j-1);
        open_neighbor(i, j-1);
        open_neighbor(i+1, j-1);
        open_neighbor(i-1, j);
        open_neighbor(i+1, j);
        open_neighbor(i-1, j+1);
        open_neighbor(i-1, j+1);
        open_neighbor(i, j+1);
        open_neighbor(i+1, j+1);
    }
}

function open_all() {
    for (var y = 0; y < HEIGHT; y++) {
        for (var x = 0; x < WIDTH; x++) {
            cells[y][x].open();
        }
    }
}

function get_position(event) {
    var label = event.currentTarget;
    var i = parseInt(label.dataset.i);
    var j = parseInt(label.dataset.j);
    return [i, j];
}

function open_cell(event) {
    var pos = get_position(event);
    var i = pos[0];
    var j = pos[1];

    if (cells[j][i].mine === true) {
        gameover_audio.currentTime = 0;
        gameover_audio.play();
        open_all();
        alert("地雷を開けてしまった!");
        return;
    }

    cells[j][i].open();
    open_num += 1;

    dig_audio.currentTime = 0;
    dig_audio.play();

    if (cells[j][i].mine_num === 0) {
        open_neighbor(i-1, j-1);
        open_neighbor(i, j-1);
        open_neighbor(i+1, j-1);
        open_neighbor(i-1, j);
        open_neighbor(i+1, j);
        open_neighbor(i-1, j+1);
        open_neighbor(i, j+1);
        open_neighbor(i+1, j+1);
    }

    if (open_num === clear_num) {
        open_all();
        alert("おめでとう!");
        return;
    }
}

function raise_flag(event) {
    event.preventDefault();
    var pos = get_position(event);
    var i = pos[0];
    var j = pos[1];
    cells[j][i].flag();
    flag_audio.currentTime = 0;
    flag_audio.play();
}

function create_game() {
    // セルサイズを画面幅に応じて動的計算
    var availableWidth = window.innerWidth * 0.95;
    var availableHeight = (window.innerHeight - 60) * 0.95;
    var cellW = Math.floor(availableWidth / WIDTH);
    var cellH = Math.floor(availableHeight / HEIGHT);
    var cellSize = Math.max(16, Math.min(cellW, cellH, 40));

    // CSSに反映
    var style = document.getElementById("dynamic-cell-style");
    if (!style) {
        style = document.createElement("style");
        style.id = "dynamic-cell-style";
        document.head.appendChild(style);
    }
    style.textContent = `.cell { width: ${cellSize}px; height: ${cellSize}px; line-height: ${cellSize}px; font-size: ${Math.max(10, cellSize - 8)}px; }`;
    open_num = 0;
    cells = [];

    var grid = document.getElementById("grid");
    grid.innerHTML = "";
    grid.style.gridTemplateColumns = "repeat(" + WIDTH + ", auto)";
    grid.style.gridTemplateRows = "repeat(" + HEIGHT + ", auto)";

    var tmp_cells;
    for (var j = 0; j < HEIGHT; j++) {
        tmp_cells = [];
        for (var i = 0; i < WIDTH; i++) {
            var c = new Cell(i, j);
            tmp_cells.push(c);
            tmp_cells[i].create_cell();
        }
        cells.push(tmp_cells.slice());
    }

    var num = 0;
    while (num < MINE_NUM) {
        var j2 = Math.floor(Math.random() * HEIGHT);
        var i2 = Math.floor(Math.random() * WIDTH);
        if (cells[j2][i2].mine === false) {
            cells[j2][i2].mine = true;
            num += 1;
        }
    }

    for (var j3 = 0; j3 < HEIGHT; j3++) {
        for (var i3 = 0; i3 < WIDTH; i3++) {
            if (cells[j3][i3].mine === true) {
                continue;
            }
            var count = 0;
            for (var y = -1; y <= 1; y++) {
                for (var x = -1; x <= 1; x++) {
                    if (y !== 0 || x !== 0) {
                        if (j3+y >= 0 && i3+x >= 0 && j3+y < HEIGHT && i3+x < WIDTH) {
                            if (cells[j3+y][i3+x].mine === true) {
                                count += 1;
                            }
                        }
                    }
                }
            }
            cells[j3][i3].mine_num = count;
        }
    }
}

// Menu
function toggleMenu() {
    var dropdown = document.getElementById("menu-dropdown");
    dropdown.classList.toggle("show");
}

document.addEventListener("click", function(e) {
    var menuBtn = document.getElementById("menu-button");
    var dropdown = document.getElementById("menu-dropdown");
    if (!menuBtn.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.remove("show");
    }
});

// Settings
function changeSettings() {
    document.getElementById("settings-overlay").style.display = "flex";
}

function readSetting() {
    var sp1 = document.getElementById("sp1");
    var sp2 = document.getElementById("sp2");
    var sp3 = document.getElementById("sp3");

    for (var y = 0; y < HEIGHT; y++) {
        for (var x = 0; x < WIDTH; x++) {
            cells[y][x].delete();
        }
    }

    HEIGHT = parseInt(sp1.value);
    WIDTH = parseInt(sp2.value);
    MINE_NUM = parseInt(sp3.value);
    clear_num = WIDTH * HEIGHT - MINE_NUM;

    create_game();
    document.getElementById("settings-overlay").style.display = "none";
}

function endGame() {
    window.close();
    alert("ウィンドウを閉じることができません。タブを手動で閉じてください。");
}

// Start
create_game();
