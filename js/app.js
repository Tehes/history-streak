import historicalDates from "../data/dates.json" with { type: "json" };

const turnCount = 7;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timelineCards = [];
const results = [];
let selection = null;

const timeline = document.querySelector("#timeline");
const feedback = document.querySelector("#feedback");
const hand = document.querySelector("#hand");
const cardStack = document.querySelector("#cardStack");
const cardCount = document.querySelector("#cardCount");
const cardTemplate = document.querySelector("#cardTemplate");
const result = document.querySelector("#result");
const score = document.querySelector("#score");
const pattern = document.querySelector("#pattern");
const newGameButton = document.querySelector("#newGame");

function drawCards(amount) {
	const drawPile = [...historicalDates];

	for (let index = drawPile.length - 1; index > 0; index--) {
		const randomIndex = Math.floor(Math.random() * (index + 1));
		[drawPile[index], drawPile[randomIndex]] = [drawPile[randomIndex], drawPile[index]];
	}

	return drawPile.slice(0, amount);
}

function renderTimeline() {
	const finished = results.length === turnCount;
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
			gap.disabled = true;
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

function centerCard(container, card, behavior = reducedMotion.matches ? "auto" : "smooth") {
	const cardBounds = card.getBoundingClientRect();
	const containerLeft = container.getBoundingClientRect().left;
	container.scrollTo({
		left: container.scrollLeft + cardBounds.left - containerLeft + (cardBounds.width - container.clientWidth) / 2,
		behavior,
	});
}

function selectCard(card, button, keyboard) {
	selection?.button.classList.remove("selected");
	selection = { card, button };
	button.classList.add("selected");
	centerCard(cardStack, button);
	feedback.textContent = "Wähle eine Lücke in der Zeitleiste.";

	const gaps = timeline.querySelectorAll(".gap");
	gaps.forEach((gap) => {
		gap.disabled = false;
	});

	if (keyboard) {
		gaps[0].focus();
	}
}

function placeCard(index, keyboard) {
	const { card, button } = selection;
	const nextCard = button.nextElementSibling ?? button.previousElementSibling;
	const previousYear = timelineCards[index - 1]?.card.date ?? -Infinity;
	const nextYear = timelineCards[index]?.card.date ?? Infinity;
	const correct = previousYear <= card.date && card.date <= nextYear;

	let position = index;
	if (!correct) {
		const laterCardIndex = timelineCards.findIndex((entry) => entry.card.date > card.date);
		position = laterCardIndex === -1 ? timelineCards.length : laterCardIndex;
	}

	timelineCards.splice(position, 0, { card, misplaced: !correct });
	results.push(correct);
	button.remove();
	selection = null;

	renderTimeline();
	cardCount.textContent = `(${turnCount - results.length})`;
	feedback.textContent = correct
		? `Richtig eingeordnet (${card.date}).`
		: `Falsch eingeordnet (${card.date}). Die Karte wurde verschoben.`;

	const finished = results.length === turnCount;
	if (finished) {
		const points = results.filter(Boolean).length;
		score.textContent = `${points} von ${turnCount} richtig`;
		pattern.textContent = results.map((hit) => hit ? "🟩" : "🟥").join(" ");
		hand.hidden = true;
		result.hidden = false;
	} else {
		centerCard(cardStack, nextCard, "auto");
	}

	centerCard(timeline, timeline.querySelectorAll(".card")[position]);

	if (keyboard) {
		const nextButton = finished ? newGameButton : nextCard;
		nextButton.focus();
	}
}

function startGame(keyboard = false) {
	const [startingCard, ...cards] = drawCards(turnCount + 1);
	timelineCards.splice(0, timelineCards.length, { card: startingCard, misplaced: false });
	results.length = 0;
	selection = null;

	feedback.textContent = "Ordne die Karten von alt nach neu. Wähle eine Karte und dann eine Lücke.";
	hand.hidden = false;
	result.hidden = true;
	cardCount.textContent = `(${turnCount})`;

	renderTimeline();
	cardStack.replaceChildren();
	for (const card of cards) {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "card";
		button.textContent = card.desc;
		button.addEventListener("click", (event) => {
			selectCard(card, button, event.detail === 0);
		});
		cardStack.append(button);
	}
	const middleCard = cardStack.children[Math.floor(cards.length / 2)];
	centerCard(timeline, timeline.querySelector(".card"), "auto");
	requestAnimationFrame(() => {
		centerCard(cardStack, middleCard, "auto");
		if (keyboard) {
			middleCard.focus();
		}
	});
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
