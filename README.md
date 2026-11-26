# Lineages of Thought and Form

An interactive map of how movements in **art, architecture, philosophy, music and literature** grew out of one another from 1800 to today. 127 movements and nearly 500 key figures, with pictures, on two views:

- **Timeline:** each discipline is a family tree on one shared time axis. Branches fold and unfold, and an *Overlapped* layout interleaves all five disciplines with dashed links where they influenced each other.
- **Radial 2.5D:** a disc whose centre is 1800, with each ring outward one decade. Each discipline grows as a tree in its own wedge. You can pan, zoom, rotate and tilt it, and press **Play** to watch the movements appear over time.

Click any movement for a summary, its lineage and its links to other disciplines. Click a key figure for a card with their dates, nationality, notable works and pictures. The **Focus** box isolates one movement's connections or hides whole disciplines.

## Install

**[Open the app](https://dee4dog.github.io/lineages-of-thought-and-form/)**, then:

- **Chrome or Edge on Windows, macOS, Linux, ChromeOS or Android:** click the install icon in the address bar, or open the browser menu and choose *Install app* (or *Add to Home screen* on Android).
- **Safari on iPhone or iPad:** tap *Share*, then *Add to Home Screen*.
- **Safari on a Mac:** choose *File > Add to Dock*.

The installed app opens in its own window. After the first visit it also works offline; pictures are saved as you view them.

## Run it locally

It is a static site with no build step. Serve the folder with any static web server, for example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk also works, but without offline support.

## Project layout

| Path | What it holds |
| --- | --- |
| `index.html` | Page structure and styles |
| `engine.js` | Timeline view, side panel, search and Focus controls |
| `sphere.js` | Radial 2.5D view and playback (Three.js) |
| `figcard.js` | Key-figure cards |
| `data-*.js` | Movements: dates, parents, summaries, key figures |
| `images.js`, `img/` | Movement pictures and their credits |
| `figures.js`, `fig-img-*.js` | Key-figure facts, and their pictures bundled in 12 chunks loaded on demand |
| `vendor/` | D3 7.9.0, Three.js r128 and its OrbitControls |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installable app and offline support |

When you change any file, bump `VERSION` in `sw.js` so installed copies update.

## Sources and credits

- **Pictures** come from [Wikimedia Commons](https://commons.wikimedia.org/) and are public domain or freely licensed. Each picture's author and license are shown under it in the app, with a link to its Commons page. Works still under copyright are not included.
- **Key-figure facts** (dates, nationality, occupations, notable works) come from [Wikidata](https://www.wikidata.org/), which is CC0.
- **Libraries:** [D3](https://d3js.org/) (ISC license) and [Three.js](https://threejs.org/) (MIT license).
- **Fonts:** Bodoni Moda, Public Sans and IBM Plex Mono from Google Fonts (SIL Open Font License).

## License

The code is released under the [MIT License](LICENSE). Pictures keep their own licenses as credited in the app, and Wikidata facts are CC0.
