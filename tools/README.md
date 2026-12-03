# profile asset generators

Everything in `../assets` is generated here.

```sh
cd tools && npm install && npm run build   # or: node build.mjs hero | bedroom | terminal
```

| file | what |
|---|---|
| `hero.mjs` | banner: glitch name, typing line, tags |
| `scene.mjs` | late-night bedroom: dev in hoodie, cat, guitar, rain on the city |
| `terminal.mjs` | figlet-style JG + cowsay dragon breathing fire (frame-stepped CSS) |
| `repos.mjs` | refreshes the latest-repos table in the README (run by the workflow) |
| `palette.mjs` | shared colors |

Fonts: JetBrains Mono (OFL) is subset and embedded as base64, because SVGs
loaded through `<img>` cannot fetch web fonts. Set `FONT_DIR` if your copy is not
in `~/.local/share/fonts/JetBrainsMono`.

`.github/workflows/profile-refresh.yml` runs daily: it regenerates the 3D
contribution graph (colors in `.github/profile-3d-settings.json`) and runs `repos.mjs`.
