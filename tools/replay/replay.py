"""Verify the v1.2.0 public index with Node, or delegate a full replay to master.py."""
import argparse
import gzip
import json
from pathlib import Path
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def verify_index(engine, output):
    spec = json.loads(subprocess.check_output(
        ['node', str(HERE / 'plan.js'), str(engine), 'plan']))
    bank = ROOT / 'recordings' / 'history'
    stored = json.loads(gzip.decompress((bank / 'histidx.gz').read_bytes()))
    rebuilt = spec['index']
    if any(stored.get(k) != v for k, v in rebuilt.items()):
        raise ValueError('Historical index mismatch')
    if (stored.get('model'), stored.get('run')) != ('SkTTS v0.7', 'OC26D'):
        raise ValueError('Wrong model')
    modes = stored['modes']
    if len(modes) != rebuilt['count'] or [modes.count(k) for k in 'DAR'] != [109, 3726, 10759]:
        raise ValueError('Unexpected routing')
    forms = json.loads((engine / 'oc26d' / 'fixtures.json').read_bytes())['forms']
    reference = {form: i for i, form in enumerate(sorted(forms))}
    rows = json.loads(gzip.decompress((ROOT / 'web/data/pboc.gz').read_bytes()))['rows']
    hits = [r for r in rows if r[1] in reference]
    if (reference != stored['pboc'] or len(forms) != 101 or len(hits) != 376
            or len({r[0] for r in hits}) != 374):
        raise ValueError('PBOC mismatch')
    if output is not None:
        output.mkdir(parents=True, exist_ok=False)
        for key in ('index', 'skipped'):
            (output / (key + '.json')).write_text(
                json.dumps(spec[key], ensure_ascii=False) + '\n', encoding='utf-8')
        (output / 'pboc.json').write_text(
            json.dumps(reference, ensure_ascii=False) + '\n', encoding='utf-8')
    print('Index OK:', rebuilt['readings'], 'entries,', rebuilt['count'],
          'slots,', len(spec['skipped']), 'skipped forms,', len(hits), 'PBOC rows')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('engine', type=Path, help='Unpacked SkTTS v0.7.0 folder')
    p.add_argument('--jobs', type=int, choices=range(1, 9), default=3)
    p.add_argument('--output', type=Path, help='New directory to retain work files')
    p.add_argument('--index-only', action='store_true', help='No PyAV, NumPy or PyTorch needed')
    p.add_argument('--python', default=sys.executable, help='Python interpreter with SkTTS dependencies')
    args = p.parse_args()
    engine = args.engine.resolve()
    verify_index(engine, args.output if args.index_only else None)
    if args.index_only:
        return
    with tempfile.TemporaryDirectory(prefix='atlas-replay-') as tmp:
        out = args.output or Path(tmp) / 'check'
        from master import main as render
        render([str(engine), str(out), '--python', args.python, '--workers', str(args.jobs)])


if __name__ == '__main__':
    main()
