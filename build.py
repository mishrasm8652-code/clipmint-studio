"""Build ClipMint in Render. Each dependency is verified before publishing."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path, PurePosixPath
import hashlib
import json
import shutil
import tempfile
import time
from urllib.request import Request, urlopen

BASE = 'https://clipmint-studio-sm.gallantcoconut128.chatgpt.site/'
ROOT = Path(__file__).resolve().parent
SOURCES = ('app.js', 'index.html', 'caption-worker.js', 'processor.js', 'studio.css', 'mark.svg')

def download(item, folder):
    path, spec = item
    name = PurePosixPath(path)
    if (name.is_absolute() or '..' in name.parts or ':' in path or '\\' in path
            or any(part.startswith('.') for part in name.parts)):
        raise ValueError('Invalid asset path')
    size = spec['size']
    if not 0 < size < 15 * 1024 * 1024:
        raise ValueError('Invalid asset size')
    target = folder.joinpath(*name.parts)
    target.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(3):
        try:
            req = Request(BASE + path, headers={'Accept-Encoding': 'identity'})
            with urlopen(req, timeout=70) as response:
                body = response.read(size + 1)
            if len(body) != size or hashlib.sha256(body).hexdigest() != spec['sha256']:
                raise ValueError('Integrity check failed for ' + path)
            target.write_bytes(body)
            print('Verified', path, flush=True)
            return
        except (OSError, ValueError) as exc:
            if attempt == 2:
                raise RuntimeError('Could not retrieve ' + path + ' from the original studio. Check asset availability or use the full ClipMint-Render package.') from exc
            time.sleep(2 ** attempt)

def build():
    files = json.loads((ROOT / 'assets.json').read_text(encoding='utf-8'))
    if len(files) != 36:
        raise ValueError('Incomplete dependency list')
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        out = Path(tmp) / 'dist'
        out.mkdir()
        for file in SOURCES:
            shutil.copyfile(ROOT / file, out / file)
        with ThreadPoolExecutor(max_workers=5) as pool:
            list(pool.map(lambda item: download(item, out), files.items()))
        previous = ROOT / 'dist'
        if previous.is_symlink():
            raise ValueError('Refusing to replace a linked output directory')
        if previous.exists():
            previous.rename(Path(tmp) / 'previous')
        out.rename(previous)
    print('ClipMint is ready in dist.')
if __name__ == '__main__':
    build()
