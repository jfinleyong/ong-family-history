"""Build the standalone reader exclusively from the published data."""
import base64
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
SRC = ROOT / 'src'
BUILD = ROOT / 'build'
TARGET = BUILD / 'ong-family-history.html'
JAVASCRIPT = 'core branch tree fan map library whole navigation reader'.split()
STYLES = 'style map reader library explore simple sections'.split()


def local_file(folder, name):
    path = (folder / name).resolve()
    if folder.resolve() not in path.parents or not path.is_file():
        raise ValueError(f'Invalid archive asset: {name}')
    return path


def record(name):
    return json.loads(local_file(DATA, name).read_text(encoding='utf-8'))


def load_data():
    data = {}
    for key, path in record('manifest.json').items():
        data[key] = ({k: record(v) for k, v in path.items()}
                     if isinstance(path, dict) else record(path))
    for key, profile in data['P'].items():
        if key.startswith('P') and profile != []:
            raise ValueError('An anonymous profile contains identifying fields')
    for artifact in data['images']:
        path = local_file(DATA / 'images', artifact.pop('file'))
        mime = {'.png': 'image/png', '.jpg': 'image/jpeg'}[path.suffix]
        encoded = base64.b64encode(path.read_bytes()).decode('ascii')
        artifact['src'] = f'data:{mime};base64,{encoded}'
    return data


def join_sources(ext, names):
    return '\n'.join((SRC / ext / f'{name}.{ext}').read_text(encoding='utf-8')
                     for name in names)


def build():
    html = join_sources('html', ['template'])
    for name in ('nav', 'tools'):
        html = html.replace(f'%%{name.upper()}%%\n', join_sources('html', [name]))
    data = json.dumps(load_data(), ensure_ascii=False, separators=(',', ':'))
    # Escape opening angle brackets inside inline JSON to protect the script tag.
    html = html.replace('%%CSS%%', join_sources('css', STYLES))
    html = html.replace('%%JS%%', join_sources('js', JAVASCRIPT))
    html = html.replace('%%DATA%%', data.replace('<', r'\u003c'))
    BUILD.mkdir(exist_ok=True)
    TARGET.write_bytes(html.encode('utf-8'))
    return TARGET


if __name__ == '__main__':
    path = build()
    print(hashlib.sha256(path.read_bytes()).hexdigest(), path.relative_to(ROOT))
