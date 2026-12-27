# SPDX-License-Identifier: LicenseRef-MITNC-1.0
"""Install the public 1.3.0 data from a verified local bank or the signed release."""
import gzip
import hashlib
import json
import os
import re
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'recordings/beta/manifest.json'
KEY = re.compile(r's[0-9]{4}|f[0-9]{3}|j[0-5]|histidx|studio13')
RETIRED = re.compile(r'[vz][0-9]{3}|pbvoice|histidx')


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def check(flag, message):
    if not flag:
        raise ValueError(message)


def install(out, previous):
    manifest = json.loads(MANIFEST.read_text('utf8'))
    bank = manifest['files']
    check(len(bank) == 631 and all(KEY.fullmatch(k) for k in bank), 'Unexpected public bank manifest')
    options = [ROOT / 'dist' / manifest[k] for k in ('name', 'apk')]
    given = os.environ.get('ATLAS_VOICE_SOURCE')
    source = Path(given) if given else next((p for p in options if p.is_file()), None)
    if not source or not source.is_file():
        raise FileNotFoundError('Save HanZang-voices-1.3.0.zip or HanZang-open-1.3.0.apk under dist/. '
                                'See https://github.com/ShokouP/historical-linguistics-lab/releases/tag/v1.3.0')
    h = digest(source)
    check(h in (manifest['sha256'], manifest['apkSHA256']), 'Unexpected archive or APK digest')
    prefix = 'data/' if h == manifest['sha256'] else 'assets/data/'
    kept = {k: v for k, v in previous.items() if not RETIRED.fullmatch(k)}
    check(len(kept) == 88 and not set(kept).intersection(bank) and not any(k.startswith('moe') for k in kept),
          'Unexpected base. Rebuild the public intermediate with python web/build.py')
    target = out / 'data'
    target.mkdir(parents=True, exist_ok=True)
    with ZipFile(source) as archive:
        check(len(archive.namelist()) == len(set(archive.namelist())), 'Duplicate file name')
        for k, ref in bank.items():
            payload = archive.read(prefix + k + '.gz')
            check(hashlib.sha256(payload).hexdigest() == ref, 'Bad bank member ' + k)
            path = target / (k + '.gz')
            if not path.is_file() or digest(path) != ref:
                path.write_bytes(payload)
    idx = json.loads(gzip.decompress((target / 'histidx.gz').read_bytes()))
    check(idx['edition'] == 'open' and idx['format'] == 13 and not idx['preview'], 'Wrong edition')
    check(idx['checkpoint'] == manifest['commit'] and idx['count'] == manifest['groups'] == 18742,
          'Unexpected SkTTS release')
    check(set(k.partition(':')[0] for k in idx['entries']) ==
          set('3 7 m0 m1 m2 m3 m4 m5 n0 n1 n2'.split()), 'Unexpected reconstruction table')
    check(len(set(idx['frequent']['characters'])) == 5000, 'Invalid character list')
    return {**kept, **bank}
