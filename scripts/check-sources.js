const cards = JSON.parse(await Deno.readTextFile("data/dates.json"));
const sources = [...new Set(cards.map((card) => card.source))];
const results = new Array(sources.length);
let nextIndex = 0;
let checked = 0;
const showProgress = Deno.stdout.isTerminal();
const encoder = new TextEncoder();

async function checkSource(url) {
	try {
		let response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(10000) });
		if ([403, 405, 501].includes(response.status)) {
			response = await fetch(url, {
				headers: { Range: "bytes=0-0" },
				signal: AbortSignal.timeout(10000),
			});
			await response.body?.cancel();
		}
		return response.ok ? null : `HTTP ${response.status}`;
	} catch (error) {
		return error.message;
	}
}

async function worker() {
	while (nextIndex < sources.length) {
		const index = nextIndex++;
		results[index] = await checkSource(sources[index]);
		checked++;
		if (showProgress) {
			Deno.stdout.writeSync(encoder.encode(`\rChecking sources: ${checked}/${sources.length}`));
		}
	}
}

console.log(`Checking ${sources.length} sources...`);
await Promise.all(Array.from({ length: 5 }, () => worker()));
if (showProgress && checked > 0) {
	console.log();
}

let flagged = 0;
for (let index = 0; index < sources.length; index++) {
	if (results[index]) {
		flagged++;
		console.log(`\n${results[index]}: ${sources[index]}`);
		for (const card of cards.filter((card) => card.source === sources[index])) {
			console.log(`  ${card.date}: ${card.desc}`);
		}
	}
}

console.log(`\nChecked ${sources.length} sources; ${flagged} need review.`);
if (flagged > 0) {
	Deno.exitCode = 1;
}
