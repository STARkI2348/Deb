const LAST_TRICK_BONUS = 10;
const BZV_PENALTY = 50;

let targetScore = 501;
let score1 = 0;
let score2 = 0;
let isFinished = false;

const targetButtons = [...document.querySelectorAll(".target-btn")];
const resetMatchBtn = document.querySelector("#resetMatchBtn");
const winnerBanner = document.querySelector("#winnerBanner");
const currentTargetEl = document.querySelector("#currentTargetEl");

const p1Card = document.querySelector("#p1Card");
const p2Card = document.querySelector("#p2Card");
const p1NameEl = document.querySelector("#p1Name");
const p2NameEl = document.querySelector("#p2Name");
const p1ScoreEl = document.querySelector("#p1Score");
const p2ScoreEl = document.querySelector("#p2Score");

const p1RoundTotalEl = document.querySelector("#p1RoundTotal");
const p2RoundTotalEl = document.querySelector("#p2RoundTotal");
const roundForm = document.querySelector("#roundForm");
const submitRoundBtn = document.querySelector("#submitRoundBtn");

const playerBoxes = [...document.querySelectorAll(".player-box")];
const biteCheckboxes = playerBoxes.map((box) => box.querySelector(".bite-cb"));

function intDiv(a, b) {
  return Math.trunc(a / b);
}

function syncBiteCheckboxes() {
  const [bite1, bite2] = biteCheckboxes;
  if (!bite1 || !bite2) return;

  bite1.disabled = bite2.checked;
  bite2.disabled = bite1.checked;
}

function getRawBoxPoints(box) {
  const trickPoint = Number(box.querySelector(".trick-input").value) || 0;
  const hasLastTrick = box.querySelector(".last-trick-cb").checked ? LAST_TRICK_BONUS : 0;
  const checkboxesPoints = [...box.querySelectorAll(".bonus-cb:checked")].reduce(
    (sum, cb) => sum + Number(cb.dataset.points || 0),
    0
  );
  return trickPoint + hasLastTrick + checkboxesPoints;
}

function calculateRoundDeltas(box1, box2) {
  const raw1 = getRawBoxPoints(box1);
  const raw2 = getRawBoxPoints(box2);

  const bite1 = box1.querySelector(".bite-cb").checked;
  const bite2 = box2.querySelector(".bite-cb").checked;

  const bzv1 = box1.querySelector(".bzv-cb").checked;
  const bzv2 = box2.querySelector(".bzv-cb").checked;

  let delta1 = raw1;
  let delta2 = raw2;

  if (bite1) {
    delta2 += delta1;
    delta1 = 0;
  } else if (bite2) {
    delta1 += delta2;
    delta2 = 0;
  }

  if (bzv1) delta1 -= BZV_PENALTY;
  if (bzv2) delta2 -= BZV_PENALTY;

  return [delta1, delta2];
}

function updateRoundPreviews() {
  const [box1, box2] = playerBoxes;
  const [delta1, delta2] = calculateRoundDeltas(box1, box2);

  const formatDelta = (n) => (n >= 0 ? `+${n}` : `${n}`);
  p1RoundTotalEl.textContent = `За раздачу: ${formatDelta(delta1)}`;
  p2RoundTotalEl.textContent = `За раздачу: ${formatDelta(delta2)}`;
}

function clearRoundForm() {
  playerBoxes.forEach((box) => {
    box.querySelector(".trick-input").value = 0;
    box.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = false;
      cb.disabled = false;
    });
  });
  syncBiteCheckboxes();
  updateRoundPreviews();
}

function syncTargetButtons() {
  targetButtons.forEach((btn) => {
    const btnTarget = Number(btn.dataset.target);
    btn.classList.toggle("is-active", btnTarget === targetScore);
  });

  if (currentTargetEl) {
    currentTargetEl.textContent = targetScore;
  }
}

function renderGame() {
  p1ScoreEl.textContent = score1;
  p2ScoreEl.textContent = score2;

  const name1 = p1NameEl?.textContent.trim() || "Игрок 1";
  const name2 = p2NameEl?.textContent.trim() || "Игрок 2";

  p1Card.classList.remove("score-card--winner");
  p2Card.classList.remove("score-card--winner");
  winnerBanner.classList.add("hidden");
  submitRoundBtn.disabled = false;

  if (score1 >= targetScore && score2 >= targetScore && score1 === score2) {
    isFinished = false;
    submitRoundBtn.disabled = false;
    winnerBanner.classList.remove("hidden");
    winnerBanner.textContent = `Равный счёт выше цели (${score1})! Дополнительная раздача для определения победителя.`;
    return;
  }

  if (score1 >= targetScore || score2 >= targetScore) {
    isFinished = true;
    submitRoundBtn.disabled = true;
    winnerBanner.classList.remove("hidden");
    if (score1 > score2) {
      p1Card.classList.add("score-card--winner");
      winnerBanner.textContent = `Игра окончена! Победитель ${name1} (${score1} очков)`;
    } else {
      p2Card.classList.add("score-card--winner");
      winnerBanner.textContent = `Игра окончена! Победитель ${name2} (${score2} очков)`;
    }
  } else {
    isFinished = false;
  }
}

playerBoxes.forEach((box) => {
  box.querySelector(".trick-input").addEventListener("input", updateRoundPreviews);

  box.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.classList.contains("bite-cb")) {
        syncBiteCheckboxes();
      }
      updateRoundPreviews();
    });
  });
});

targetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextTarget = Number(btn.dataset.target);
    if (!Number.isFinite(nextTarget)) return;

    targetScore = nextTarget;
    syncTargetButtons();
    renderGame();
  });
});

roundForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (isFinished) return;

  const [box1, box2] = playerBoxes;
  const [delta1, delta2] = calculateRoundDeltas(box1, box2);

  score1 += delta1;
  score2 += delta2;

  let exactResetMessage = "";
  const exact1 = score1 === targetScore;
  const exact2 = score2 === targetScore;
  if (exact1 && !exact2) {
    score1 = 0;
    exactResetMessage = "Игрок 1 набрал ровно цель — его счёт за партию обнулён!";
  } else if (exact2 && !exact1) {
    score2 = 0;
    exactResetMessage = "Игрок 2 набрал ровно цель — его счёт за партию обнулён!";
  }

  renderGame();
  clearRoundForm();

  if (exactResetMessage && !isFinished) {
    winnerBanner.classList.remove("hidden");
    winnerBanner.textContent = exactResetMessage;
  }
});

resetMatchBtn.addEventListener("click", () => {
  score1 = 0;
  score2 = 0;
  isFinished = false;

  if (p1NameEl) p1NameEl.textContent = "Игрок 1";
  if (p2NameEl) p1NameEl.textContent = "Игрок 2";

  clearRoundForm();
  renderGame();
});

syncBiteCheckboxes();
syncTargetButtons();
updateRoundPreviews();
renderGame();
