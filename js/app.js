/* --------------------------------------------------------------------------------------------------
Imports
---------------------------------------------------------------------------------------------------*/

import historicalDates from "../data/dates.json" with { type: "json" };

/* --------------------------------------------------------------------------------------------------
Variables
---------------------------------------------------------------------------------------------------*/

const startingCardCount = 9;
const sortableOptions = {
	animation: 150,
	delay: 150,
	delayOnTouchOnly: true,
	ghostClass: "sortable-ghost",
	dragClass: "sortable-drag",
	sort: false,
};

const drawPile = [...historicalDates];
const playerList = [];
let round = 0;

/* --------------------------------------------------------------------------------------------------
DOM references
---------------------------------------------------------------------------------------------------*/

const cardStack = document.querySelector("#cardStack");
const cardStackTitle = document.querySelector("#cardStackTitle");
const cardTemplate = document.querySelector("#cardTemplate");
const timeline = document.querySelector("#timeline");
const [timelineCounter, cardStackCounter] = document.querySelectorAll(".counter");
const infos = document.querySelector("#infos");
const result = document.querySelector(".result");
const addPlayerButton = document.querySelector(".addPlayer");
const addStartButton = document.querySelector(".start");
const addSolveButton = document.querySelector(".gosolve");

/* --------------------------------------------------------------------------------------------------
Deck
---------------------------------------------------------------------------------------------------*/

function shuffleDrawPile() {
	for (let index = drawPile.length - 1; index > 0; index--) {
		const randomIndex = Math.floor(Math.random() * (index + 1));
		[drawPile[index], drawPile[randomIndex]] = [drawPile[randomIndex], drawPile[index]];
	}
}

function drawCards(amount) {
	return drawPile.splice(0, amount);
}

/* --------------------------------------------------------------------------------------------------
Rendering
---------------------------------------------------------------------------------------------------*/

function addCard(container, { desc, date, source }, { index, fixed = false } = {}) {
	const card = cardTemplate.content.firstElementChild.cloneNode(true);
	card.classList.toggle("fixed", fixed);

	if (index !== undefined) {
		card.dataset.index = String(index);
	}

	card.querySelector("p").textContent = desc;
	const time = card.querySelector("time");
	time.textContent = date;
	time.dateTime = String(date).padStart(4, "0");
	card.querySelector(".source").href = source;
	container.append(card);
}

function resetTimeline() {
	timeline.replaceChildren();
	result.textContent = "";

	const startingCard = drawPile.shift();
	addCard(timeline, startingCard, { fixed: true });
	drawPile.push(startingCard);
}

function fillCardStack() {
	const playerIndex = round % playerList.length;
	const player = playerList[playerIndex];

	cardStack.replaceChildren();
	player.cards.forEach((card, index) => addCard(cardStack, card, { index }));

	const suffix = player.name.endsWith("s") ? "'" : "s";
	cardStackTitle.textContent = `${player.name}${suffix} Karten`;

	infos.querySelectorAll(".player").forEach((label, index) => {
		label.classList.toggle("active", index === playerIndex);
	});
}

function updateCounters() {
	timelineCounter.textContent = `(${timeline.childElementCount})`;
	cardStackCounter.textContent = `(${cardStack.childElementCount})`;
}

/* --------------------------------------------------------------------------------------------------
Game flow
---------------------------------------------------------------------------------------------------*/

function addPlayer() {
	const name = prompt("Bitte gib deinen Namen ein", "Spieler")?.trim();
	if (!name) {
		return;
	}

	const label = document.createElement("span");
	label.className = "player";
	label.textContent = name;
	infos.append(label);
	playerList.push({ name, cards: drawCards(startingCardCount) });
}

function startGame() {
	if (playerList.length < 2) {
		alert("Es werden mindestens 2 Spieler benötigt.");
		return;
	}

	addPlayerButton.remove();
	resetTimeline();
	fillCardStack();
	updateCounters();
	addSolveButton.addEventListener("click", solve);
	addStartButton.textContent = "Neue Runde";
}

function endRound({ item }) {
	const player = playerList[round % playerList.length];
	const [playedCard] = player.cards.splice(Number(item.dataset.index), 1);
	drawPile.push(playedCard);

	// Playing a card accepts the previous player's placement without a challenge.
	checkIfFinished();
	round++;
	fillCardStack();
	updateCounters();
}

function solve() {
	let latestYear = -Infinity;
	let hasMistakes = false;

	for (const card of timeline.children) {
		const time = card.querySelector("time");
		const year = Number(time.dateTime);
		const outOfOrder = year < latestYear;

		card.classList.add("solve");
		time.classList.toggle("false", outOfOrder);
		hasMistakes ||= outOfOrder;
		latestYear = Math.max(latestYear, year);
	}

	const currentPlayerIndex = round % playerList.length;
	const previousPlayerIndex = (round + playerList.length - 1) % playerList.length;
	if (hasMistakes) {
		const previousPlayer = playerList[previousPlayerIndex];
		result.textContent = `${previousPlayer.name} nimmt 4 Karten auf`;
		previousPlayer.cards.push(...drawCards(4));
	} else {
		const currentPlayer = playerList[currentPlayerIndex];
		result.textContent = `${currentPlayer.name} nimmt 2 Karten auf`;
		currentPlayer.cards.push(...drawCards(2));
		checkIfFinished();
		round++;
	}

	cardStack.replaceChildren();
	addSolveButton.removeEventListener("click", solve);
}

function checkIfFinished() {
	const previousPlayerIndex = (round + playerList.length - 1) % playerList.length;
	const previousPlayer = playerList[previousPlayerIndex];
	if (previousPlayer.cards.length === 0) {
		alert(`${previousPlayer.name} gewinnt`);
	}
}

/* --------------------------------------------------------------------------------------------------
Initialization
---------------------------------------------------------------------------------------------------*/

function init() {
	shuffleDrawPile();

	if (!globalThis.Sortable.get(cardStack)) {
		new globalThis.Sortable(cardStack, {
			...sortableOptions,
			group: { name: "shared", put: false },
		});
		new globalThis.Sortable(timeline, {
			...sortableOptions,
			group: "shared",
			chosenClass: "sortable-chosen",
			filter: ".fixed",
			onAdd: endRound,
		});
	}

	addPlayerButton.addEventListener("click", addPlayer);
	addStartButton.addEventListener("click", startGame);
}

/* --------------------------------------------------------------------------------------------------
Public members
---------------------------------------------------------------------------------------------------*/

globalThis.annoDomini = {
	init,
};

globalThis.annoDomini.init();
