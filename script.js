const arena = document.querySelector('#arena');
const orbWrap = document.querySelector('#orbWrap');
const orb = document.querySelector('#orb');
const startButton = document.querySelector('#start');
const message = document.querySelector('#message');
const scoreDisplay = document.querySelector('#score');
const timeDisplay = document.querySelector('#time');
const streakDisplay = document.querySelector('#streak');
const levelDisplay = document.querySelector('#level');
const bestDisplay = document.querySelector('#best');
const speedLabel = document.querySelector('#speedLabel');
const multiplierDisplay = document.querySelector('#multiplier');
const gameState = document.querySelector('#gameState');
const liveDot = document.querySelector('.live-dot');

let score = 0;
let streak = 0;
let seconds = 30;
let level = 1;
let active = false;
let countdown;
let hideTimer;
let best = Number(localStorage.getItem('orbitRushBest') || 0);
bestDisplay.textContent = String(best).padStart(3, '0');

function showOrb() {
  if (!active) return;
  const edge = 44;
  const x = edge + Math.random() * Math.max(1, arena.clientWidth - edge * 2);
  const y = 50 + Math.random() * Math.max(1, arena.clientHeight - 100);
  orbWrap.style.left = `${x}px`;
  orbWrap.style.top = `${y}px`;
  orbWrap.style.animationDuration = `${Math.max(.55, 2.2 - level * .12)}s`;
  orbWrap.hidden = false;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (!active) return;
    streak = 0;
    streakDisplay.textContent = '×0';
    showOrb();
  }, Math.max(700, 2100 - level * 140));
}

function finishGame() {
  active = false;
  clearInterval(countdown);
  clearTimeout(hideTimer);
  orbWrap.hidden = true;
  message.hidden = false;
  message.querySelector('strong').textContent = 'RUN COMPLETE';
  message.querySelector('span:last-child').textContent = `You scored ${score} points · Press launch to play again`;
  startButton.disabled = false;
  startButton.innerHTML = '<span>↻</span> PLAY AGAIN';
  gameState.textContent = 'RUN COMPLETE';
  liveDot.classList.remove('active');
  if (score > best) {
    best = score;
    localStorage.setItem('orbitRushBest', String(best));
    bestDisplay.textContent = String(best).padStart(3, '0');
  }
}

function launch() {
  clearInterval(countdown);
  clearTimeout(hideTimer);
  score = 0; streak = 0; seconds = 30; level = 1; active = true;
  scoreDisplay.textContent = '000';
  timeDisplay.textContent = '30.0';
  streakDisplay.textContent = '×0';
  levelDisplay.textContent = '01';
  speedLabel.textContent = 'LOW';
  multiplierDisplay.textContent = '×1.0';
  message.hidden = true;
  startButton.disabled = true;
  startButton.innerHTML = '<span>●</span> GAME IN PROGRESS';
  gameState.textContent = 'ARENA ACTIVE';
  liveDot.classList.add('active');
  showOrb();
  const startedAt = Date.now();
  countdown = setInterval(() => {
    const elapsed = (Date.now() - startedAt) / 1000;
    seconds = Math.max(0, 30 - elapsed);
    timeDisplay.textContent = seconds.toFixed(1);
    if (seconds <= 0) finishGame();
  }, 100);
}

orb.addEventListener('click', event => {
  event.stopPropagation();
  if (!active) return;
  clearTimeout(hideTimer);
  streak++;
  const multiplier = 1 + Math.floor(streak / 5) * .5;
  score += Math.round(10 * multiplier);
  level = Math.min(10, 1 + Math.floor(score / 60));
  scoreDisplay.textContent = String(score).padStart(3, '0');
  streakDisplay.textContent = `×${streak}`;
  levelDisplay.textContent = String(level).padStart(2, '0');
  multiplierDisplay.textContent = `×${multiplier.toFixed(1)}`;
  speedLabel.textContent = level < 4 ? 'LOW' : level < 7 ? 'MEDIUM' : 'HIGH';
  showOrb();
});

startButton.addEventListener('click', launch);
window.addEventListener('resize', () => { if (active) showOrb(); });
