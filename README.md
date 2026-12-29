# Five Gifts Eve

![Concept art: By a crackling fire Benji ties a bow on a present beneath a glittering tree on a snowy night.](docs/concept-art.svg)

Wrap five presents, place them under the tree and hang the last stocking.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://five-gifts-eve.vercel.app

![five-gifts-eve Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["resize, begin, snow, present"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Three-stage flow** — wrap presents, place them under the tree, deliver the stocking.
- **Four wrapping papers** — Santa Red, Evergreen, Gold, Winter Blue — each with coordinating ribbon trim.
- **Three bows** — Star, Heart, Snowflake.
- **Five presents** — each wrapped with a chosen paper and bow combination.
- **Festive scene** — night window, crackling fireplace, decorated tree with twinkling lights, and Benji in a Santa hat.
- **Cheer meter** — wrapping and placing earn cheer points.
- **Headless testing** — the simulation is DOM-free; a Node smoke test covers all mechanics.

## How to Play / Controls

- **Wrap stage** — click a paper swatch, then a bow swatch, then the WRAP! button. Repeat five times. A bow can't be chosen before paper.
- **Tree stage** — click each waiting present to move it under the tree. All five must be placed.
- **Deliver stage** — click Benji's "BENJI" stocking on the mantel.
- **Ending** — "Merry Christmas!" screen with final cheer score; click to replay.
- **Click or press Enter** on the title screen to start.

## Getting Started / Run

```bash
# open directly
open game/index.html

# or serve the folder
python3 -m http.server
# then visit http://localhost:8000/game/
```

## Verification

```bash
node game/tests/smoke.js   # 33 passed, 0 failed
```

The smoke test exercises data integrity, selection rules (bow requires paper), all three stages end-to-end, cheer scoring, invalid-action rejection, and restart.

## Game Content

### Wrapping Options

| Papers | Bows |
|---|---|
| Santa Red | Star |
| Evergreen | Heart |
| Gold | Snowflake |
| Winter Blue | |

### Stages

1. **Wrap** — 5 presents, each needs paper + bow.
2. **Tree** — place all 5 presents under the decorated tree.
3. **Deliver** — click the stocking to finish.

## Project Structure

| File | Purpose |
|---|---|
| `game/js/data.js` | Paper/bow definitions, present count |
| `game/js/sim.js` | Pure-JS simulation — stage flow, selections, scoring |
| `game/js/render.js` | Canvas renderer — room, fireplace, tree, presents, Benji |
| `game/js/game.js` | Input shell — palette hit zones, stage clicks, loop |
| `game/tests/smoke.js` | 33-assertion headless test |
| `docs/` | Build plan, playtest notes, known issues |
| `wiki/` | Source project, mechanics, stages, build docs |

## Design Notes

The game is structured as a gentle three-beat ritual rather than a challenge: wrap, decorate, deliver. There is no fail state; the cheer meter simply accumulates as Benji's Christmas preparations come together.

The implementation follows the same clean split as the other games in this collection: a DOM-free simulation (`sim.js`) owns all stage logic and scoring rules, a canvas renderer (`render.js`) draws the festive room and characters, and a thin input shell (`game.js`) maps clicks to palette and stage actions. Because the simulation has no DOM dependencies, the complete game flow — every stage transition, every scoring event, and the ending — is exercised headlessly by the Node smoke test.

## Roadmap / Known Issues

- No Scratch block logic is reproduced — only the theme is honored.
- Fixed present count (5) and fixed palettes; no procedural variety.
- No sound, Scratch-style sprites, or outside character likenesses.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
