# NSUT campus in 3D

Walk the NSUT Dwarka campus in 3D, get walking directions, and follow the route through your phone camera (AR).

[Walk the campus](https://amananand958123.github.io/nsut-campus-3d/) · [Play NSUT After Hours](https://amananand958123.github.io/nsut-campus-3d/after-hours.html) · [Open the campus map](https://amananand958123.github.io/nsut-campus-3d/map.html)

Data: © OpenStreetMap contributors (ODbL) · tree canopy © Meta & WRI (CC BY 4.0) · imagery © Esri (streamed, not stored). Building heights partly approximated; see the in-page notes.

## Walkable interiors

Use **Explore → Walkable interiors** to choose one of 24 walkable interiors. Tick **Start inside the room** before you choose, or approach the entrance and tap **Go inside**. You can also walk through the glass doors. At the Library, either side staircase leads to the raised entrance. Tap the building name indoors to collapse the controls. Raman and Saraswati have sample interiors. The Central Workshop fitting hall is accessible from campus and from the menu. The outdoor Workshop approaches remain approximate.

The lecture theatre has two stepped aisles and 125 seats. Eight interiors have an upper level. Use the stairs or approach the lift doors until **Take lift** becomes available. **Floor plan** shows a route to the room or point you choose. **Exit tour** returns you outside. Room layouts, furnishings, teaching slides and the canteen menu are illustrative.

Blocks 4, 5 and 6 each have 15 classrooms per modelled floor, with 90 classrooms across six floors. Choose A–O on either floor plan. In After Hours, press **M → Campus map** to pin a classroom. Room labels and layouts are approximate.

## Campus landmarks

Choose **NSUT Main Gate** in Explore to arrive from the street. The university name follows the curved wall on the left beside the planted entrance. The covered passage through Admin Block crosses beneath a bridge and connects the forecourt to the Library promenade by steps at both ends. Nescafé and Central Fountain are available in Explore and Directions.

## Map and directions

Search for **Central Workshop** or **Department of Design** and choose a part to visit its own approach. The map shares your saved names and heights between parts with the same OpenStreetMap ID. Edits stay in your browser unless you export them.

Directions mark approximate approaches and stop outside enclosed residential plots. If you tour a building along the way, directions resume from the exit. Select **My GPS location** again if you want to restart live tracking. Check entrances and access signs on campus.

## Walking controls

- Use the camera button or **V** to switch between first and third person outdoors. Interiors use first person.
- Walk with **WASD** or the arrow keys. Hold **Shift** to run. Drag to look around.
- On a phone, hold the left side or **Hold to walk**. Slide up to run and drag the right side to look.
- **Hide controls** clears the view. **Show controls** restores the panels.

## Run it on your computer

There is no build step. Serve the folder with any static web server, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. The 3D pages also open straight from disk (`file://`), in which case textures load from `assets/textures.js`.

The 3D view and the 2D map need WebGL. If a browser has it turned off, the pages explain how to turn on hardware acceleration instead of showing a blank screen.

## Project files

| File | What it is |
| --- | --- |
| `index.html` | Redirects to `campus.html`, keeping any deep link. |
| `campus.html` | The 3D campus walk, directions and AR guide. |
| `after-hours.html` | NSUT After Hours, the story game on the same 3D campus. |
| `map.html` | The 2D/3D campus map (MapLibre) with editable building names and heights. |
| `field-guide.html` | Phone guide for recording walking routes. |
| `shared/part*.js` | Code shared by the two 3D pages. |
| `shared/campus-data.js` | Route graph, room notes and tree positions shared by the two 3D pages. |
| `shared/webgl-fallback.js` | Messages shown when WebGL is unavailable or the graphics context is lost. |
| `assets/tex/` | Surface textures and the Admin portico photo. |
| `vendor/three.min.js` | three.js r147. |

## Photo credit

The Admin portico relief uses the projected detail from [Prateek Karandikar’s 2010 photograph](https://commons.wikimedia.org/wiki/File:NSIT_Delhi_-_front_entrance_to_Academic_and_Administrative_Block.JPG) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The photograph was resized for web delivery. Surface textures are from [Poly Haven](https://polyhaven.com/).
