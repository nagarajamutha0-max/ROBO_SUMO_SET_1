// Game State
let gameState = {
    p1Score: 0,
    p2Score: 0,
    isMatchActive: false,
    p1Name: "PLAYER 1",
    p2Name: "PLAYER 2",
    audioEnabled: true
};

// DOM Elements
const scoreP1El = document.getElementById('score-p1');
const scoreP2El = document.getElementById('score-p2');
const p1Panel = document.getElementById('p1-panel');
const p2Panel = document.getElementById('p2-panel');
const overlayContainer = document.getElementById('overlay-container');
const overlayText = document.getElementById('overlay-text');
const winnerContainer = document.getElementById('winner-announcement');
const winnerNameEl = document.getElementById('winner-name');
const p1Input = document.getElementById('p1-name-input');
const p2Input = document.getElementById('p2-name-input');
const p1NameDisplay = p1Panel.querySelector('.character-name');
const p2NameDisplay = p2Panel.querySelector('.character-name');
const btnAudio = document.getElementById('btn-audio');
const fadeOverlay = document.getElementById('fade-overlay');

// Media Elements
const introVideoContainer = document.getElementById('intro-video-container');
const introVideo = document.getElementById('intro-video');
const audioFight = document.getElementById('audio-fight');
const audioKO = document.getElementById('audio-ko');
const audioWin = document.getElementById('audio-win');
const audioClick = document.getElementById('audio-click');
const audioGameover = document.getElementById('audio-gameover');
const audioDraw = document.getElementById('audio-draw'); // New
const bgMusic = document.getElementById('bg-music');
const musicVolSlider = document.getElementById('music-volume');
const btnMusicMute = document.getElementById('btn-music-mute');

let musicEnabled = true;
bgMusic.volume = 0.5; // Default from HTML

// Round Lights (3 per player)
const p1Lights = document.querySelectorAll('#p1-rounds .round-light');
const p2Lights = document.querySelectorAll('#p2-rounds .round-light');

// --- Audio Helper ---
function playAudio(element) {
    if (!gameState.audioEnabled) return;
    if (element) {
        element.currentTime = 0;
        element.volume = 1.0;
        element.play().catch(e => console.log("Audio play failed:", e));
    }
}

function toggleAudio() {
    gameState.audioEnabled = !gameState.audioEnabled;
    btnAudio.innerText = gameState.audioEnabled ? "AUDIO: ON" : "AUDIO: OFF";
    btnAudio.style.background = gameState.audioEnabled ? "#d4a017" : "#555";
}

function toggleMusicMute() {
    musicEnabled = !musicEnabled;
    if (musicEnabled) {
        bgMusic.muted = false;
        btnMusicMute.innerText = "MUSIC: ON";
        btnMusicMute.style.background = "#444";
        btnMusicMute.style.color = "#fff";
    } else {
        bgMusic.muted = true;
        btnMusicMute.innerText = "MUSIC: OFF";
        btnMusicMute.style.background = "#555";
        btnMusicMute.style.color = "#888";
    }
}

// Volume Slider
musicVolSlider.addEventListener('input', (e) => {
    bgMusic.volume = e.target.value;
});

// --- Logic ---

function updateNames() {
    gameState.p1Name = p1Input.value || "PLAYER 1";
    gameState.p2Name = p2Input.value || "PLAYER 2";
    p1NameDisplay.innerText = gameState.p1Name;
    p2NameDisplay.innerText = gameState.p2Name;
}

function updateScore(player, change) {
    if (player === 'p1') {
        gameState.p1Score += change;
        if (gameState.p1Score < 0) gameState.p1Score = 0;
        if (gameState.p1Score > 3) gameState.p1Score = 3;

        scoreP1El.innerText = gameState.p1Score;
        updateLights('p1', gameState.p1Score);
        triggerScoreAnim(scoreP1El);

        if (gameState.p1Score === 3 && gameState.isMatchActive) {
            setTimeout(() => endMatch(), 500);
        }
    } else {
        gameState.p2Score += change;
        if (gameState.p2Score < 0) gameState.p2Score = 0;
        if (gameState.p2Score > 3) gameState.p2Score = 3;

        scoreP2El.innerText = gameState.p2Score;
        updateLights('p2', gameState.p2Score);
        triggerScoreAnim(scoreP2El);

        if (gameState.p2Score === 3 && gameState.isMatchActive) {
            setTimeout(() => endMatch(), 500);
        }
    }
}

function updateLights(player, score) {
    const lights = player === 'p1' ? p1Lights : p2Lights;
    lights.forEach((light, index) => {
        if (index < score) {
            light.classList.add('active');
        } else {
            light.classList.remove('active');
        }
    });
}

function triggerScoreAnim(element) {
    element.classList.remove('score-pump');
    void element.offsetWidth;
    element.classList.add('score-pump');
}

function resetScores() {
    gameState.p1Score = 0;
    gameState.p2Score = 0;
    scoreP1El.innerText = '0';
    scoreP2El.innerText = '0';
    updateLights('p1', 0);
    updateLights('p2', 0);

    overlayContainer.classList.add('hidden');
    winnerContainer.classList.add('hidden');
    fadeOverlay.classList.remove('active');
    introVideoContainer.classList.add('hidden');

    // Stop video
    introVideo.pause();
    introVideo.currentTime = 0;

    p1Panel.style.opacity = '1';
    p2Panel.style.opacity = '1';
    p1Panel.style.transform = 'scale(1)';
    p2Panel.style.transform = 'scale(1)';
    overlayText.className = 'overlay-text';

    // Stop audio
    [audioFight, audioKO, audioWin, audioClick, audioGameover, audioDraw].forEach(a => {
        if (a) {
            a.pause();
            a.currentTime = 0;
        }
    });

    // Stop Music
    bgMusic.pause();
    bgMusic.currentTime = 0;
}

function startMatch() {
    if (gameState.isMatchActive) return;

    // Validation
    const p1Name = p1Input.value.trim();
    const p2Name = p2Input.value.trim();

    if (p1Name === "PLAYER 1" || p1Name === "" || p2Name === "PLAYER 2" || p2Name === "") {
        alert("Please enter custom names for BOTH players before starting!");
        p1Input.style.borderColor = "red";
        p2Input.style.borderColor = "red";
        setTimeout(() => {
            p1Input.style.borderColor = "#444";
            p2Input.style.borderColor = "#444";
        }, 2000);
        return;
    }

    gameState.isMatchActive = true;
    resetScores();

    // Play Video First
    introVideo.muted = false;
    introVideoContainer.classList.remove('hidden');
    introVideo.play().catch(e => {
        console.log("Video fail:", e);
        runFightSequence();
    });

    introVideo.onended = () => {
        runFightSequence();
    };
}

function runFightSequence() {
    introVideoContainer.classList.add('hidden');
    overlayContainer.classList.remove('hidden');

    // Sequence: Ready -> Fight
    setTimeout(() => showOverlay('anim-ready'), 400);
    setTimeout(() => {
        showOverlay('anim-fight');
        playAudio(audioFight);

        // START MUSIC (Looping)
        if (musicEnabled) {
            bgMusic.play().catch(e => console.log("Music play fail:", e));
        }
    }, 2500);

    setTimeout(() => {
        overlayContainer.classList.add('hidden');
    }, 3500);
}

function showOverlay(animClass) {
    overlayText.className = 'overlay-text';
    void overlayText.offsetWidth;
    overlayText.classList.add(animClass);
}

function endMatch() {
    gameState.isMatchActive = false;
    overlayContainer.classList.remove('hidden');
    winnerContainer.classList.add('hidden');

    let winner = null;
    let endClass = '';

    if (gameState.p1Score > gameState.p2Score) {
        winner = 'p1';
        endClass = 'anim-ko';
    } else if (gameState.p2Score > gameState.p1Score) {
        winner = 'p2';
        endClass = 'anim-ko';
    } else {
        endClass = 'anim-draw';
    }

    // Play End Logic
    showOverlay(endClass);
    if (endClass === 'anim-ko') {
        playAudio(audioKO);
        document.body.classList.add('shake');
        setTimeout(() => document.body.classList.remove('shake'), 500);
    } else if (endClass === 'anim-draw') {
        playAudio(audioDraw);
    }

    setTimeout(() => {
        fadeOverlay.classList.add('active');
        overlayText.classList.remove(endClass);
        overlayText.classList.add('hidden');
    }, 2000);

    setTimeout(() => {
        if (winner) {
            const name = winner === 'p1' ? gameState.p1Name : gameState.p2Name;
            winnerNameEl.innerText = name;
            winnerContainer.classList.remove('hidden');

            // STOP MUSIC & Play Win
            bgMusic.pause();
            bgMusic.currentTime = 0;
            playAudio(audioWin);

            // 1. Show Winner for 4 seconds, then Hide
            setTimeout(() => {
                winnerContainer.classList.add('hidden');
            }, 4000);

            // 2. Wait 0.5 seconds AFTER hiding (4s + 0.5s = 4.5s total wait), then Game Over
            setTimeout(() => {
                showOverlay('anim-gameover');
                playAudio(audioGameover);
            }, 4500);
        }
    }, 3000);
}

// Attach Click Sounds to ALL Buttons
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        playAudio(audioClick);
    });
});

// Expose
window.changeScore = updateScore;
window.startMatch = startMatch;
window.endMatch = endMatch;
window.resetScores = resetScores;
window.toggleAudio = toggleAudio;
window.updateNames = updateNames;
