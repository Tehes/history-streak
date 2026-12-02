# History Streak Card Guide

History Streak combines familiar events with surprising stories. Milestones like the Moon landing anchor the
timeline, while unusual events test the player’s sense of when things happened. In the story of the first purchase
made with a barcode scan, the pack of chewing gum is what sticks in your mind. The barcode helps place the event
in time.

## Choosing Events

- **Why does the event matter historically?** Say what it made possible, what it revealed, or what changed as a
  result. The impact can be on everyday life, a region, or a field. The end of an era, a political turning point,
  or a newly established right can also make a good card. For a first, focus on what it changed or demonstrated.
- **Did the event receive widespread media coverage?** A story many players remember from the news can be
  worth a card in its own right. Focus on the moment or detail people are likely to recognize.
- **Is the event surprising or memorable?** An extraordinary, curious, or entertaining event can earn a card
  even if it had little historical impact or received little media coverage.
- **How difficult is the event to place?** A familiar person, a technology, or some historical context can
  narrow down the period without giving away the year. Such clues make a card stronger but are not required.
  Judge difficulty across the deck: keep some hard-to-place cards, but do not let them dominate.
- **Which moment tells the story best?** For an invention, it is often the first demonstration, the start of sales,
  or the first practical use. A patent filing can work if it was the turning point. For an anniversary, look for
  the original event.
- **Where are the gaps in the deck?** Review how existing events and familiar milestones are distributed across
  periods, then use that to focus the next search. For periods with few anchors, start with well-known turning
  points that help players place other cards. Consider which regions and topics appear infrequently. When two
  proposals are equally strong, favor the one that fills a gap.

## Card Text and Sources

Each card describes one event. Follow the [writing and layout rules in the README](../README.md#writing-cards).
Store the verified year as a number in `date`, the card text in `desc`, and a link that supports the specific
event and year in `source`. For claims about a first, the source must also support the scope, such as “in Germany”
or “in regular operation.” If several years are possible, identify the specific moment first, then verify its year.
Prefer a Wikipedia article when it supports the specific event, year, and claim on the card. Use another suitable
source when Wikipedia does not provide a sufficiently precise match. Sources must be readable without payment or an
account.

## Finding Events Through Wikipedia

The Wikipedia On This Day API can help find new events by calendar date. Use `year` and `text` as a starting point
and consider the articles linked under `pages[].content_urls.desktop.page` as possible sources. Choose an article
based on what it substantiates about the event. The game loads its deck from [data/dates.json](../data/dates.json).

[Example request for November 28](https://de.wikipedia.org/api/rest_v1/feed/onthisday/events/11/28)

The feed lists the launch of Mariner 4 in 1964. The mission history points to another moment worth a card. In 1965,
the probe returned the first close-up images of Mars. The images make the scientific breakthrough tangible. For
this card, use the year and source from the mission history. [NASA’s Mariner 4 mission page](https://science.nasa.gov/mission/mariner-4/)

## Reviewing and Approving Proposals

1. Read the current deck, identify periods with few anchors, and look for candidates in those periods. Focus on a
   particular region or topic as well if useful.
2. Check each event against the deck, including entries with different wording. Check what makes it worth playing: historical
   significance, widespread coverage, or a surprising story. Consider how its difficulty fits the deck. Verify that the source supports the year and the claim on
   the card. Flag open questions and check how the text wraps using the rules in the README.
3. Present a short, numbered list for selection. Include the year, card text, and source for each proposal. Briefly
   explain why the event is worth a card and what, if anything, helps players place it in time without giving away
   the year. If a proposal came from the API, include the original entry as well.
4. Add each card to `data/dates.json` only after it has been explicitly approved.
