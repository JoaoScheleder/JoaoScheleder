# profile asset generators

Everything in `../assets` is generated here.

```sh
cd tools && npm install && npm run build   # or: node build.mjs hero
```

| file | what |
|---|---|
| `hero.mjs` | terminal banner: figlet JG, whoami, dragon head breathing fire (CSS frames) |
| `repos.mjs` | curated repos table in the README; language refreshed daily |
| `palette.mjs` | shared colors |

Fonts: JetBrains Mono (OFL) is subset and embedded as base64, because SVGs
loaded through `<img>` cannot fetch web fonts. Set `FONT_DIR` if your copy is not
in `~/.local/share/fonts/JetBrainsMono`.

`.github/workflows/profile-refresh.yml` runs daily: it regenerates the 3D
contribution graph (colors in `.github/profile-3d-settings.json`) and runs `repos.mjs`.
