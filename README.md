# Kanpuriya

A 3D open-world action game set in Kanpur, Uttar Pradesh, that runs in the browser. Plain JavaScript and Three.js, no build step, no server code.

The game runs on the real, full-size Kanpur: 2,42,532 building footprints and 33,922 roads, one metre to a metre, streamed around the player. The story, police, shops, metro, landmarks and colleges all live in that one city. No Google Maps or Street View content is used.

What is real: building positions and floor areas, streets and their names, the Ganga, the nine metro stations, and places named on signboards. What is invented: building heights, colours and shop names, the small shops that fill gaps along busy streets, the story and its characters. Big merged footprints are cut into house-size plots. Landmarks and campuses are simplified models placed beside the nearest suitable road to their true position.

## What you can do
Sixteen story missions, thousands of shops to walk into, a three-floor mall with escalators, nine metro stations and a train you can ride, a helicopter you can fly (CSJM University, IIT Kanpur, Phool Bagh), autos, e-rickshaws, bikes, cars and boats, police, monsoon rain, power cuts, monkeys, paan, and an over of cricket at Green Park.

## Campuses

IIT Kanpur, CSJM University, HBTU East and HBTU West are open campuses with 35 buildings to enter: libraries, lecture halls, labs, hostels, canteens and auditoriums. There are 52 spots to find. Building names are real; where each block stands inside a campus is simplified.

## Two leads and a city that notices

Play as Raghu or his sister Gauri (B), or call the other one to walk, ride and fight beside you. Crimes need a witness: someone has to see it and phone the police, who then look for the clothes or vehicle that were seen. Change either to slip away. There are six wanted stars, slow motion (C), a phone with the Adda feed and a camera (Tab, V), a photo tour of every landmark, and random street encounters.

## Act 2, faces and light

After Dhanraj, six more chapters are played as both Raghu and Gauri, with changes of lead in the middle of a job, stealth, a truck convoy, a river chase in a storm and choices that change how things end. People have moving faces and hands. High graphics adds contact shadows, wet-road reflections, sun shafts and depth of field; Medium and Low switch these off step by step.

`js/look.js` holds the vehicle bodies, sky and story camera, `js/post.js` the picture effects, `js/act2.js` the new chapters.

## The map data

`data/kanpur.js` holds the map. To refresh it, with real shop names, schools and railway lines added, run `python3 tools/get_real_kanpur.py` (Python 3.8+, no packages).

- Buildings: Overture Maps (ODbL), with Microsoft building footprints (CDLA Permissive 2.0) as the fallback. Business names: Overture places (CDLA Permissive 2.0). Roads, water and names: OpenStreetMap (ODbL). Keep the credit line shown in the game.
- Add `?small` to the address to play the older, compact city. The game also uses it if the map file is missing.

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
| `js/boot.js`, `js/realmap.js` | Load the real map, build its road graph and metro line |
| `js/tiles.js` | Streams the city around the player, detailed up close |
| `js/fly.js` | The helicopter |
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
