# History Streak

History Streak is a German-language solo browser game. Place historical events on a timeline and try to beat your
high score. The deck contains 360 events from AD 9 to 2026, each with a source link. You can swap up to three cards
per run. The third strike ends the run.

**[Play History Streak](https://tehes.github.io/history-streak/)**

![History Streak gameplay showing the timeline, placement buttons, score, strikes, and card swap control](img/demo.png)

---

## How to Play

1. Each run starts with one dated event on the timeline. Runs in the same browser tab share a deck, even after a
   reload. When the deck runs out, it is shuffled again and events can repeat.
2. Click a plus on the timeline to place the current card. Place older events to the left and newer events to the
   right. Cards from the same year can go in either order.
3. Each correct placement reveals the year and a source link, earns one point, and brings up the next card. Each mistake
   reveals the year in red and a source link on the current card. Select **Weiter** after either of the first two
   mistakes to draw the next card. The third mistake ends the run.
4. Use the shuffle button beside the current card to draw a replacement without a strike. You can do this three times
   per run.
5. Review your score and your high score, which is saved in your browser. Select **Neues Spiel** to start another run.

## Installation and Offline Play

On iPhone, open the game in Safari and choose **Add to Home Screen** from the Share menu. Enable **Open as Web App**
if the option appears.

For offline play, open the game online and reload it once while still connected. The service worker caches the game
files for later visits. External source links require an internet connection.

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

Run `deno task check-sources` to check source URLs. Reported links need manual review: websites may block automated
requests, and a successful response does not confirm that a source still supports the card's claim.

### Writing Cards

Describe the event in one or two German sentences. For historical milestones, show what changed, what became
possible, or why the event marked a turning point. For widely reported events, include the detail people are
likely to remember. Use familiar names for events and inventions so players can tell at a glance what the card
is about. If a later commemoration helps players recognize the event, name it and make the chronology clear.
Call something a first only when the source supports it. At the minimum
portrait viewport width of **390 CSS pixels**, the card measures **260 × 265 CSS pixels**. The full description must
fit without scrolling even when the year and source link are visible. Judge length by how the text wraps.

Use the [card guide](docs/card-guide.md) to find events for new cards, verify the year and source, and get each
proposal approved before adding it to the deck. The writing and layout rules above apply to both new cards and
revisions to existing cards.

---

## License

The project is source-available under MIT with the Commons Clause. See [LICENSE.txt](LICENSE.txt) for the full terms.
