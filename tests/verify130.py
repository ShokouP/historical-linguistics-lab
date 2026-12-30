# SPDX-License-Identifier: LicenseRef-MITNC-1.0
"""Verify the public Android payload and read every audio slot without a decoder or network."""
import base64
import gzip
import hashlib
import json
import re
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def verify_bundle(z, previous):
    if not __debug__:
        raise RuntimeError('Run without -O')
    manifest = json.loads((ROOT / 'recordings/beta/manifest.json').read_bytes())
    expected = json.loads((ROOT / 'android/assets-1.3.0.json').read_bytes())
    retained = {k: sha(b) for k, b in previous.items()
                if not re.fullmatch(r'[vz][0-9]{3}|pbvoice|histidx', k)}
    assert len(retained) == 88
    assert expected == {**retained, **manifest['files']}
    assert len(manifest['files']) == 631
    assert {x for x in z.namelist() if x.startswith('assets/data/')} == {
        'assets/data/' + k + '.gz' for k in expected
    }
    for k, h in expected.items():
        assert sha(z.read('assets/data/' + k + '.gz')) == h, k

    def load(k):
        return json.loads(gzip.decompress(z.read('assets/data/' + k + '.gz')))

    idx, studio = load('histidx'), load('studio13')
    assert idx['format'] == 13 and not idx['preview'] and idx['edition'] == 'open'
    assert idx['checkpoint'] == manifest['commit'] == studio['version']
    assert len(studio['panel']) == 300
    assert studio['rights'][0][1].strip() == (ROOT / 'LICENSE').read_text('utf-8-sig').strip()
    assert len(set(idx['frequent']['characters'])) == idx['frequent']['covered'] == 5000
    assert idx['count'] == len(idx['u']) == manifest['groups'] == 18742
    assert set(k.split(':')[0] for k in idx['entries']) == set('3 7 m0 m1 m2 m3 m4 m5 n0 n1 n2'.split())
    assert len(idx['entries']) == 31874 and len(idx['placed']) == 1599
    assert len(idx['pboc']) == 3274 and idx['pbHit'] == 10142
    assert sum(r[1] in idx['pboc'] for r in load('pboc')['rows']) == idx['pbHit']
    for section in ('entries', 'pboc', 'placed'):
        assert all(0 <= row[0] < idx['count'] for row in idx[section].values())
    total = idx['count'] * 2
    assert total == manifest['voices']
    seen = set()
    for n in range(0, total, idx['batch']):
        if n % idx['step'] == 0:
            traces = load('f%03d' % (n // idx['step']))
            assert len(traces) == min(idx['step'], total - n)
        group = load('s%04d' % (n // idx['batch']))
        assert len(group) == min(idx['batch'], total - n)
        for j, field in enumerate(group):
            data = base64.b64decode(field, validate=True)
            assert (data.startswith(b'RIFF') and data[8:12] == b'WAVE') or (
                data.startswith(b'OggS') and b'OpusHead' in data[:120])
            seen.add(sha(data))
            start, stop, pitch = traces[(n + j) % idx['step']]
            assert 0 <= start < stop and len(pitch) > 0
    assert len(seen) == total
    for i in range(6):
        group = load('j' + str(i))
        assert len(group) == 5
        assert all(base64.b64decode(track, validate=True)[8:12] == b'WAVE' for track in group)
    for k in ('lamejs.js', 'lame-source.zip'):
        assert z.read('assets/' + k) == (ROOT / 'android/vendor' / k).read_bytes()
    with ZipFile(BytesIO(z.read('assets/lame-source.zip'))) as src:
        assert src.testzip() is None
        assert {'COPYING', 'COPYING.LESSER', 'LICENSE', 'USE-IN-HANZANG.txt'} <= set(src.namelist())
    html = z.read('assets/index.html').decode('utf8')
    app = z.read('assets/atlas.js').decode('utf8')
    assert ('1.3.1' in html or '1.3.0' in html) and 'SkTTS 1.0 Beta' in html
    assert all(t in app for t in ('自主拟音', '诗词创作', '导出 MP3', '试听室'))
    assert all(t not in app for t in ('v0.7', 'OC26D', 'pbvoice'))
    if '1.3.1' in html:
        assert all(t in app for t in ('tempoBuffer13', 'mp3Rates13', 'soundRates13', 'verseShowIpa13'))
        assert '.playbackRate =' not in app
    print('Verified v1.3 public APK | 719 data blocks | 5,000 heads | 37,484 distinct voices | 30 verse clips')
