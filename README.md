# Daily Arcade

Start locally with Node.js 22.13 or newer.

```sh
npm start
```

Open http://127.0.0.1:3000. No install or API credentials are required. The server creates `data/arcade.sqlite`. Daily rounds use Amsterdam dates. The browser cookie associates saved solo rounds with an anonymous profile on that installation.

```sh
npm test
```

## Add a YouTube song to Track Hunt

```sh
npm run music:add -- "https://www.youtube.com/watch?v=fJ9rUzIMcZQ"
```

Enter the song title, artist and five clues when prompted. Use a new video, as the example is already in the catalogue. The command accepts single-video links and YouTube Music URLs. It updates `games/track-hunt/catalogue.json`. Restart the server to load the updated catalogue. New practice rounds use the updated song pool right away. Daily and archive rounds continue to use their saved puzzle snapshots.

Players guess from clues. The result screen lets them open the official player, with a direct link for videos the uploader restricts from embedding. The app does not download the video or isolate the audio.

Run `npm run music:sync` to add unambiguous MusicBrainz recording IDs. If a song has multiple matches, review the recording and set its ID in the catalogue. Album Zoom names its artwork sources on the reveal screen. Price Drop links to the manufacturer's historic retail price announcement.

See [AGENTS.md](AGENTS.md) for the project layout and roadmap.

## Game data and practice

The Word of the Day guess dictionary combines [word-list](https://github.com/sindresorhus/word-list) with five-letter entries from the [SCOWL large English lists](https://github.com/en-wl/wordlist-diff/tree/rel-2026.02.25) for American, British, Canadian and Australian spelling, plus a small slang supplement. Both source licenses are in the game folder. The Border Route map uses [Natural Earth](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/) via [World Atlas](https://github.com/topojson/world-atlas). Country paths and shared land borders follow this low-resolution dataset. Small countries may be simplified or omitted.

Every game supports practice retries and new rounds. The next round avoids the current puzzle when there is another puzzle available. Optional automatic advance in Practice waits 12 seconds after a win. Film Flash uses locally stored film trailers. Its four clip lengths are 0.5, 2, 5 and 10 seconds. Each round keeps one start point, and playback is capped at 1:15. The result links to the original trailer and reuse information. PokéDex Quest uses a local snapshot of the [PokéAPI data](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv). Album Zoom starts with cover rounds. Its separate Track clues option in Practice uses tracks from real album releases.
