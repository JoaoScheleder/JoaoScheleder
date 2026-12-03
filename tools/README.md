# profile asset generators

Everything in `../assets` and the STL block in `../README.md` is generated here.

```sh
cd tools && npm install && npm run build   # or: node build.mjs hero | bedroom | jg-core
```

| file | what |
|---|---|
| `hero.mjs` | banner: glitch name, typing line, rotating 3D JG core (SMIL frames) |
| `scene.mjs` | late-night bedroom: dev in hoodie, cat, guitar, rain on the city |
| `stl.mjs` | ASCII STL of the JG monogram on a plinth (GitHub's interactive viewer) |
| `lib/core3d.mjs` | projects the 3D wireframe into animated SVG paths |
| `palette.mjs` | shared colors |

Fonts: JetBrains Mono (OFL) is subset and embedded as base64, because SVGs
loaded through `<img>` cannot fetch web fonts. Set `FONT_DIR` if your copy is not
in `~/.local/share/fonts/JetBrainsMono`.

The 3D contribution graph is produced by `.github/workflows/profile-3d.yml`
(colors in `.github/profile-3d-settings.json`).
