# Anno Domini Solo Roadmap

The base solo game draws eight distinct cards at random from the full deck. One starts the timeline with its year visible.
All seven remaining cards are available from the start and can be played in any order. A correct placement earns one point.
A misplaced card moves to its correct spot and stays there. After seven turns, the game shows the score, the hit-and-miss
pattern in play order, and the completed timeline. A new game is available immediately.

## Planned additions

### Personal statistics

- Track completed standard games, the average number of correct placements out of seven, and the number of perfect games.
- Calculate the statistics from locally saved results. Counts begin when results start being saved.

### Game history

- Save completed games in the browser so players can revisit the score, the order they played the cards, and the final timeline.
- Keep the result of each placement so previously misplaced cards remain identifiable on the finished timeline.

### Share a game as a challenge

- Let players share a link to a completed standard game. The recipient plays with the same starting card and the same seven
  events, in an order of their choosing.
- Use stable card identifiers so a challenge still points to the same events if the deck is reordered or expanded.
- A self-contained link can carry the card selection.

### Endless mode

- Keep drawing new cards as the timeline grows. Count correct placements and track a separate personal best in the browser.
- Decide how many misses end a run. A run also ends when every card in the deck has been played.

## Server-side work

Personal statistics, game history, and the Endless personal best can live in browser storage. A Deno Deploy endpoint in
this repository could support short challenge links, a shared results view that updates as players finish, and aggregate
challenge statistics. Decide what the server needs to store once the challenge flow is defined.
