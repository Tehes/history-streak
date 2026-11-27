import historicalDates from "../data/dates.json" with { type: "json" };

const highScoreKey = "annodomini.highscore";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timelineCards = [];
let drawPile = [];
let currentCard;
let points = 0;
let highScore = 0;

const timeline = document.querySelector("#timeline");
const feedback = document.querySelector("#feedback");
const hand = document.querySelector("#hand");
const cardStack = document.querySelector("#cardStack");
const progress = document.querySelector("#progress");
const cardTemplate = document.querySelector("#cardTemplate");
const result = document.querySelector("#result");
const score = document.querySelector("#score");
const highScoreResult = document.querySelector("#highScore");
const newGameButton = document.querySelector("#newGame");

function drawCard() {
	if (drawPile.length === 0) {
		drawPile = [...historicalDates];

		for (let index = drawPile.length - 1; index > 0; index--) {
			const randomIndex = Math.floor(Math.random() * (index + 1));
			[drawPile[index], drawPile[randomIndex]] = [drawPile[randomIndex], drawPile[index]];
		}
	}

	return drawPile.pop();
}

function readHighScore() {
	try {
		const savedScore = Number(localStorage.getItem(highScoreKey));
		return Number.isSafeInteger(savedScore) && savedScore > 0 ? savedScore : 0;
	} catch (error) {
		console.warn("Could not read the high score.", error);
		return 0;
	}
}

function renderTimeline(finished = false) {
	timeline.classList.toggle("finished", finished);
	timeline.replaceChildren();

	for (let index = 0; index <= timelineCards.length; index++) {
		if (!finished) {
			const previous = timelineCards[index - 1];
			const next = timelineCards[index];
			const gap = document.createElement("button");
			gap.type = "button";
			gap.className = "gap";
			gap.textContent = "+";
			gap.title = previous && next
				? `Zwischen ${previous.card.date} und ${next.card.date}`
				: previous
				? `Nach ${previous.card.date}`
				: `Vor ${next.card.date}`;
			gap.addEventListener("click", (event) => {
				placeCard(index, event.detail === 0);
			});
			timeline.append(gap);
		}

		if (index < timelineCards.length) {
			const { card, misplaced } = timelineCards[index];
			const element = cardTemplate.content.firstElementChild.cloneNode(true);
			element.classList.toggle("misplaced", misplaced);
			element.querySelector("p").textContent = card.desc;

			const time = element.querySelector("time");
			time.textContent = card.date;
			time.dateTime = String(card.date).padStart(4, "0");
			element.querySelector(".source").href = card.source;

			timeline.append(element);
		}
	}
}

function showNextCard() {
	currentCard = drawCard();
	const element = cardTemplate.content.firstElementChild.cloneNode(true);
	element.querySelector("p").textContent = currentCard.desc;
	element.querySelector(".answer").remove();
	cardStack.replaceChildren(element);
	progress.textContent = `${points} richtig · Highscore: ${highScore}`;
}

function finishGame() {
	highScore = Math.max(highScore, readHighScore());
	const newHighScore = points > highScore;
	if (newHighScore) {
		highScore = points;
		try {
			localStorage.setItem(highScoreKey, String(highScore));
		} catch (error) {
			console.warn("Could not save the high score.", error);
		}
	}

	score.textContent = `${points} richtig`;
	highScoreResult.textContent = `${newHighScore ? "Neuer Highscore" : "Highscore"}: ${highScore}`;
	hand.hidden = true;
	cardStack.replaceChildren();
	result.hidden = false;
}

function centerCard(container, card, behavior = reducedMotion.matches ? "auto" : "smooth") {
	const cardBounds = card.getBoundingClientRect();
	const containerLeft = container.getBoundingClientRect().left;
	container.scrollTo({
		left: container.scrollLeft + cardBounds.left - containerLeft + (cardBounds.width - container.clientWidth) / 2,
		behavior,
	});
}

function placeCard(index, keyboard) {
	const card = currentCard;
	const previousYear = timelineCards[index - 1]?.card.date ?? -Infinity;
	const nextYear = timelineCards[index]?.card.date ?? Infinity;
	const correct = previousYear <= card.date && card.date <= nextYear;

	timelineCards.splice(index, 0, { card, misplaced: !correct });

	renderTimeline(!correct);
	feedback.textContent = correct ? `Richtig eingeordnet (${card.date}).` : "Spiel beendet.";

	if (correct) {
		points++;
		showNextCard();
	} else {
		finishGame();
	}

	const placedCard = timeline.querySelectorAll(".card")[index];
	centerCard(timeline, placedCard);

	if (keyboard) {
		const nextButton = correct ? placedCard.previousElementSibling : newGameButton;
		nextButton.focus({ preventScroll: correct });
	}
}

function startGame(keyboard = false) {
	drawPile = [];
	points = 0;
	highScore = Math.max(highScore, readHighScore());
	timelineCards.splice(0, timelineCards.length, { card: drawCard(), misplaced: false });

	feedback.textContent = "Ordne die Karten mit + von alt nach neu ein. Der erste Fehler beendet das Spiel.";
	hand.hidden = false;
	result.hidden = true;

	renderTimeline();
	showNextCard();
	centerCard(timeline, timeline.querySelector(".card"), "auto");
	if (keyboard) {
		timeline.querySelector(".gap").focus();
	}
}

function init() {
	timeline.addEventListener("click", (event) => {
		const card = event.target.closest(".card");
		if (card && !event.target.closest("a")) {
			centerCard(timeline, card);
		}
	});

	newGameButton.addEventListener("click", (event) => {
		startGame(event.detail === 0);
	});
	startGame();
}

init();
