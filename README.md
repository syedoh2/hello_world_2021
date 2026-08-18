# Interaction design / art experiments

Studio notebook for sketches, sensors, machine vision, and playable text.

Each experiment lives in its own folder. Open a p5 sketch by serving the repo and visiting that sketch's `index.html`.

## Layout

```
sketches/          p5.js visual and interaction studies
physical/          Arduino and analog sensor tests
ml-vision/         Teachable Machine and computer-vision notes
play/              text games and narrative toys
drawing/           turtle / generative drawing
archive/           early programming notes, kept for reference
```

## Sketches

| Experiment | What it is |
| --- | --- |
| [sketches/blank-canvas](sketches/blank-canvas/) | empty p5 canvas to start from |
| [sketches/painter](sketches/painter/) | looping marks that reset on click |
| [sketches/jitter-bugs](sketches/jitter-bugs/) | a field of jittering ellipses |
| [sketches/pong](sketches/pong/) | two-paddle pong — `A`/`Z` and `L`/`,` |

## Physical

- [physical/potentiometer](physical/potentiometer/) — Arduino sketch that maps a pot on `A0` to a byte and writes it over serial
- [physical/pressure-mapping.py](physical/pressure-mapping.py) — maps a pressure/pot reading onto color names

## ML / vision

- [ml-vision/teachable-machine](ml-vision/teachable-machine/) — webcam classifier (ml5 + Teachable Machine); overlays `cheers.jpg` on the trained `action` label
- [ml-vision/notes](ml-vision/notes/) — computer-vision reading notes

## Play / drawing

- [play/mad-libs.py](play/mad-libs.py) — prompt-driven story
- [play/red-moon.py](play/red-moon.py) — text murder-mystery
- [drawing/turtle-star.py](drawing/turtle-star.py) — turtle geometry

## Run

From the repo root:

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) for the studio index, or jump straight to a sketch such as [http://localhost:8080/sketches/painter/](http://localhost:8080/sketches/painter/).

Python experiments run from the terminal:

```bash
python3 play/red-moon.py
python3 drawing/turtle-star.py
```
