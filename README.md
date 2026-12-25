# Floe Wars

A two-player ice arena game by [AI2B](https://www.ai2b.co.uk/). Share a laptop, pick your animals and try to knock the other team into the sea before the ice disappears.

## Play offline

Download and extract the repository, then open [public/floe-wars/index.html](public/floe-wars/index.html) in a modern browser. Keep the public folder together. No build, account or internet connection is required.

1. Enter two names, choose from six equally matched animals and select one of five arenas or Shuffle.
2. Drag a glowing animal backwards and release. Pull further for more power. Press Escape to cancel.
3. Bank shots off gold bumpers. Each team gets one super slide per round.
4. The ice shrinks every two shots and speeds up after twelve. The last team on the ice scores. A double wipeout is a draw.

Choose a quick duel or a race to three or five points. Replay the last shot without changing the score. The starting player alternates between rounds.

## Development

The game uses plain JavaScript, CSS, SVG and Canvas with no runtime packages. From the repository root run `python -m http.server 8080 --bind 127.0.0.1 --directory public` and open http://127.0.0.1:8080/floe-wars/. Check both teams, boosts, replays and scoring after changes.

Names and scores stay in memory and reset on reload. The game has no tracking scripts or remote assets. The footer link opens AI2B in a separate tab.

## Optional Cloudflare deployment

The Worker serves https://fun.ai2b.co.uk/floe-wars/ only. Use the trailing slash. The games catalogue is managed separately. This route requires proxied DNS for the host. Forks should change the Worker name and replace the route with their own domain before deploying. Only public/ is served. Keep credentials outside the repository.

```sh
npx wrangler@4.177.0 deploy --dry-run
npx wrangler@4.177.0 login
npx wrangler@4.177.0 deploy
```

## Credits and licence

Created by [AI2B](https://www.ai2b.co.uk/). Released under the [MIT licence](LICENSE). Keep the AI2B copyright and permission notice in copies or substantial portions. Including LICENSE with your distribution is the simplest way to do this. A visible logo or backlink is welcome but optional.
