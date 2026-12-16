# Study Hub

A static study site for AP Biology anatomy units and AP Business. It has no build step and no server code. Open `index.html` directly or host it on GitHub Pages.

## Units
| Page | Covers |
|---|---|
| `nervous.html` | **Nervous System**: neurons and support cells, nerve impulses and reflexes, the brain, protection and the spinal cord, and the peripheral and autonomic nervous systems (23 diagrams, about 210 written questions and 320 fill-in-the-blank slide notes from the three class decks). It also has an illustrated study guide and its own look; see "The nervous system unit" below. Labels the teacher covered with dark gray boxes are grayed out and aren't quizzed. |
| `skeletal.html` | **Skeletal System**: bone structure, bone shapes, microscopic bone, fractures and repair, the skeleton, spine, skull, sinuses, rib cage, limbs, pelvis, joint classes, synovial joints and the knee (22 diagrams, about 150 concept questions and fill-in-the-blank slide notes). Parts the teacher grayed out on her slides are grayed out here too and aren't quizzed. |
| `marketing.html` | **AP Business Unit 2: Marketing**: customers, consumer behavior, market research, product, pricing, distribution and promotion, written from the teacher's review packet. It's a guided course with its own app; see "The marketing course" below. |
| `body.html` | **Body Orientation**: anterior and posterior landmarks, body planes and body cavities (4 diagrams) |

`index.html` is a hub that links to each unit. Each unit saves its own progress.

## Features (anatomy units)
- **Study:** each diagram has its labels. Tap a label to hide it or show it, and tap a term in the list to find it on the diagram.
- **Label it:** a numbered blank is highlighted and you name it, either by typing or by multiple choice. Small spelling slips are accepted and flagged. Filler words are optional, so "frontal" counts for "Frontal bone", and so are words in parentheses, so "articular cartilage" counts for "Articular (hyaline) cartilage".
- **Find it:** you're given a term and tap where it goes on the diagram. If a term is labeled more than once, any of its spots counts.
- **Concepts:** multiple-choice questions written from the slide text, plus generated "what does this term mean" questions.
- **Slide notes** (Skeletal unit): fill-in-the-blank sentences from the written part of every slide, answered by typing or multiple choice. There's also a study view per deck where you tap blanks to reveal them. Notes live in `SLIDE_NOTES` in `js/skeletal/content.js`; `{answer|alternate}` marks a blank.
- **Bone functions** (Skeletal unit): a quiz topic covering the five functions of bones and what specific bones and structures do. Pick only that topic to focus on it.
- **Show answered:** a toggle during diagram questions that colors labels already answered in the quiz. Green means right on the first try, orange means right on a retry and red means missed.
- **Repeat missed questions:** a home-page setting, on by default. A missed question comes back 3 questions later until it's answered right. Scores count first tries only.
- **Missed items:** across sessions, anything answered wrong shows up under "Review what you missed" until it's answered right twice in a row. Progress is saved in the browser's localStorage, per device and per unit.

## The nervous system unit
`nervous.html` runs the shared quiz app, plus three things of its own:
- **Study guide:** six short chapters (`js/nervous/guide.js`) that explain the unit with the teacher's key phrases in bold: a tappable map of the divisions, a step-by-step nerve impulse animation, comparison tables and memory hooks. Each chapter ends with buttons to study its diagrams or take a 10-question quiz on it. Lines labeled "Memory hook" are study aids; everything else is from the slides.
- **Teacher's list:** the home page lists the slides marked "on the test" and the starred slides, each linking to its diagram or guide chapter.
- **Its own look:** `css/nervous.css`, applied on top of `css/styles.css` to `body.neuro`. The heading font loads from Google Fonts.

The guide plugs into the shared app through `window.UNIT_GUIDE` (see "Unit guide" in `js/app.js`); any unit can add one. This unit also splits its data across files: `content.js` (settings, term meanings, accepted answers), `questions.js` (written questions) and `notes.js` (slide notes).

On the spinal cord cross section, `source/nervous/spinal-cord-section.png` is the textbook figure with the two labels the teacher drew on her slide added (ventral median fissure, dorsal median sulcus).

## The marketing course
`marketing.html` doesn't use the shared quiz app. It runs `js/marketing/app.js`, which is built around learning the material rather than labeling diagrams:
- **Lessons:** each section (2.1 to 2.7, plus the FRQ task verbs) is split into short parts. Each part is read first, then checked right away with a few questions on exactly that part.
- **Today's review:** every question and term from a finished lesson goes into a mixed daily review. A right answer pushes an item's next review out (1, 2, 4, then 7 days); a miss brings it back the same day. An item counts as mastered after two right answers in a row.
- **Vocabulary gets harder:** a term is multiple choice the first time and typed from memory after that.
- **Chart and table questions:** real line, bar, stacked bar and pie charts to interpret.
- **Practice exam:** 25 multiple-choice questions across all sections with no feedback until the end, then a score, a per-section breakdown and what was missed.
- **Free-response practice:** three scenarios with parts to answer in writing, each with a model answer and a checklist to self-grade against. The scenarios are made up for practice; they aren't from the teacher.
- **Also:** a printable study guide, flashcards, a matching game, a math drill (CAC and per-unit profit) and the review packet as fill-in-the-blank notes.

| File | What it holds |
|---|---|
| `js/marketing/content.js` | Vocabulary (`GLOSSARY`), written questions (`CONCEPT_QUESTIONS`), fill-in notes, matching sets and FRQs |
| `js/marketing/lessons.js` | The lessons (`LESSONS`) and the chart and table questions |
| `js/marketing/app.js` | The course app |
| `css/marketing.css` | The course's look (colors, type, cards), applied on top of `css/styles.css` to `body.course`. Each section's color and icon are set in `UNIT.sections`. Fonts load from Google Fonts. |

Progress is saved in the browser's localStorage under `apbus.marketing.*`.

## Run locally
```bash
python3 -m http.server 8765
```
Then open http://localhost:8765.

## Deploy
Pushing to `main` redeploys GitHub Pages automatically.

## Project layout
| Path | What it is |
|---|---|
| `index.html`, `body.html`, `skeletal.html`, `nervous.html` | Hub and unit pages |
| `css/`, `js/app.js` | Shared styles, and the quiz app used by the anatomy units |
| `js/<unit>/content.js` | Unit settings (sections, storage key), term meanings, accepted alternate answers and concept questions. **Edit this to add questions.** |
| `js/<unit>/diagrams.js` | Generated label positions. Don't edit it by hand. |
| `source/<unit>/` | Original figures (slide screenshots or images pulled from the slide decks) |
| `tools/spec_<unit>.py` | Each diagram's crop and label boxes |
| `tools/build_diagrams.py` | Crops `source/` into `images/<unit>/` and writes `js/<unit>/diagrams.js` |

## Adding or fixing a diagram
Label boxes are defined in `tools/spec_<unit>.py` in the original image's pixel coordinates.
After you change them, rebuild and check the red debug boxes:
```bash
python3 tools/build_diagrams.py skeletal --debug
```
A diagram can also list `"gray"` boxes (same coordinates), which the build paints over the image to hide parts that aren't on the test.
This needs Pillow (`pip install pillow`). Delete `images/*/debug_*.png` when you're done; they're git-ignored.

## Adding a unit
1. Put the figures in `source/<unit>/` and write `tools/spec_<unit>.py`. Copy `spec_skeletal.py`; each diagram needs a `section`.
2. Add the unit name to `UNITS` in `tools/build_diagrams.py` and run the build.
3. Write `js/<unit>/content.js`, with `window.UNIT` (sections, storage key), `GLOSSARY`, `ALIASES`, `CONCEPT_QUESTIONS` and, optionally, `SLIDE_NOTES`. Every diagram term needs a glossary entry. A section with no diagrams works as a questions-only topic.
4. Copy `skeletal.html` to `<unit>.html`, point its scripts at the new unit, and add a card to `index.html`.
