import historicalDates from "../data/dates.json" with { type: "json" };

const highScoreKey = "annodomini.highscore";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timelineCards = [];
let drawPile = [];
let currentCard;
let points = 0;
let highScore = 0;
let placementAnimation;

const timeline = document.querySelector("#timeline");
const timelineHeader = document.querySelector("#timeline_container .section-header");
const timelineHeading = timelineHeader.querySelector("h2");
const feedbackBlock = document.querySelector("#feedback");
const feedback = document.querySelector("#status") ?? feedbackBlock;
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
	element.querySelector("time").remove();
	element.querySelector(".source").remove();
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

function animatePlacement(handCard, from, placedCard) {
	const to = placedCard.getBoundingClientRect();
	if (to.bottom <= 0 || to.top >= globalThis.innerHeight) {
		return;
	}

	handCard.classList.add("in-flight");
	timeline.parentElement.append(handCard);

	const timing = { duration: 320, easing: "ease-in-out" };
	const animation = handCard.animate({
		transform: [
			`translate(${from.left}px, ${from.top}px)`,
			`translate(${to.left}px, ${to.top + (to.height - from.height) / 2}px)`,
		],
		opacity: [1, 1, 1, 0],
	}, timing);
	placedCard.animate({ opacity: [0, 0, 0, 1] }, timing);

	placementAnimation = animation;
	animation.onfinish = animation.oncancel = () => {
		handCard.remove();
		if (placementAnimation === animation) {
			placementAnimation = null;
		}
	};
}

function placeCard(index, keyboard) {
	placementAnimation?.cancel();
	const handCard = cardStack.firstElementChild;
	const handBounds = reducedMotion.matches ? null : handCard.getBoundingClientRect();
	const handVisible = handBounds && handBounds.bottom > 0 && handBounds.top < globalThis.innerHeight;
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
	centerCard(timeline, placedCard, handVisible ? "auto" : undefined);

	if (keyboard) {
		const nextButton = correct ? placedCard.previousElementSibling : newGameButton;
		nextButton.focus({ preventScroll: correct });
	}

	if (handVisible) {
		animatePlacement(handCard, handBounds, placedCard);
	}
}

function startGame(keyboard = false) {
	placementAnimation?.cancel();
	drawPile = [];
	points = 0;
	highScore = Math.max(highScore, readHighScore());
	timelineCards.splice(0, timelineCards.length, { card: drawCard(), misplaced: false });

	feedback.textContent = "";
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
	new ResizeObserver(() => {
		feedbackBlock.classList.toggle("beside-heading", feedbackBlock.offsetLeft > timelineHeading.offsetLeft);
	}).observe(timelineHeader);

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
