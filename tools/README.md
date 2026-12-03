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
| `repos.mjs` | repo cards: figlet title, what it is, language, link; and the README block that links them |
| `palette.mjs` | shared colors |

Fonts: JetBrains Mono (OFL) is subset and embedded as base64, because SVGs
loaded through `<img>` cannot fetch web fonts. Set `FONT_DIR` if your copy is not
in `~/.local/share/fonts/JetBrainsMono`.

`.github/workflows/profile-refresh.yml` runs daily: it regenerates the 3D
contribution graph (colors in `.github/profile-3d-settings.json`).
