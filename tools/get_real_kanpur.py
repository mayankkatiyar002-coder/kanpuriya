#!/usr/bin/env python3
"""Build data/kanpur.js, the real-size Kanpur map, from open data. Needs only Python 3.8+ and internet.

    python3 tools/get_real_kanpur.py

Buildings and business names: Overture Maps, which merges OpenStreetMap, Microsoft and Google footprints (ODbL, places CDLA
Permissive 2.0). Its free download tool is installed from PyPI into a private folder, nothing else on the computer changes.
If that fails, Microsoft's own footprints are used. --microsoft or --osm picks one source by hand.
Roads, water, place names: OpenStreetMap contributors (ODbL). The game shows this credit on screen: keep it there.
Files you already have can be used in place of a download: --buildings FILE (GeoJSON, line GeoJSON, plain or .gz),
--roads FILE and --extras FILE (Overpass JSON made with "out geom").
"""
import argparse, array, base64, csv, datetime, gzip, io, json, math, os, re, struct, subprocess, sys, tempfile, time, urllib.parse, urllib.request, venv

S, W, N, E = 26.36, 80.18, 26.56, 80.46           # the area to build
LAT0, LON0, MX, MZ = 26.464, 80.332, 99640, 110750  # must match js/geo.js
README = 'https://raw.githubusercontent.com/microsoft/GlobalMLBuildingFootprints/main/README.md'
OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
UA = {'User-Agent': 'kanpuriya-map-builder/1.0'}
CLASS = {'motorway': 0, 'trunk': 0, 'primary': 1, 'secondary': 2, 'tertiary': 3, 'residential': 4, 'unclassified': 4, 'living_street': 4, 'service': 5, 'pedestrian': 5, 'track': 5, 'road': 4, 'footway': 6, 'path': 6, 'cycleway': 6, 'steps': 6}

def get(url, data=None, tries=4):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data, UA), timeout=300) as r: return r.read()
        except Exception as e:
            print(f'  {url[:80]}: {e}', file=sys.stderr)
            if k == tries - 1: raise
            time.sleep(15 * (k + 1))

def overpass(q):
    q = f'[out:json][timeout:240][bbox:{S},{W},{N},{E}];{q}'
    for k, u in enumerate(OVERPASS):
        try: return json.loads(get(u, urllib.parse.urlencode({'data': q}).encode(), 3))
        except Exception:
            if k == len(OVERPASS) - 1: raise

def overture(kind):
    home = os.path.join(os.path.expanduser('~'), '.cache', 'kanpuriya-overture'); exe = os.path.join(home, 'bin' if os.name != 'nt' else 'Scripts', 'overturemaps')
    if not os.path.exists(exe) and not os.path.exists(exe + '.exe'):
        print('  Setting up the Overture download tool'); venv.create(home, with_pip=True, clear=True); subprocess.run([os.path.join(os.path.dirname(exe), 'python'), '-m', 'pip', '-q', 'install', 'overturemaps'], check=True)
    out = os.path.join(tempfile.mkdtemp(), kind + '.geojsonl'); print(f'  Downloading Overture {kind}s'); subprocess.run([exe, 'download', f'--bbox={W},{S},{E},{N}', '-f', 'geojsonseq', '-t', kind, '-o', out], check=True, timeout=2400)
    return out

def xz(lon, lat): return (lon - LON0) * MX, (LAT0 - lat) * MZ
def q16(v): return max(-32700, min(32700, round(v * 2)))   # half-metre steps

def quadkeys(z=9):
    def tile(lat, lon):
        s = math.sin(math.radians(lat)); n = 1 << z
        return int((lon + 180) / 360 * n), int((.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n)
    x0, y1 = tile(S, W); x1, y0 = tile(N, E); out = set()
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1): out.add(''.join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(z - 1, -1, -1)))
    return out

def lines(path):
    with (gzip.open if path.endswith('.gz') else open)(path, 'rb') as f:
        for line in f:
            line = line.strip(b' \x1e\r\n,')
            if line.startswith(b'{'): yield json.loads(line)

def features(raw):
    if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)
    head = raw[:400].lstrip()
    if b'FeatureCollection' in head:
        yield from json.loads(raw)['features']; return
    for line in io.BytesIO(raw):
        line = line.strip(b' \x1e\r\n,')
        if line.startswith(b'{'): yield json.loads(line)

def rings(f):
    g = f.get('geometry') or {}
    if g.get('type') == 'Polygon': yield g['coordinates'][0]
    elif g.get('type') == 'MultiPolygon':
        for p in g['coordinates']: yield p[0]

def min_rect(P):
    """Smallest rectangle round a footprint: centre, half sizes, angle."""
    P = sorted(set(P))
    if len(P) < 3: return None
    def half(pts):
        h = []
        for p in pts:
            while len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0: h.pop()
            h.append(p)
        return h[:-1]
    H = half(P) + half(P[::-1]); best = None
    for i in range(len(H)):
        dx, dz = H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1]; l = math.hypot(dx, dz)
        if l < 1e-6: continue
        c, s = dx / l, dz / l; u = [p[0] * c + p[1] * s for p in H]; v = [p[1] * c - p[0] * s for p in H]
        a, b = max(u) - min(u), max(v) - min(v)
        if best is None or a * b < best[0]:
            mu, mv = (max(u) + min(u)) / 2, (max(v) + min(v)) / 2
            best = (a * b, mu * c - mv * s, mu * s + mv * c, a / 2, b / 2, math.atan2(-s, c))
    return best and best[1:]

def pack(ring, height, out):
    P = [xz(*p[:2]) for p in ring]; r = min_rect(P)
    if not r: return False
    x, z, hx, hz, a = r
    if not (-16300 < x < 16300 and -16300 < z < 16300) or hx * hz < 1.5: return False
    ar = abs(sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P)))) / 2; k = math.sqrt(max(.35, min(1, ar / (4 * hx * hz))))  # an L-shaped house keeps its true floor area
    if not height or height <= 0:   # not measured: guess storeys from the size of the footprint
        n = int(abs(x * 7.3 + z * 13.1)) % 100
        height = 3.2 * (1 + (n > 45) if ar < 45 else 1 + (n > 25) + (n > 70) + (n > 93) if ar < 160 else 2 + (n > 40) + (n > 75) + (n > 92) if ar < 700 else 2 + (n > 60)) + .6; est = 1
    else: est = 0
    b = lambda v: max(1, min(255, round(v))); out.append(struct.pack('<hhBBBB', q16(x), q16(z), b(hx * k * 4), b(hz * k * 4), int(a % math.pi / math.pi * 256) & 255, b(height * 4)))
    return 1 + est

def buildings(a):
    out, est, inside = [], 0, lambda p: W <= p[0] <= E and S <= p[1] <= N
    def take(fs):
        nonlocal est
        for f in fs:
            pr = f.get('properties') or {}; h = pr.get('height')
            try: h = float(h)
            except (TypeError, ValueError): h = 0
            if not h and pr.get('num_floors'): h = float(pr['num_floors']) * 3.2 + .6
            if not h and pr.get('building:levels'):
                try: h = float(pr['building:levels']) * 3.2 + .6
                except ValueError: pass
            for r in rings(f):
                if inside(r[0]): est += pack(r, h, out) == 2
    if a.buildings: take(lines(a.buildings) if 'geojsonl' in a.buildings else features(open(a.buildings, 'rb').read())); return out, est, a.buildings_name
    if a.osm:
        els = overpass('way[building];out geom;')['elements']
        take({'properties': e.get('tags'), 'geometry': {'type': 'Polygon', 'coordinates': [[[p['lon'], p['lat']] for p in e['geometry']]]}} for e in els if len(e.get('geometry', [])) > 3); return out, est, 'OpenStreetMap contributors'
    if not a.microsoft:
        try:
            take(lines(overture('building')))
            if len(out) > 50000: return out, est, 'Overture Maps Foundation'
            print('  Overture returned too little, using Microsoft'); 
        except Exception as e: print('  Overture did not work, using Microsoft:', e)
        out.clear(); est = 0
    link = re.findall(r'https://[^\s)]+/(\d{4}-\d\d-\d\d)/dataset-links\.csv', get(README).decode()); url = f'https://bfppub.blob.core.windows.net/%24web/{max(link)}/dataset-links.csv' if link else 'https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv'
    keys = quadkeys(); print('Index', url, 'tiles', sorted(keys))
    rows = [r for r in csv.DictReader(io.StringIO(get(url).decode())) if r['Location'] == 'India' and r['QuadKey'].zfill(9) in keys]
    if not rows: raise SystemExit('No India tiles in the index: its layout may have changed.')
    for r in rows: print('Downloading', r['Url'], r.get('Size', '')); take(features(get(r['Url']))); print(f'  {len(out):,} buildings so far')
    return out, est, 'Microsoft'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--osm', action='store_true'); ap.add_argument('--microsoft', action='store_true'); ap.add_argument('--names', help='Overture places, line GeoJSON'); ap.add_argument('--buildings'); ap.add_argument('--buildings-name', default='supplied file'); ap.add_argument('--roads'); ap.add_argument('--extras'); ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data')); a = ap.parse_args()
    load = lambda p, q: json.load(open(p, encoding='utf8')) if p else overpass(q)
    print('Roads'); R = load(a.roads, 'way[highway];out geom;')['elements']
    print('Water and names'); X = load(a.extras, '(way[natural=water];relation[natural=water];);out geom;(nwr[amenity~"^(university|college|hospital)$"][name];nwr[place~"^(suburb|neighbourhood|quarter|village|town)$"][name];nwr[railway=station][name];nwr[amenity~"^(school|bank|cinema|marketplace|restaurant|place_of_worship|police|fuel)$"][name];nwr[shop][name];nwr[tourism~"^(zoo|museum|attraction)$"][name];nwr[leisure~"^(park|stadium)$"][name];);out center tags;')['elements']
    if a.extras: rail = []
    else:
        try: rail = overpass('way[railway=rail];out geom;')['elements']
        except Exception as e: print('Railway lines skipped:', e); rail = []
    print('Buildings'); B, est, src = buildings(a)
    names, idx, road, nr = [''], {'': 0}, array.array('h'), 0
    for e in R:
        t = e.get('tags', {}); c = CLASS.get(t.get('highway', '').replace('_link', '')); g = e.get('geometry') or []
        if c is None or len(g) < 2: continue
        n = t.get('name:en') or t.get('name') or t.get('ref') or ''
        if n not in idx and len(names) < 32000: idx[n] = len(names); names.append(n)
        P = []
        for p in g:
            x, z = xz(p['lon'], p['lat'])
            if abs(x) > 16300 or abs(z) > 16300: 
                if len(P) > 1: break
                P = []; continue
            q = (q16(x), q16(z)); P and P[-1] == q or P.append(q)
        if len(P) < 2: continue
        road.extend([c | (8 if t.get('oneway') == 'yes' else 0) | (16 if t.get('bridge', 'no') != 'no' else 0), idx.get(n, 0), len(P)]); nr += 1
        for q in P: road.extend(q)
    water, places, shops, rails = [], [], [], []
    for e in rail: rails.append([round(v) for p in e.get('geometry', []) for v in xz(p['lon'], p['lat'])])
    def ring(P):
        if len(P) > 3 and P[0] == P[-1]: water.append([v for q in P for v in (max(-16000, min(16000, round(xz(*q)[0]))), max(-16000, min(16000, round(xz(*q)[1]))))])
    for e in X:
        t = e.get('tags', {})
        if t.get('natural') == 'water':
            if 'geometry' in e: ring([(p['lon'], p['lat']) for p in e['geometry']])
            open_ = [[(p['lon'], p['lat']) for p in m['geometry']] for m in e.get('members', []) if m.get('role') != 'inner' and m.get('geometry')]
            while open_:   # join a lake or river outline that is split over several ways
                P = open_.pop()
                while P[0] != P[-1]:
                    k = next((k for k, q in enumerate(open_) if P[-1] in (q[0], q[-1])), None)
                    if k is None: break
                    q = open_.pop(k); P += q[1:] if q[0] == P[-1] else q[-2::-1]
                ring(P)
        if t.get('name') and ('lat' in e or 'center' in e):
            c = e.get('center', e); x, z = xz(c['lon'], c['lat']); kind = t.get('amenity') or ('shop' if t.get('shop') else None) or t.get('place') or t.get('railway') or t.get('tourism') or t.get('leisure')
            if kind != 'water': (shops if kind in ('school', 'bank', 'cinema', 'marketplace', 'restaurant', 'place_of_worship', 'police', 'fuel', 'shop') else places).append([t.get('name:en') or t['name'], round(x), round(z), kind])
    try:
        seen = {(s[0].lower(), s[1] // 40, s[2] // 40) for s in shops}
        for f in lines(a.names or overture('place')) if a.names or not a.buildings else ():
            pr = f['properties']; nm = ((pr.get('names') or {}).get('primary') or '').strip(); lon, lat = f['geometry']['coordinates'][:2]
            if not 3 <= len(nm) <= 44 or (pr.get('confidence') or 0) < .6 or not (W <= lon <= E and S <= lat <= N): continue
            x, z = map(round, xz(lon, lat)); k = (nm.lower(), x // 40, z // 40)
            if k in seen: continue
            seen.add(k); cat = (pr.get('categories') or {}).get('primary') or pr.get('basic_category') or ''
            shops.append([nm, x, z, 'school' if re.search('school|college|education', cat) else 'hospital' if re.search('hospital|clinic|doctor', cat) else 'place_of_worship' if re.search('temple|mosque|church|gurud', cat) else 'shop', cat[:24]])
    except Exception as e: print('  Business names skipped:', e)
    info = {'v': 3, 'count': len(B), 'estimated': est, 'roads': nr, 'date': datetime.date.today().isoformat(), 'source': src}
    if not B or not nr: raise SystemExit('Nothing to write: no buildings or no roads found.')
    head = json.dumps({**info, 'names': names, 'places': places, 'shops': shops, 'rails': [r for r in rails if len(r) > 3], 'water': water}, ensure_ascii=False).encode(); head += b' ' * (-len(head) % 4)
    if sys.byteorder == 'big': road.byteswap()
    raw = b'KNP1' + struct.pack('<III', len(head), len(B), len(road)) + head + b''.join(B) + road.tobytes()
    os.makedirs(a.out, exist_ok=True); z = base64.b64encode(gzip.compress(raw, 9)).decode()
    with open(os.path.join(a.out, 'kanpur.js'), 'w') as f: f.write('REAL_DATA="' + z + '";\n')
    with open(os.path.join(a.out, 'info.js'), 'w') as f: f.write('var REAL_INFO=' + json.dumps(info) + ';\n')
    print(f'Done: {len(B):,} buildings ({est:,} with estimated height), {nr:,} roads, {len(shops):,} named shops and schools, {len(rails):,} railway lines, {len(z) / 1e6:.1f} MB in data/kanpur.js')

if __name__ == '__main__': main()
