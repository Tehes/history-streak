# History Streak Roadmap

The solo game starts with one dated event on the timeline and draws one card at a time. The deck is reshuffled when it
runs out. Players can swap three cards per run. The third mistake ends the run and the misplaced card stays where it was
played. The game shows the number of correct placements and saves the personal best in the browser. A new run is
available immediately.

## Planned additions

### Personal statistics

- Track completed runs and the average number of correct placements.
- Calculate the statistics from locally saved results. Counts begin when results start being saved.

### Game history

- Save completed games in the browser so players can revisit the score, the order they played the cards, and the final timeline.
- Keep the failed placement identifiable on the finished timeline.

### Share a game as a challenge

- Let players share a link to a completed run. The recipient plays with the same starting card and draw order.
- Use stable card identifiers so a challenge still points to the same events if the deck is reordered or expanded.
- A self-contained link can carry the card selection.

## Server-side work

Personal statistics and game history can live in browser storage. A Deno Deploy endpoint in this repository could
support short challenge links, a shared results view that updates as players finish, and aggregate challenge statistics.
Decide what the server needs to store once the challenge flow is defined.
