# profile asset generators

Everything in `../assets` is generated here.

```sh
cd tools && npm install && npm run build   # or: node build.mjs hero | stack | stats | repos
```

| file | what |
|---|---|
| `hero.mjs` | terminal banner: figlet JG, whoami, coiled dragon breathing fire (CSS frames) |
| `stack.mjs` | stack panel: icons with names, by category; icons from skillicons.dev vendored in `icons/` |
| `stats.mjs` | career numbers strip shown above the notes |
| `contrib.mjs` | contribution graph as a terminal heatmap; the daily workflow runs it (no dependencies) |
| `lib/font-cache.mjs` | writes `lib/jbm-ascii.css`, the font subset `contrib.mjs` embeds in CI |
| `linkedin.mjs` | LinkedIn banner (1584×396) in the hero's style; static, fire frozen at full splash |
| `repos.mjs` | repo cards: figlet title, what it is, language, link; and the README block that links them |
| `palette.mjs` | shared colors |

Fonts: JetBrains Mono (OFL) is subset and embedded as base64, because SVGs
loaded through `<img>` cannot fetch web fonts. Set `FONT_DIR` if your copy is not
in `~/.local/share/fonts/JetBrainsMono`.

`.github/workflows/profile-refresh.yml` runs `contrib.mjs` daily and commits
`assets/contrib.svg`.

LinkedIn banner: `node build.mjs linkedin`, then render the PNG to upload (2x for sharpness):

```sh
cd assets && google-chrome --headless --hide-scrollbars --window-size=1584,396 \
  --force-device-scale-factor=2 --screenshot="$PWD/linkedin-banner.png" "file://$PWD/linkedin-banner.svg"
```
