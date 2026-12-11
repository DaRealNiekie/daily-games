# Daily Arcade

Daily Arcade is an English-language site for short daily browser games. The source brief is the supplied Word document. It lists 17 approved games and appends Price Drop, Which Came First? and Daily Dash. Artist Grid, Collab Chain and Code Guess were declined.

## Layout

- `public/` contains the HTML, CSS and browser JavaScript.
- `games/<slug>/` contains each game's server-side rules and starter content.
- `lib/` contains shared game rules and puzzle utilities.
- `server.mjs` serves the UI and API and stores guest and account runs in SQLite.
- `data/` is generated locally. `api-keys/` is for optional local credentials and is Git-ignored apart from its ignore file. Keep credentials outside the public directory.

## Working on the project

Run `npm start` with Node.js 22.13 or newer. Run `npm test` before changing scoring, scheduling or persistence. Keep official scoring and hidden answers on the server. Use Europe/Amsterdam dates and retain the original puzzle and rules for resumed attempts. Keep UI copy in English and support keyboard, touch and useful feedback without relying on color alone.

## Project log

See [LOGBOEK.md](LOGBOEK.md) for user decisions and the history of the project. After a meaningful change, add a dated entry with the request, what changed and what was verified. Record open requests as open and keep credentials and private account data out of the log.

## Game notes

Track Hunt uses documented song clues and official YouTube playback on the result screen. Run `npm run music:add -- "<video URL>"` to add a song, and `npm run music:sync` to look up MusicBrainz IDs. Album Zoom always uses real cover art in standard rounds. The separate Track clues practice option uses real track lists. PokéDex Quest uses a local PokéAPI dataset. Film Flash plays local or official YouTube trailer excerpts of 0.5, 2, 5 and 10 seconds from a fixed point between 0:10 and 1:05, ending by 1:15. Trailer sources and reuse details appear after the answer. Music Flash uses 0.5, 2, 5, 10 and 15 second clips from one start point, with new rounds capped at 2:00. Soundtrack Detective uses real film and song credits. Price Drop uses dated manufacturer prices. Keep fictional catalogue entries, generated cover art and placeholder recordings out of those games. Beat Memory uses a metronome for its timing mechanic. The product roadmap includes editor scheduling, full practice filters, friend challenges, party rooms, live duels and ranked matchmaking. Add those after testing the solo flow.
