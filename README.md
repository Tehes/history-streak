# Anno Domini

Anno Domini is an unofficial browser version of the card game for two or more players on a shared device. Take turns
placing historical events on a timeline. If you think the timeline is out of order, challenge it before you play a card.

**[Play Anno Domini](https://tehes.github.io/annodomini/)**

---

## How to Play

1. Use **Spieler hinzufügen** to add each player. Everyone starts with nine cards. Select **Spiel starten** to put the
   first event on the timeline.
2. Drag a card from your hand into the timeline, from oldest on the left to newest on the right. Events from the same
   year can go in either order. Once you place a card, it’s the next player’s turn.
3. If you think the timeline contains a mistake, select **Anzweifeln** before placing a card. This reveals the year and
   a source link for each event.
   - If the timeline contains a mistake, the previous player draws four cards. You start the next round.
   - If the timeline is correct, you draw two cards and the turn passes to the next player.
4. After a challenge, select **Neue Runde** to start a fresh timeline with a single event. Everyone keeps their hand.

The first player to get rid of all their cards wins, provided their last play goes unchallenged or the timeline is
correct when challenged.

The game is in German. The deck contains 268 events from 105 to 2026.

---

## For Developers

The game uses plain HTML, CSS, and JavaScript modules, with a local copy of SortableJS for drag and drop. It runs in
the browser without a build step or backend. Serve the project folder with a static server such as VS Code’s Live
Server and open [http://127.0.0.1:5500/](http://127.0.0.1:5500/).

- [`index.html`](index.html) contains the game layout, controls, and card template.
- [`css/style.css`](css/style.css) styles the timeline, cards, and layout on smaller screens.
- [`js/app.js`](js/app.js) handles the deck, turns, challenges, and rendering.
- [`data/dates.json`](data/dates.json) contains each event’s year (`date`), German description (`desc`), and source URL
  (`source`).

---

## License

The project is source-available under MIT with the Commons Clause. See [LICENSE.txt](LICENSE.txt) for the full terms.
The bundled [SortableJS](js/sortable.js) library retains its MIT license.
