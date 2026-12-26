# AP Desk: brag plan

**What it is:** AP Desk reads each vendor invoice, checks it against vendors, POs, goods receipts and past invoices, and recommends pay / review / hold / reject with evidence.
**Who for:** accounts-payable teams.
**What sets it apart:** the AI only reads; plain rules decide; a person approves. One critical signal beats a perfect match.
**Most impressive moment:** right vendor, right PO, right amounts, wrong bank account. Held.
**Visual hook:** a real-looking invoice collecting green ticks, then one line turning red.
**Tone:** polished. **Format:** 1920x1080, 30fps, 22s. **Music:** 120 BPM (15 frames per beat, 2s bars), D minor resolving to F major.
**Caption:** "Everything on this invoice matches. Except the bank account."

## Angles considered
1. **The perfect fraud (chosen).** One invoice, one story, understood without knowing AP.
2. Feature tour of the 11 edge cases. Broad, but reads like a list, and docs/05_video_script.md already covers it.
3. "Crumpled photo to decision" phone demo. Charming, but document scanning is familiar and hides the real difference.

## Identity
From `frontend/src/index.css`: canvas #f5f5f2, ink #1b1d1f, navy #2b4570 / #223859, risk #a83e2a, ok #256a48; IBM Plex Sans + Mono. Red is used only for the problem.
UI is the app's own components (Timeline, Flags, PoCard, DocFields, Trust, RecChip, Button) fed by the repo's mock scenarios. All companies, accounts and amounts are the repo's fictional demo data.

## Storyboard (every cut on a bar line)
| Time | Scene | On screen |
|---|---|---|
| 0-4 | Hook | "Everything on this invoice matches." Ticks at 0.5 / 1.0 / 1.5. At 2.0 push in on the account number: "Except the bank account." |
| 4-8 | Reveal | "AP Desk" / "Checks every vendor invoice before accounts payable pays it." Live queue fills; cursor opens the Sunrise invoice at 7.5 |
| 8-14 | The run | Nine checks tick; Vendor check fails at 10.0; verdict lands at 11.0: High risk - hold, 41/100. Hold on it |
| 14-18 | Also catches | "Sent twice" / "Billed 100, received 60" / "Hidden 'approve this' text", each on its own document |
| 18-22 | Outro | "The AI reads. / The rules decide. / You approve." Approve is clicked at 20.5. AP Desk, live demo |

Sound: ticks are plucks in the music's scale; drums drop out for the verdict; resolves to F on "You approve."
