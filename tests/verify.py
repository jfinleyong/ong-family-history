"""Validate the published 29 December 2026 edition, offline."""
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from build import build, join_sources, JAVASCRIPT

if not __debug__:
    raise RuntimeError('Run the checks without python -O')


def read_data(html):
    start = html.index('const DATA=') + len('const DATA=')
    return json.JSONDecoder().raw_decode(html[start:])[0]


def graph_counts(data, baseline):
    people = {key for key in data['P'] if not baseline or not key.startswith('L')}
    graph = {key: set() for key in people}
    for family, parents, children, *_ in data['F']:
        if baseline and family.startswith('LF'):
            continue
        for parent in filter(bool, parents):
            for person in [*parents, *(row[0] for row in children)]:
                if person and parent != person:
                    graph[parent].add(person)
                    graph[person].add(parent)
    components = []
    while people:
        group = [people.pop()]
        for person in group:
            for other in graph[person]:
                if other in people:
                    people.remove(other)
                    group.append(other)
        components.append(len(group))
    return len(graph), sum(map(len, graph.values())) // 2, sorted(components, reverse=True)


def check():
    digests = (ROOT / 'SHA256SUMS').read_text().splitlines()
    assert len(digests) >= 6
    for line in digests:
        digest, path = line.split('  ', 1)
        assert hashlib.sha256((ROOT / path).read_bytes()).hexdigest() == digest, path
    current = ROOT / 'editions/2026-12-29/ong-family-history.html'
    rebuilt = build()
    assert rebuilt.read_bytes() == current.read_bytes(), 'The build and edition differ'
    html = rebuilt.read_text(encoding='utf-8')
    data = read_data(html)
    previous = read_data((ROOT / 'editions/2026-12-28/whole-tree.html').read_text(encoding='utf-8'))
    assert {k for k in data if data[k] != previous[k]} == {'scope', 'proof', 'findings'}
    assert [row[1:] for row in data['findings']] == [row[1:] for row in previous['findings']]
    assert data['proof'][1:] == previous['proof'][1:]
    people, families, notes = data['P'], data['F'], data['notes']
    anonymous = {k for k in people if k.startswith('P')}
    assert len(anonymous) == 1956 and all(people[k] == [] for k in anonymous)
    assert all(k in anonymous for k, v in people.items() if not v)
    assert len(families) == len({f[0] for f in families}) == 2535
    assert graph_counts(data, True) == (8361, 14339, [8352, 2] + [1] * 7)
    assert graph_counts(data, False) == (8836, 15172, [8827, 2] + [1] * 7)
    positions = data['positions']
    assert people.keys() == positions.keys()
    assert len({tuple(v[:2]) for v in positions.values()}) == len(people)
    assert all(0 <= x <= 1700 and 0 <= y <= 1050 for x, y, _ in positions.values())
    assert set(re.findall(r'\bdata-id="([^"]+)"', html.split('<script>const DATA')[0])) <= people.keys()
    assert "default-src 'none'" in html and "connect-src 'none'" in html
    assert not re.search(r'<(?:script|img|iframe|source|video|audio|link)\b[^>]*?(?:src|href)="(?:https?:|//|file:)', html, re.I)
    assert not re.search(r'\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|\beval\(', join_sources('js', JAVASCRIPT))
    assert not any(marker in html for marker in ['qa3()', 'moreQA()', '://localhost:', '127.0.0.1', '/Users/'])
    assert len(notes) == 316
    assert sorted(n for _, _, refs in data['bib'] for n in refs) == list(range(1, len(notes) + 1))

    def valid_refs(refs):
        return refs and all(isinstance(n, int) and 1 <= n <= len(notes) for n in refs)

    family_ids = {f[0] for f in families}
    for key, entry in data['prefs'].items():
        assert people[key] and entry[1] and valid_refs(entry[0])
    for key, entry in data['fproof'].items():
        assert key in family_ids and entry[1] and entry[2] and valid_refs(entry[0])
    for key, rows in data['extra'].items():
        assert people[key] and all(valid_refs(row[2]) for row in rows)
    for image in data['images']:
        assert valid_refs(image['ns']) and image['src'].startswith('data:image/')
        assert people[image['who']] and all(people[k] for k in image.get('keys', []))
        assert len(image['crop']) == 4
    for section in ['log', 'proof', 'findings', 'next', 'scope', 'stories', 'fproof']:
        text = json.dumps(data[section], ensure_ascii=False)
        for number in re.findall(r'\[(\d+)(?:\||\])', text):
            assert valid_refs([int(number)])
        for key in re.findall(r'\{([A-Z0-9]+)\}', text):
            assert people.get(key)
        for number in re.findall(r'"@(\d+)"', text):
            assert int(number) < len(data['images'])
        for key in re.findall(r'(?<![a-zA-Z])I(\d{10,12})', text):
            assert people.get(key)
    chapters = {s['id'] for s in data['stories']}
    assert len(chapters) == len(data['stories']) == 23
    assert all(people[k] for story in data['stories'] for k in story['ids'])
    for _, _, key, story, _ in data['findings']:
        assert people[key] and (not story or story in chapters)
    catalog = data['archive']
    assert len(catalog['citations']) == 23036 and len(catalog['media']) == 4100
    assert all(people[k] for _, keys, *_ in catalog['media'] for k in keys)
    for key, source, *_ in catalog['citations']:
        assert people[key] and source in catalog['sources']
    print('PASS: reproducible edition, release digests, anonymous placeholders, graphs, references and offline assets.')


if __name__ == '__main__':
    check()
