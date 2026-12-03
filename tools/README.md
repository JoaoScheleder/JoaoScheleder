# profile asset generators

Everything in `../assets` is generated here.

```sh
cd tools && npm install && npm run build   # or: node build.mjs hero | terminal
```

| file | what |
|---|---|
| `hero.mjs` | banner: name, title, whoami, rotating 3D JG core (SMIL frames) |
| `terminal.mjs` | figlet-style JG + cowsay dragon breathing fire (frame-stepped CSS) |
| `repos.mjs` | curated repos table in the README; language refreshed daily |
| `lib/core3d.mjs` | projects the 3D wireframe into animated SVG paths |
| `palette.mjs` | shared colors |

Fonts: JetBrains Mono (OFL) is subset and embedded as base64, because SVGs
loaded through `<img>` cannot fetch web fonts. Set `FONT_DIR` if your copy is not
in `~/.local/share/fonts/JetBrainsMono`.

`.github/workflows/profile-refresh.yml` runs daily: it regenerates the 3D
contribution graph (colors in `.github/profile-3d-settings.json`) and runs `repos.mjs`.
