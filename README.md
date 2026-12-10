<!-- README crafted with an animated SVG kit: pure SVG + CSS, no JavaScript, so it renders on GitHub. -->
<div align="center">

<a href="https://manupoonia78.github.io/#manupoonia78.github.io"><img src=".github/assets/banner.svg" width="100%" alt="manupoonia78.github.io: An interactive portfolio. Click around, it's alive."></a>

<br>

  <a href="https://manupoonia78.github.io/"><img src=".github/assets/btn-live.svg" height="48" alt="Open the site"></a>

<br><br>

<img src="https://img.shields.io/github/languages/top/manupoonia78/manupoonia78.github.io?style=flat-square&color=34D399&labelColor=0B1118" alt="Top language">
<img src="https://img.shields.io/github/last-commit/manupoonia78/manupoonia78.github.io?style=flat-square&color=34D399&labelColor=0B1118" alt="Last commit">
<img src="https://img.shields.io/github/stars/manupoonia78/manupoonia78.github.io?style=flat-square&color=34D399&labelColor=0B1118" alt="Stars">
<img src="https://img.shields.io/github/license/manupoonia78/manupoonia78.github.io?style=flat-square&color=34D399&labelColor=0B1118" alt="License">

</div>

<h3 align="center">A portfolio you can play with. No framework, no build step: one HTML file, one stylesheet, one script.</h3>

<table align="center">
<tr>
<td align="center" width="25%">🪐<br><b>Orbit hero</b><br><sub>A canvas system of five bodies that follows your cursor.</sub></td>
<td align="center" width="25%">🎛️<br><b>Live demos</b><br><sub>Drag sliders to move a Body Score; request essay revisions as diffs.</sub></td>
<td align="center" width="25%">🧪<br><b>Project lab</b><br><sub>Filter, search, tilt-and-glow cards, detail modals.</sub></td>
<td align="center" width="25%">⌨️<br><b>Terminal + ⌘K</b><br><sub>A working shell and a command palette.</sub></td>
</tr>
</table>

## 🧭 How it works

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0B1118','primaryTextColor':'#F0F6FC','primaryBorderColor':'#34D399','secondaryColor':'#111A24','tertiaryColor':'#0B1118','lineColor':'#A78BFA','textColor':'#8B949E','fontFamily':'ui-monospace,SFMono-Regular,Menlo,monospace','fontSize':'14px','clusterBkg':'#0B111800','clusterBorder':'#34D399','edgeLabelBackground':'#0B1118'}}}%%
flowchart LR
  D["site/projects.js<br/>one array of projects"] --> APP["site/app.js"]
  APP --> G["Lab grid<br/>filters · search"]
  APP --> T["Timeline"]
  APP --> M["Modal<br/>deep links #repo"]
  APP --> K["⌘K palette"]
  APP --> SH["Terminal<br/>help · ls · cat · open"]
  R["Every repo README"] -- "banner links to #repo" --> M
```

- **Deep links:** `manupoonia78.github.io/#fiveplate` opens that project's card. Every README banner across my repos links here this way.
- **Keyboard first:** <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> or <kbd>/</kbd> opens the palette; <kbd>←</kbd> <kbd>→</kbd> browse projects in the modal; the terminal has tab completion and history.
- **Respectful:** light and dark themes (remembered), `prefers-reduced-motion` turns animation off, and everything works with a keyboard and a screen reader.

<details>
<summary><b>⌨️ Terminal commands</b></summary>
<br>

| Command | Does |
|---|---|
| `help` | Lists commands |
| `whoami` · `flagships` | Who I am · what's live |
| `ls [products\|ai\|security\|web3\|backend\|mobile\|games]` | Lists projects |
| `cat <project>` · `open <project>` | Reads about · opens a project |
| `stack` | Languages as a bar chart |
| `contact` · `theme` · `clear` | The usual |

There's also an easter egg. Try `sudo hire manu`.

</details>

## 🚀 Run it locally

```bash
git clone https://github.com/manupoonia78/manupoonia78.github.io.git && cd manupoonia78.github.io
python3 -m http.server 8000      # → http://localhost:8000
```

To add a project, append an entry to [`site/projects.js`](site/projects.js). The grid, timeline, palette, terminal and stats all update from it.

---

<div align="center">

<a href="https://manupoonia78.github.io/"><img src=".github/assets/btn-portfolio.svg" height="48" alt="Interactive portfolio"></a>
<a href="https://github.com/manupoonia78"><img src=".github/assets/btn-more.svg" height="48" alt="More projects"></a>

<sub>Made by <a href="https://github.com/manupoonia78">Manu</a>. Explore every project in the <a href="https://manupoonia78.github.io/">interactive portfolio</a>.</sub>

</div>
