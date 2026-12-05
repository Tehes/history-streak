import historicalDates from "../data/dates.json" with { type: "json" };
import { initServiceWorker } from "./service-worker-registration.js";

const serviceWorkerVersion = "2026-12-05-v4";
const highScoreKey = "history-streak.highscore.strikes";
const drawnCardsKey = "history-streak.drawn-cards";
const encoder = new TextEncoder();
const tokenLength = 7;
const tokenBase = 36;
const maxStrikes = 3;
const maxShuffles = 3;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timelineCards = [];
const drawnCardKeys = new Set();
let drawPile = [];
let currentCard;
let points = 0;
let strikes = 0;
let shufflesLeft = maxShuffles;
let highScore = 0;
let placementAnimation;

const timeline = document.querySelector("#timeline");
const timelineHeader = document.querySelector("#timeline_container .section-header");
const timelineHeading = timelineHeader.querySelector("h2");
const feedbackBlock = document.querySelector("#feedback");
const feedback = document.querySelector("#status");
const cardStack = document.querySelector("#cardStack");
const strikeIcons = document.querySelectorAll("#strikes span");
const shuffleButton = document.querySelector("#shuffle");
const shuffleCount = document.querySelector("#shufflesLeft");
const progress = document.querySelector("#progress");
const cardTemplate = document.querySelector("#cardTemplate");

function getCardKey(card) {
	// FNV-1a hashes the UTF-8 text into a 32-bit value.
	let hash = 0x811c9dc5;
	for (const byte of encoder.encode(card.desc)) {
		hash = Math.imul(hash ^ byte, 0x01000193);
	}

	const token = (hash >>> 0).toString(tokenBase).padStart(tokenLength, "0");
	return `${card.date}_${token}`;
}

function shuffleDrawPile() {
	for (let index = drawPile.length - 1; index > 0; index--) {
		const randomIndex = Math.floor(Math.random() * (index + 1));
		[drawPile[index], drawPile[randomIndex]] = [drawPile[randomIndex], drawPile[index]];
	}
}

function restoreDrawPile() {
	try {
		const savedKeys = JSON.parse(sessionStorage.getItem(drawnCardsKey));
		if (!Array.isArray(savedKeys)) {
			return;
		}

		const saved = new Set(savedKeys);
		drawPile = historicalDates.filter((card) => {
			const key = getCardKey(card);
			if (saved.has(key)) {
				drawnCardKeys.add(key);
				return false;
			}
			return true;
		});
		shuffleDrawPile();
	} catch (error) {
		console.warn("Could not restore the draw pile.", error);
	}
}

function drawCard(excludedCard) {
	if (drawPile.length === 0) {
		drawnCardKeys.clear();
		if (excludedCard) {
			drawnCardKeys.add(getCardKey(excludedCard));
		}
		drawPile = historicalDates.filter((card) => card !== excludedCard);
		shuffleDrawPile();
	}

	const card = drawPile.pop();
	drawnCardKeys.add(getCardKey(card));
	try {
		sessionStorage.setItem(drawnCardsKey, JSON.stringify([...drawnCardKeys]));
	} catch (error) {
		console.warn("Could not save the draw pile.", error);
	}
	return card;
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

function renderTimeline() {
	timeline.replaceChildren();

	for (let index = 0; index <= timelineCards.length; index++) {
		const previous = timelineCards[index - 1];
		const card = timelineCards[index];
		const gap = document.createElement("button");
		gap.type = "button";
		gap.className = "gap";
		gap.textContent = "+";
		gap.title = previous && card
			? `Zwischen ${previous.date} und ${card.date}`
			: previous
			? `Nach ${previous.date}`
			: `Vor ${card.date}`;
		gap.addEventListener("click", (event) => {
			placeCard(index, event.detail === 0);
		});
		timeline.append(gap);

		if (card) {
			const element = cardTemplate.content.firstElementChild.cloneNode(true);
			element.querySelector("p").textContent = card.desc;

			const time = element.querySelector("time");
			time.textContent = card.date;
			time.dateTime = String(card.date).padStart(4, "0");
			element.querySelector(".source").href = card.source;

			timeline.append(element);
		}
	}
}

function showNextCard(excludedCard) {
	currentCard = drawCard(excludedCard);
	const element = cardTemplate.content.firstElementChild.cloneNode(true);
	element.querySelector("p").textContent = currentCard.desc;
	element.querySelector("time").remove();
	element.querySelector(".source").remove();
	cardStack.replaceChildren(element);
	progress.textContent = `Score: ${points} · Highscore: ${highScore}`;
}

function revealStrike(handCard, index, keyboard) {
	const finished = strikes === maxStrikes;
	if (finished) {
		feedback.textContent = "Dritter Strike. Spiel beendet.";
		finishGame();
	} else {
		feedback.textContent = `Strike ${strikes}: Richtiges Jahr: ${currentCard.date}.`;
	}

	const time = document.createElement("time");
	time.textContent = currentCard.date;
	time.dateTime = String(currentCard.date).padStart(4, "0");
	const source = cardTemplate.content.querySelector(".source").cloneNode(true);
	source.href = currentCard.source;
	handCard.classList.add("misplaced");
	handCard.prepend(time);

	const gaps = timeline.querySelectorAll(".gap");
	for (const gap of gaps) {
		gap.disabled = true;
	}
	shuffleButton.disabled = true;

	const button = document.createElement("button");
	button.id = finished ? "newGame" : "continueGame";
	button.type = "button";
	button.textContent = finished ? "Neues Spiel" : "Weiter";
	button.addEventListener("click", (event) => {
		if (finished) {
			startGame(event.detail === 0);
			return;
		}

		showNextCard();
		renderShuffle();
		for (const gap of gaps) {
			gap.disabled = false;
		}
		if (event.detail === 0) {
			gaps[index].focus();
		}
	}, { once: true });
	handCard.append(source, button);
	if (keyboard) {
		button.focus();
	}
}

function renderShuffle() {
	shuffleCount.textContent = shufflesLeft;
	shuffleButton.disabled = shufflesLeft === 0;
}

function finishGame() {
	timeline.classList.add("finished");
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

	progress.textContent = `Score: ${points} · ${newHighScore ? "Neuer Highscore" : "Highscore"}: ${highScore}`;
	globalThis.umami?.track("historyStreak", { score: points });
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
	const previousYear = timelineCards[index - 1]?.date ?? -Infinity;
	const nextYear = timelineCards[index]?.date ?? Infinity;
	const correct = previousYear <= card.date && card.date <= nextYear;

	if (!correct) {
		strikeIcons[strikes].classList.add("active");
		strikes++;
		revealStrike(handCard, index, keyboard);
		return;
	}

	timelineCards.splice(index, 0, card);
	renderTimeline();
	feedback.textContent = `Richtig eingeordnet (${card.date}).`;
	points++;
	showNextCard();

	const placedCard = timeline.querySelectorAll(".card")[index];
	centerCard(timeline, placedCard, handVisible ? "auto" : undefined);

	if (keyboard) {
		placedCard.previousElementSibling.focus({ preventScroll: true });
	}

	if (handVisible) {
		animatePlacement(handCard, handBounds, placedCard);
	}
}

function startGame(keyboard = false) {
	placementAnimation?.cancel();
	points = 0;
	strikes = 0;
	shufflesLeft = maxShuffles;
	highScore = Math.max(highScore, readHighScore());
	timelineCards.splice(0, timelineCards.length, drawCard());

	for (const icon of strikeIcons) {
		icon.classList.remove("active");
	}
	feedback.textContent = "";
	timeline.classList.remove("finished");

	renderTimeline();
	renderShuffle();
	showNextCard();
	centerCard(timeline, timeline.querySelector(".card"), "auto");
	if (keyboard) {
		timeline.querySelector(".gap").focus();
	}
}

function init() {
	initServiceWorker({
		useServiceWorker: true,
		serviceWorkerVersion,
		autoReloadOnSwUpdate: false,
	});

	new ResizeObserver(() => {
		feedbackBlock.classList.toggle("beside-heading", feedbackBlock.offsetLeft > timelineHeading.offsetLeft);
	}).observe(timelineHeader);

	timeline.addEventListener("click", (event) => {
		const card = event.target.closest(".card");
		if (card && !event.target.closest("a")) {
			centerCard(timeline, card);
		}
	});

	shuffleButton.addEventListener("click", () => {
		shufflesLeft--;
		renderShuffle();
		showNextCard(currentCard);
	});
	restoreDrawPile();
	startGame();
}

init();
