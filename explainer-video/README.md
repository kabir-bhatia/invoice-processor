# AP Desk explainer video

The 2:09 explainer (1920x1080, 30 fps) is [`AP-Desk-explainer.mp4`](AP-Desk-explainer.mp4). Everything else here is its source.

| File | What it does |
|---|---|
| `lines.json`, `timeline.json` | The narration script and when each line starts |
| `vo.py`, `asr.py` | Records the narration (Kokoro, voice `af_heart`) and transcribes it back to check pronunciation |
| `film.cjs` | Films the real app in mock mode (`VITE_MOCK=1`), one frame at a time |
| `docs.cjs`, `plan/` | The sample invoices shown as paper |
| `mk.py` | Builds the timing data and `AP-Desk-explainer.srt` |
| `film.html`, `render.cjs` | The film itself, and the frame renderer |
| `score.cjs`, `mix.sh` | The original music and effects, and the final mix |

These are working scripts: they expect a mock build in `../plan/app`, the invoice pages in `../plan/shots`,
the Inter font in `../plan/node_modules`, and the Kokoro model in the path set at the top of `vo.py`.
All vendors, amounts and accounts shown are the app's fictional demo data.
