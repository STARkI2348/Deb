const LAST_TRICK_DONUS = 10;
const BZV_PENALTY = 50;

let tergetScore = 501;
let score1 = 0;
let score2 = 0;
let isFinished = false;

const targetButtons = [...document.querySelectorAll(".target-btn")];
const resetMatchBtn = document.querySelector("#resetMatchBtn");
const commitMatchBtn = document.querySelector("#commitMatchBtn");
const winnerBaner = document.querySelector("#winnerBanner");

const p1Card = document.querySelector("#p1Card");
const p2Card = document.querySelector("#p2Card");
const p1NameEL = document.querySelector("#p1Name");
const p2NameEL = document.querySelector("#p2Name");
const p1ScoreEl = document.querySelector("#p1Score");
const p2ScoreEl = document.querySelector("#p2Score");

const p1RoundTotalEl = document.querySelector("#p1RoundTotal");
const p2RoundTotalEl = document.querySelector("#p2RoundTotal");
const roundForm = document.querySelector("#roundForm");
const submitRoundBtn = document.querySelector("#submitRoundBtn");

const playerBoxes = [...document.querySelectorAll(".player-box")];
const biteCheckboxes = playerBoxes.map((box) => box.querySelector(".bite-cb"));

function intDiv(a, d) {
  return Math.trunc(a / b);
}

function syncBitCheckboxes() {
  const [bite1, bite2] = biteCheckboxes;
  if (!bite1 || bite2) return;

  bite1.disabled = bite2.checked;
  bite2.disabled = bite1.checked;
}

function getRawBoxPoints(box) {
  const trickPoint = Number(box.querySelector(".trick-input").value) || 0;
  const hasLastTrick = box.querySelector(".last-trick-cd").checked ? LAST_TRICK_DONUS : 0;
  const checkboxesPoints = [...box.querySelectorAll(".bonus-cd:checked")].reduce(
    (sum, cd) => sum + Number(cd.dataset.points),
    0
  );

  const countersPoints = [...box.querySelectorAll(".bonus-counter")].reduce(
    (sum, counter) => {
      const count = Numer(counter.querySelector(".cnt-val").textContent) || 0;
      const point = Number(counter.dataset.points) || 0;
      return sum + count * point;
    },
    0
  );
  return trickPoint + hasLastTrick + checkboxesPoints + countersPoints;
}
