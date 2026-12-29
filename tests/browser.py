"""Run the generated QA pages in a browser. No server or downloads required."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
build = root / 'build'
source = (build / 'ong-family-history.html').read_text(encoding='utf-8')


def script(name):
    return (root / 'tests' / 'browser' / (name + '.js')).read_text(encoding='utf-8')


checks = script('archive').replace(' /* combined */', script('generations'))
checks = checks.replace(' /* zoom trials */', script('zoom'))
test = source.replace('</body>', '<script>' + checks + '</script></body>')
(build / 'checks.html').write_text(test, encoding='utf-8')
for group, sizes in {
    'layouts': [(320, 720), (390, 820), (870, 760), (1280, 766)],
    'breakpoints': [(375, 750), (895, 750), (896, 750), (1101, 750)],
    'extended': [(1100, 785)],
    'print': [(940, 950)]
}.items():
    case = {'extended': 'extended', 'print': 'preview'}.get(group, 'qa')
    frames = ''.join(f'<iframe title="{w}px" width="{w}" height="{h}" src="checks.html#{case}"></iframe>'
                     for w, h in sizes)
    page = f'<!doctype html><meta charset="utf-8"><title>{group}</title>{frames}'
    (build / (group + '.html')).write_text(page, encoding='utf-8')
    print(f'Open build/{group}.html')
