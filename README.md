# Kanpuriya

A 3D open-world action game set in Kanpur, Uttar Pradesh, that runs in the browser. Plain JavaScript and Three.js, no build step, no server code.

Major roads, junctions, metro stations, the Ganga and 22 landmarks follow the city's real layout, shrunk about seven times. Metro stations use published coordinates; other junctions are placed by approximate latitude and longitude. Side streets, ordinary buildings, shop names, the story and its characters are invented. No Google Maps or Street View content is used.

## What you can do
Ten-plus missions, 2,500 shops to walk into, a three-floor mall with escalators, nine metro stations and a train you can ride, autos, e-rickshaws, bikes, cars and boats, police, monsoon rain, power cuts, monkeys, paan, and an over of cricket at Green Park.

## Campuses

IIT Kanpur, CSJM University, HBTU East and HBTU West are open campuses with 35 buildings to enter: libraries, lecture halls, labs, hostels, canteens and auditoriums. There are 52 spots to find. Building names are real; where each block stands inside a campus is simplified.

## Real-size Kanpur (every mapped building)

The story city is shrunk seven times, so real houses cannot fit in it. The real-size map is a separate free-roam mode, one metre to a metre, that appears in the main menu once its data exists.

- **On GitHub Pages:** the deploy workflow runs `tools/get_real_kanpur.py`, which downloads the data and builds `data/kanpur.js`. If the download fails, the game still deploys without this mode; see the "Fetch real buildings" step in the Actions log.
- **On your computer:** run `python3 tools/get_real_kanpur.py` (Python 3.8+, no packages), then open the game.
- Buildings come from Microsoft's open building footprints (CDLA Permissive 2.0). Roads, water and names come from OpenStreetMap (ODbL). Keep the credit line shown in the game.
- Footprints are drawn as rectangles. Heights are guessed from floor area where the data has none. Colours, windows and trees are invented. This mode has no missions, shops, police or enterable buildings.

## Play locally
Open `index.html`, or run `npx serve .` and visit the address it prints.

## Deploy
The folder is a static site. Any of these works:
- **Netlify**: drag this folder onto app.netlify.com/drop
- **Vercel**: run `npx vercel --prod` in this folder
- **GitHub Pages**: push to a repository's `main` branch, then choose Settings > Pages > Source: GitHub Actions. The workflow is included.
- **itch.io**: upload the zip as an HTML game, viewport 1280 x 720, fullscreen button on

## Files
| File | What it holds |
| --- | --- |
| `js/core.js` | Maths, saving, input |
| `js/geo.js` | Kanpur's junctions and roads by latitude and longitude, landmark sites, zones, collision |
| `js/world.js` | Streets, shops, houses, trees, metro, sky, river |
| `js/landmarks.js` | J.K. Temple, Kanpur Central, Green Park, Lal Imli and the other landmark models |
| `js/humans.js` | Skinned people: motion blending, aiming, driving poses |
| `js/humans-data.js` | Converted people and motion clips |
| `js/entities.js` | Vehicle specs and models, driving physics, people, particles |
| `js/game.js` | Weapons, traffic, pedestrians, police, player, respawn |
| `js/missions.js` | Ten story missions, cab and race jobs, shops, businesses |
| `js/inside.js` | Shop interiors, stock, outfits, Z Square mall |
| `js/life.js` | Street talk, animals, weather, power cuts, metro ride, cricket, rutba |
| `js/campus.js` | The four campuses, their interiors, students |
| `js/real.js` | Real-size map mode |
| `tools/get_real_kanpur.py` | Downloads open building and road data |
| `js/post.js` | Bloom, colour, speed blur |
| `js/audio.js` | Engine, effects and radio, all synthesised |
| `js/ui.js` | Display, maps, menus, touch controls, saving |
| `js/main.js` | Renderer, camera, main loop |

Easy places to start: `VT` in `entities.js` for vehicles, `WPN` in `game.js` for weapons, `STORY` in `missions.js` for missions, `JN`, `ROADS` and `PLACES` in `geo.js` for the map (edit a latitude or longitude and the city rebuilds).

## Known limits
Single player. Progress is saved in the browser it was played in. Shopfronts and the mall have interiors; so do 35 campus buildings; ordinary homes and offices do not.

People and motion clips come from the Microsoft Rocketbox library, MIT licensed (`lib/ROCKETBOX-LICENSE`); they were reduced and recoloured.

Three.js r160 is MIT licensed (`lib/LICENSE`). Fonts load from Google Fonts and fall back to system fonts offline.
