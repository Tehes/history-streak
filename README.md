# Anno Domini

Anno Domini is a solo browser game about placing historical events on a timeline.

**[Play Anno Domini](https://tehes.github.io/annodomini/)**

---

## How to Play

1. Each run starts with one dated event on the timeline. The remaining cards are drawn one at a time. When the deck
   runs out, it is shuffled again and events can repeat.
2. Click a plus on the timeline to place the current card. Place older events to the left and newer events to the
   right. Cards from the same year can go in either order.
3. Each placement reveals the year and a source link. Each correct placement earns one point and brings up the next
   card. The first mistake ends the run. The card stays in the chosen gap and its year is shown in red.
4. Review your score and your high score, which is saved in your browser. Select **Neues Spiel** to start another run.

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
