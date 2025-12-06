// --- Configuration ---
const GRID_SIZE = 3; 
const TILE_COUNT = GRID_SIZE * GRID_SIZE;
const GAME_TIME_SECONDS = 30; 

// --- Image Management ---
const IMAGE_FILES = [
    'powerbank.jpg', 
    'powerbank1.jpg', 
    'powerbank2.jpg', 
    'powerbank3.jpg', 
    'powerbank4.jpg'
];
let currentImageIndex = IMAGE_FILES.length - 1; 
const IMAGE_DISPLAY_SIZE = 400; 

// --- DOM Elements ---
const puzzleGrid = document.getElementById('puzzle-grid');
const timerDisplay = document.getElementById('timer');
const startButton = document.getElementById('start-button');
const messages = document.getElementById('messages');
// New DOM elements for the popup
const resultPopup = document.getElementById('result-popup'); // Renamed from winPopup
const popupTitle = document.getElementById('popup-title');
const popupMessage = document.getElementById('popup-message');
const popupButton = document.getElementById('popup-button'); // Added button element

// --- Game State ---
let tiles = []; 
let timer;
let timeLeft = GAME_TIME_SECONDS;
let isGameActive = false;
let selectedTile = null; 

// --- Initialization & Rendering (No changes needed) ---

function createSolution() {
    tiles = Array.from({ length: TILE_COUNT }, (_, i) => i);
}

function renderTiles(currentTiles) {
    puzzleGrid.innerHTML = '';
    
    const currentImageFile = IMAGE_FILES[currentImageIndex]; 
    const tileSize = IMAGE_DISPLAY_SIZE / GRID_SIZE;

    document.documentElement.style.setProperty('--image-size', `${IMAGE_DISPLAY_SIZE}px`); 
    document.documentElement.style.setProperty('--grid-count', `${GRID_SIZE}`); 

    currentTiles.forEach((tileIndex, positionIndex) => {
        const tile = document.createElement('div');
        tile.classList.add('tile');
        
        tile.id = `tile-${tileIndex}`; 
        tile.dataset.correctIndex = tileIndex;
        tile.dataset.currentIndex = positionIndex; 

        tile.style.backgroundImage = `url('${currentImageFile}')`; 
        tile.style.backgroundSize = `${IMAGE_DISPLAY_SIZE}px ${IMAGE_DISPLAY_SIZE}px`;

        const row = Math.floor(tileIndex / GRID_SIZE);
        const col = tileIndex % GRID_SIZE;
        const xOffset = col * tileSize;
        const yOffset = row * tileSize;
        
        tile.style.backgroundPosition = `-${xOffset}px -${yOffset}px`;

        if (isGameActive) {
            tile.addEventListener('click', handleTileClick);
        }

        puzzleGrid.appendChild(tile);
    });
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]]; 
    }
}

// --- Game Logic (No changes needed) ---

function handleTileClick(event) {
    if (!isGameActive) return;

    const clickedTile = event.currentTarget;

    if (!selectedTile) {
        selectedTile = clickedTile;
    } 
    else if (selectedTile !== clickedTile) {
        swapTiles(selectedTile, clickedTile);
        selectedTile = null; 
    } 
    else {
        selectedTile = null;
    }
}

function swapTiles(tileA, tileB) {
    const indexA = parseInt(tileA.dataset.currentIndex);
    const indexB = parseInt(tileB.dataset.currentIndex);
    
    [tiles[indexA], tiles[indexB]] = [tiles[indexB], tiles[indexA]];
    
    checkWinCondition(); 

    if (isGameActive) {
        renderTiles(tiles); 
    }
}

function checkWinCondition() {
    let correctCount = 0;
    
    for (let i = 0; i < TILE_COUNT; i++) {
        if (tiles[i] === i) {
            correctCount++;
        }
    }

    if (correctCount === TILE_COUNT) {
        winGame();
    }
}

// --- Image Cycling and Timer (No changes needed) ---

function cycleImage() {
    currentImageIndex = (currentImageIndex + 1) % IMAGE_FILES.length;
}

function startTimer() {
    timeLeft = GAME_TIME_SECONDS;
    timerDisplay.textContent = `Time: ${formatTime(timeLeft)}`;

    timer = setInterval(() => {
        if (!isGameActive) {
            clearInterval(timer);
            return;
        }

        timeLeft--;
        timerDisplay.textContent = `Time: ${formatTime(timeLeft)}`;

        if (timeLeft <= 0) {
            clearInterval(timer);
            loseGame();
        }
    }, 1000);
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

function startGame() {
    isGameActive = true;
    messages.textContent = 'Puzzle active... Go!';
    startButton.textContent = 'Restart';
    messages.style.color = '#007bff';
    
    cycleImage(); 

    clearInterval(timer);
    startTimer();

    createSolution();
    shuffle(tiles);
    renderTiles(tiles);
}

// Function to close the popup and automatically start the next game
function closePopup() {
    resultPopup.style.display = 'none';
    startGame();
}

function endGame(win) {
    isGameActive = false;
    clearInterval(timer);
    startButton.textContent = 'Play Again';
    
    document.querySelectorAll('.tile').forEach(tile => {
        tile.removeEventListener('click', handleTileClick);
    });

    messages.textContent = ''; // Clear small message under grid

    // Set class for title color (Green for win, Red for loss)
    popupTitle.classList.remove('win-title', 'loss-title');

    if (win) {
        // WINNING SCENARIO: Show Solved Image and Popup
        createSolution(); 
        renderTiles(tiles);
        
        const timeTaken = GAME_TIME_SECONDS - timeLeft;
        
        popupTitle.textContent = "You Won!";
        popupTitle.classList.add('win-title');
        popupMessage.textContent = `You solved the puzzle in ${timeTaken} seconds!`;
        popupButton.textContent = "Play Next Puzzle";
    } else {
        // LOSING SCENARIO: Clear Grid and Show Popup
        puzzleGrid.innerHTML = ''; 
        
        popupTitle.textContent = "Sorry Time is up!";
        popupTitle.classList.add('loss-title');
        popupMessage.textContent = 'You did not solve the puzzle in time. Click "Try Again" to play the next image.';
        popupButton.textContent = "Try Again";
    }
    
    // Show the result popup for both scenarios
    resultPopup.style.display = 'flex'; 
}

function winGame() {
    endGame(true);
}

function loseGame() {
    endGame(false);
}

// Initial setup
timerDisplay.textContent = `Time: ${formatTime(GAME_TIME_SECONDS)}`;