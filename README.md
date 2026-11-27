# Anno Domini

Anno Domini is a solo browser game about placing historical events on a timeline.

**[Play Anno Domini](https://tehes.github.io/annodomini/)**

---

## How to Play

1. Each game starts with one dated event on the timeline and seven more events to place. All eight cards are drawn at random.
2. Choose any card from your hand, then select a gap on the timeline. Place older events to the left and newer events to
   the right. Cards from the same year can go in either order.
3. Each placement reveals the year and a source link. A correct placement earns one point. A misplaced card moves to its
   correct position and remains marked on the timeline.
4. After seven turns, review your score, the result of each turn in play order, and the completed timeline. Select
   **Neues Spiel** to start another game.

The game is in German. The deck contains 268 events from 105 to 2026.

---

## For Developers

The game uses plain HTML, CSS, and JavaScript modules. It runs in the browser without a build step or backend.
Serve the project folder with a static server such as VS Code’s Live
Server and open [http://127.0.0.1:5500/](http://127.0.0.1:5500/).

- [`index.html`](index.html) contains the game layout, controls, and card template.
- [`css/style.css`](css/style.css) styles the timeline, cards, and layout on smaller screens.
- [`js/app.js`](js/app.js) handles the draw, placements, scoring, and rendering.
- [`data/dates.json`](data/dates.json) contains each event’s year (`date`), German description (`desc`), and source URL
  (`source`).

---

## License

The project is source-available under MIT with the Commons Clause. See [LICENSE.txt](LICENSE.txt) for the full terms.
The bundled [SortableJS](js/sortable.js) library retains its MIT license.
