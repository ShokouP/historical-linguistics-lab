# SPDX-License-Identifier: LicenseRef-MITNC-1.0
# Copyright (c) 一安 (ShokouP)
"""Exercise the distributed HTML through an offline desktop browser, with real downloads."""
from __future__ import annotations

import argparse
from array import array
import base64
import csv
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import time
from urllib.parse import parse_qs
import zipfile

import av
from PIL import Image
from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parent
DEFAULT_HTML = HERE.parent.parent / 'dist' / 'HanZang-open-1.3.1.html'
PUBLIC_DATA = "84dd48c977eed85675ae6a5b9878f770bffaba2ef1dfd141d455dd97d01dd9a3"
BROWSER_ARGS = [
    '--disable-gpu', '--disable-gpu-compositing', '--disable-accelerated-2d-canvas',
    '--disable-webgl', '--disable-accelerated-video-decode', '--disable-background-networking',
    '--disable-component-update', '--mute-audio', '--no-first-run', '--no-default-browser-check',
]


def check(ok, what):
    if not ok:
        raise AssertionError(what)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def inspect_file(path):
    """Independently hash each embedded resource, without loading a second copy of the HTML."""
    data = {}
    payload = hashlib.sha256()
    fonts = 0
    lame = policy = None
    with path.open("rb") as stream:
        for line in stream:
            payload.update(line)
            if line.startswith(b'<script type="application/octet-stream"'):
                header, encoded = line.rstrip().split(b'>', 1)
                check(encoded.endswith(b'</script>'), 'incomplete data element')
                key = header.split(b'id="', 1)[1][:-1].decode("ascii")
                raw = base64.b64decode(encoded[:-9], validate=True)
                if key == 'lame-source':
                    check(lame is None, 'duplicate source zip')
                    lame = digest(raw)
                else:
                    check(key.startswith('data-') and key[5:] not in data, key)
                    data[key[5:]] = digest(raw)
            elif line.startswith(b'<meta http-equiv="Content-Security-Policy"'):
                policy = line.decode()
            elif b'url(data:font/woff2;base64,' in line:
                fonts += line.count(b'url(data:font/woff2;base64,')
    check(digest(json.dumps(data, sort_keys=True, separators=(',', ':')).encode()) == PUBLIC_DATA,
          'Public data manifest does not match')
    check(fonts == 11 and lame, 'Missing fonts or LAME source')
    check(policy and "connect-src 'none'" in policy and policy.count("'sha256-") == 4,
          'Expected four inline script hashes and no network connections')
    return dict(file=path.name, bytes=path.stat().st_size, sha256=payload.hexdigest(),
                data_blocks=len(data), fonts=fonts, lame_source_sha256=lame)


def executable(name, installed):
    paths = {
        'edge': ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
                 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
                 '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
                 shutil.which('microsoft-edge')],
        'chrome': ['C:/Program Files/Google/Chrome/Application/chrome.exe',
                   'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
                   '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                   shutil.which('google-chrome')],
        'chromium': [shutil.which("chromium"), shutil.which("chromium-browser"), installed],
    }
    for kind in paths if name == 'auto' else [name]:
        for candidate in paths[kind]:
            if candidate and Path(candidate).is_file():
                return kind, candidate
    raise RuntimeError('Install a desktop browser or run python -m playwright install chromium')


def decoded_mp3(raw):
    check(len(raw) > 0 and len(raw) % 288 == 0, 'partial MP3 frame')
    samples = peak = 0
    resample = av.AudioResampler(format='s16', layout='mono', rate=24000)
    with av.open(io.BytesIO(raw), format='mp3') as source:
        stream = source.streams.audio[0]
        check((stream.rate, stream.channels, stream.bit_rate) == (24000, 1, 96000),
              'wrong MP3 stream parameters')
        for frame in source.decode(stream):
            for pcm in resample.resample(frame):
                samples += pcm.samples
                values = array('h', bytes(pcm.planes[0])[:pcm.samples * 2])
                peak = max(peak, max(map(abs, values), default=0))
    check(peak > 500 and samples > 2400, 'empty or silent MP3')
    return dict(seconds=round(samples / 24000, 3), peak=peak, rate=24000, kbps=96)


def download(page, selector, extension, rate=None):
    with page.expect_download(timeout=120000) as ready:
        page.locator(selector).click()
        if selector in ('#mp313', '#verseMp313'):
            current = page.locator('select[data-pace13]').first.input_value()
            picked = page.locator('#mp3Rates13 [aria-pressed=true]')
            expect(picked).to_have_attribute('data-rate13', current)
            if rate is not None:
                page.click(f'#mp3Rates13 [data-rate13="{rate}"]')
                expect(picked).to_have_attribute('data-rate13', rate)
            page.click('#saveMp313')
            expect(page.locator('select[data-pace13]').first).to_have_value(current)
    item = ready.value
    check(item.suggested_filename.endswith(extension), item.suggested_filename)
    check(item.failure() is None, f'download failed at {selector}')
    raw = item.path().read_bytes()
    check(raw, f'empty file at {selector}')
    return raw


def import_json(page, raw):
    with page.expect_file_chooser() as dialog:
        page.click('#drawer [data-do="importfav"]')
    dialog.value.set_files({'name': '收藏.json', 'mimeType': 'application/json', 'buffer': raw})


def test_ui(page, info, pictures, long_test):
    loc = page.locator

    def shot(name):
        if pictures:
            pictures.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(pictures / f"{info['browser']}-{name}.png"), animations='disabled')

    def tab(key):
        page.click(f'#tabs [data-v="{key}"]')
        expect(loc('#out')).to_have_attribute('aria-busy', 'false')
        expect(loc('#out')).not_to_contain_text('暂时无法读取这份资料')

    def listen(selector, kind):
        loc(selector).first.click()
        expect(loc('#soundKind')).to_contain_text(kind)
        expect(loc('#soundStatus')).to_have_text('已播完', timeout=22000)
        page.click('#soundQuit')

    expect(loc('#out')).to_contain_text('U+6C34')
    expect(loc('footer')).to_contain_text('公开离线网页版 1.3.1')
    expect(loc('#webNotice13')).to_be_hidden()
    check('公开离线网页' in page.title(), 'missing edition label')
    shot('home')
    listen('#out [data-hear^="h"]', '真人录音')
    listen('#out [data-hear^="u"]', 'SkTTS 1.0 Beta')
    page.fill('#q', '東')
    page.press('#q', 'Enter')
    expect(loc('#out')).to_contain_text('U+6771')
    page.click('#out button.fav')
    expect(loc('#nSaved')).to_have_text('1')
    tab('oc')
    report = download(page, '#out [data-do=export]', '.csv')
    lines = list(csv.reader(io.StringIO(report.decode("utf-8-sig"))))
    check(len(lines) >= 2 and '東' in ''.join(lines[1]), 'CSV lookup')
    info['csv_rows'] = len(lines) - 1
    tab('custom')
    page.fill('#ipa13', 'tuŋ35')
    page.click('#savePlan13')
    page.fill('#planName13', '网页备份测试')
    page.fill('#planGlyph13', '董')
    page.click('#drawer [data-do=axCommit]')
    expect(loc('#nSaved')).to_have_text('2')
    info['custom_mp3'] = decoded_mp3(download(page, '#mp313', '.mp3'))

    page.click('#saved')
    backup = download(page, '#drawer [data-do=savefav]', '.json')
    parsed = json.loads(backup)
    check(parsed.get('app') == '汉藏语言对照大全' and len(parsed['items']) == 2, 'backup contents')
    params = [parse_qs(item) for item in parsed['items']]
    check(any(q.get('q') == ['東'] for q in params), 'bookmark not saved')
    check(any(q.get('ipa') == ['tuŋ35'] for q in params), 'reading not saved')
    for _ in range(2):
        loc('#drawer [data-do=remove]').first.click()
    expect(loc('#drawerTitle')).to_contain_text(' · 0')
    import_json(page, b'{"app":"unexpected","items":[]}')
    expect(loc('#toast')).to_contain_text('格式不正确')
    import_json(page, backup)
    expect(loc('#drawerTitle')).to_contain_text(' · 2')
    expect(loc('#detail')).to_contain_text('网页备份测试')
    import_json(page, backup)
    expect(loc('#toast')).to_contain_text('已导入 0 条')
    page.click('#dclose')
    info['favorites_round_trip'] = ['東', 'tuŋ35']

    page.click('#help')
    expect(loc('#detail')).to_contain_text('LicenseRef-MITNC-1.0')
    expect(loc('#detail')).to_contain_text('公开离线网页版 1.3.1')
    page.click('#detail [data-do=sourcesaudio]')
    expect(loc('#detail')).to_contain_text('LGPL-3.0')
    code = download(page, '#detail [data-lame-source]', '.zip')
    check(digest(code) == info['lame_source_sha256'], 'source ZIP differs from the embedded file')
    with zipfile.ZipFile(io.BytesIO(code)) as archive:
        check({'COPYING', 'COPYING.LESSER', 'LICENSE', 'src/js/Lame.js'} <= set(archive.namelist()),
              'missing LGPL notices')
        check(archive.testzip() is None, 'source ZIP CRC')
    page.click('#dclose')
    check(download(page, 'footer [data-lame-source]', '.zip') == code, 'footer source ZIP')

    tab('studio')
    page.click('#out [data-do=axS_View][data-v=freq]')
    expect(loc('#out')).to_contain_text('5,000')
    expect(loc('#freqSearch13')).to_be_visible()
    tab('verse')
    page.fill('#verseText13', '山水之间')
    page.select_option('#verseForm13', 'rml')
    page.click('#verseCompose13')
    draft = page.input_value('#verseText13').splitlines()
    check(len(draft) == 7 and draft[4] == draft[5], '如梦令 pattern')
    page.click('#verseUndo13')
    expect(loc('#verseText13')).to_have_value('山水之间')
    page.select_option('#verseForm13', 'wj')
    page.click('#verseExample13')
    page.fill('#verseAuthor13', '一安')
    expect(loc('#verseCount13')).to_contain_text('20 / 20')
    expect(loc('#verseShowIpa13')).to_be_checked()
    expect(loc('#verseRecite13 .vIpa13')).to_have_count(20)
    loc('#verseShowIpa13').uncheck()
    expect(loc('#verseRecite13 .vIpa13').first).to_be_hidden()
    loc('#verseShowIpa13').check()
    expect(loc('#verseRecite13 .vIpa13').first).to_be_visible()
    page.click('#versePlay13')
    expect(loc('#verseRecite13 .phonNow')).to_be_visible(timeout=20000)
    page.click('#soundPause')
    expect(loc('#soundPause')).to_have_text('继续')
    for rate in ['1.25', '1.5', '1.75', '2', '0.8', '1']:
        page.click('#soundSpeed')
        expect(loc('#soundRates13 button')).to_have_count(6)
        page.click(f'#soundRates13 [data-rate13="{rate}"]')
        expect(loc('#soundPause')).to_have_text('继续')
        expect(loc('#soundRate13')).to_have_text(rate + '×')
        expect(loc('.vAudio13 select[data-pace13]')).to_have_value(rate)
    page.click('#soundPause')
    expect(loc('#soundPause')).to_have_text('暂停')
    page.click('#soundQuit')
    poem = download(page, '#verseMp313', '.mp3')
    info['poem_mp3'] = decoded_mp3(poem)
    check(info['poem_mp3']['seconds'] > 7, 'poem cut short')
    check(download(page, '#webRetry13', '.mp3') == poem, 'download retry failed')
    # Export at all supported speeds without changing the local listening speed.
    info['speed_seconds'] = {'1': info['poem_mp3']['seconds']}
    page.select_option('.vAudio13 [data-pace13]', '1.5')
    page.click('#verseMp313')
    page.click('#mp3Rates13 [data-rate13="1.25"]')
    page.click('#drawer [data-do=close]')
    expect(loc('.vAudio13 [data-pace13]')).to_have_value('1.5')
    for rate in ['0.8', '1.25', '1.5', '1.75', '2']:
        raw = download(page, '#verseMp313', '.mp3', rate)
        secs = decoded_mp3(raw)['seconds']
        check(abs(secs - info['poem_mp3']['seconds'] / float(rate)) < .085,
              f'bad export duration at {rate}x')
        info['speed_seconds'][rate] = secs
    images = {}
    for theme in ('paper', 'ink', 'red'):
        page.click(f'[data-verse-theme="{theme}"]')
        page.click('#versePreview13')
        expect(loc('#verseImage13 canvas')).to_be_visible()
        data = download(page, '#verseSaveImage13', '.png')
        with Image.open(io.BytesIO(data)) as im:
            im.load()
            check(im.format == 'PNG' and min(im.size) >= 960, 'invalid PNG')
            images[theme] = {'size': list(im.size), 'sha256': digest(data)}
    check(len({v['sha256'] for v in images.values()}) == 3, 'identical themes')
    info['png'] = images
    page.locator('#verseDesk13').scroll_into_view_if_needed()
    page.keyboard.press('Control+Home')
    shot('poem')
    page.reload(wait_until='load')
    expect(loc('#verseText13')).to_have_value(re.compile('夜静溪桥小'))
    expect(loc('#verseAuthor13')).to_have_value('一安')
    expect(loc('.vAudio13 [data-pace13]')).to_have_value('1.5')
    page.select_option('.vAudio13 [data-pace13]', '1')
    expect(loc('#nSaved')).to_have_text('2')
    page.set_viewport_size({'width': 360, 'height': 800})
    check(page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), 'narrow layout overflow')
    shot('narrow')
    page.fill('#verseText13', '水𠀀')
    expect(loc('#verseMp313')).to_be_disabled()
    expect(loc('#verseSaveImage13')).to_be_enabled()
    page.click('[data-verse-absent="1"]')
    page.fill('#hand13', 'tuŋ35')
    page.click('#handCommit13')
    page.click('#verseReturn13')
    expect(loc('#verseAudioHint13')).to_contain_text('自填')
    info['corrected_mp3'] = decoded_mp3(download(page, '#verseMp313', '.mp3'))
    if long_test:
        page.select_option('#verseForm13', 'free')
        page.fill('#verseText13', '水水水水水。\n' * 65)
        page.click('#versePreview13')
        expect(loc('#verseImageHint13')).to_contain_text('64')
        info['long_mp3'] = decoded_mp3(download(page, '#verseMp313', '.mp3'))
        check(info['long_mp3']['seconds'] > 180, 'long MP3 cut short')


def run(args):
    path = args.html.resolve(strict=True)
    info = inspect_file(path)
    requests, errors = [], []
    with tempfile.TemporaryDirectory(prefix=".hanzang-check-") as temp, sync_playwright() as pw:
        browser, binary = executable(args.browser, pw.chromium.executable_path)
        instance = pw.chromium.launch(executable_path=str(binary), headless=True,
                                       args=BROWSER_ARGS, downloads_path=temp)
        info.update(browser=browser, browser_version=instance.version)
        try:
            context = instance.new_context(locale='zh-CN', color_scheme='light', offline=True,
                                           service_workers='block', accept_downloads=True,
                                           viewport={'width': 1300, 'height': 870})
            page = context.new_page()
            # Scope observations to the page. Edge loads its own edge://downloads-hub/
            # as a separate browser surface when a real download begins.
            page.on('request', lambda r: requests.append(r.url.partition('#')[0]))
            page.on('popup', lambda p: errors.append("unexpected popup " + p.url[:120]))
            page.set_default_timeout(12000)
            page.set_default_navigation_timeout(90000)
            page.on("pageerror", lambda err: errors.append(str(err)[:240]))
            page.on("console", lambda m: errors.append(m.text[:240]) if m.type == "error" else None)
            begin = time.monotonic()
            page.goto(path.as_uri(), wait_until='load')
            page.locator('#out[aria-busy="false"]').wait_for(state='attached', timeout=30000)
            info['ready_seconds'] = round(time.monotonic() - begin, 3)
            test_ui(page, info, args.screenshots, args.long)
            unexpected = [q[:120] for q in requests if q != path.as_uri()]
            check(not unexpected, f"unexpected requests {unexpected[:3]}")
            check(not errors, errors)
            info.update(external_requests=0, offline=True, page_errors=0)
        finally:
            instance.close()
    text = json.dumps(info, ensure_ascii=False, indent=2)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(text + '\n', encoding='utf-8')
    print(text)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=DEFAULT_HTML)
    parser.add_argument('--browser', choices=('auto', 'edge', 'chrome', 'chromium'), default='auto')
    parser.add_argument('--report', type=Path, help='Optional JSON report')
    parser.add_argument('--screenshots', type=Path, help='Optional screenshot folder')
    parser.add_argument('--long', action='store_true', help='Also verify a 325-character MP3 export')
    os.environ['CUDA_VISIBLE_DEVICES'] = '-1'
    run(parser.parse_args())
