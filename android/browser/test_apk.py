# SPDX-License-Identifier: LicenseRef-MITNC-1.0
"""Offline Android UI regression test. The packaged JS and encoder are used
as-is, with a memory receiver in place of Android's document picker."""
import argparse
import base64
from pathlib import Path
import re
from zipfile import ZipFile
from playwright.sync_api import expect, sync_playwright
from test_browser import BROWSER_ARGS, check, decoded_mp3, executable

ORIGIN = 'https://appassets.androidplatform.net/'
MIME = {'js': 'application/javascript', 'css': 'text/css', 'html': 'text/html',
        'gz': 'application/octet-stream', 'woff2': 'font/woff2'}
RATES = ['0.8', '1', '1.25', '1.5', '1.75', '2']


def receive(page):
    # A chunk is acknowledged only after the previous block was received.
    result = page.evaluate("""async () => {
      const job = mobile.saving, chunks = [];
      if (!job?.mp3stream || received.shift()?.kind !== 'save') throw Error('missing save');
      for (let i = 0; i < 100; i++) {
        await pumpExport();
        if (received.length !== 1) throw Error('invalid acknowledgement count');
        const msg = received.shift();
        if (msg.kind === 'finish') {
          nativeEvent('saved', '');
          return {chunks, frames: job.pcmFrames, count: job.index};
        }
        if (msg.kind !== 'data' || msg.data.length > 32768 || job.buffers.size > 10)
          throw Error('invalid chunk or cache');
        chunks.push(msg.data);
      }
      throw Error('missing finish');
    }""")
    audio = decoded_mp3(b''.join(base64.b64decode(b, validate=True) for b in result['chunks']))
    check(0 < audio['seconds'] * 24000 - result['frames'] < 2000, 'unexpected MP3 padding')
    return result['frames'], result['count']


def exercise(page):
    loc = page.locator
    page.goto(ORIGIN + 'index.html#t=verse', wait_until='domcontentloaded')
    expect(loc('#verseText13')).to_be_visible(timeout=30000)
    page.fill('#verseText13', '期我乎桑中，要我乎上宫，送我乎淇之上矣。')
    page.select_option('#verseScheme13', 'm2')
    page.click('#verseGlyph13x15')
    page.select_option('[data-verse-pick="15"]', '2')
    values = loc('#verseRecite13 .vIpa13').all_text_contents()
    check(len(values) == 17 and values[8] != values[15], 'two 上 readings became coupled')
    page.select_option('#verseScheme13', 'p')
    values = loc('#verseRecite13 .vIpa13').all_text_contents()
    check(len(values) == 17, 'missing PBOC labels')
    page.select_option('.vAudio13 [data-pace13]', '0.8')
    page.click('#versePlay13')
    page.wait_for_function('() => player.session13?.ready && !!document.querySelector(".phonNow")')
    check(page.evaluate('player.last.plans.map(p => p.value)') == values, 'IPA differs from playback')
    page.click('#soundPause')
    expect(loc('#soundPause')).to_have_text('继续')
    initial = page.evaluate('player.session13.cursor()')
    for rate in RATES:
        page.select_option('#soundSpeed', rate)
        page.wait_for_function('() => player.session13?.ready && player.session13.paused')
        expect(loc('.vAudio13 select[data-pace13]')).to_have_value(rate)
        pos = page.evaluate('player.session13.cursor()')
        check(pos['index'] == initial['index'], 'skipped syllable')
        for field in ('offset', 'delay'):
            check(abs(initial[field] - pos[field]) < .002, 'paused drift in ' + field)
        check(page.evaluate('player.live.every(s => s.playbackRate.value === 1 && !s.detune.value)'),
              'native pitch-changing playback')
    page.click('#soundQuit')
    page.evaluate("""() => {
      window.received = [];
      mobile.port = {postMessage(msg) { received.push(JSON.parse(msg)) }};
    }""")
    frames = {}
    for rate in RATES:
        page.click('#verseMp313')
        expect(loc('#mp3Rates13 [aria-pressed=true]')).to_have_attribute('data-rate13', '2')
        page.click(f'#mp3Rates13 [data-rate13="{rate}"]')
        expect(loc('#saveMp313')).to_have_attribute('aria-label', '保存 MP3 · ' + rate + '×')
        page.click('#saveMp313')
        check(page.evaluate('mobile.saving.plans.map(p => p.value)') == values, 'MP3 IPA mismatch')
        frames[rate], count = receive(page)
        check(count == 17 and page.evaluate('player.rate === 2 && !mobile.saving'),
              'export incomplete or changed player rate')
    for rate in RATES:
        check(abs(frames['1'] / float(rate) - frames[rate]) <= 20, 'duration mismatch at ' + rate)

    page.goto(ORIGIN + 'index.html#t=time&q=東&era=mid')
    expect(loc('.timeMatch').first).to_be_visible()
    loc('.timeMatch').first.get_by_text('同小韵', exact=True).first.click()
    loc('tbody tr [data-hear][data-symbol="菄"]').first.click()
    page.click('#soundMake')
    expect(loc('#ipa13')).to_be_visible()
    check(page.evaluate('state.q') == '菄', 'selected homophone replaced by the search query')


def run(args):
    issues = []
    with ZipFile(args.apk) as package, sync_playwright() as pw:
        _, binary = executable(args.browser, pw.chromium.executable_path)
        browser = pw.chromium.launch(executable_path=str(binary), headless=True, args=BROWSER_ARGS)
        try:
            ctx = browser.new_context(viewport={'width': 360, 'height': 800}, is_mobile=True,
                                      has_touch=True, service_workers='block', locale='zh-CN')

            def serve(route):
                url = route.request.url
                if url == ORIGIN + 'favicon.ico':
                    route.fulfill(status=204)
                    return
                key = url.removeprefix(ORIGIN)
                if url.startswith(ORIGIN) and re.fullmatch(
                    r'index\.html|atlas\.(js|css)|(fflate|lamejs)\.js|font/\d+\.woff2|data/\w+\.gz', key):
                    route.fulfill(body=package.read('assets/' + key), content_type=MIME[key.split('.')[-1]])
                else:
                    issues.append(url[:80])
                    route.abort()

            ctx.route('**/*', serve)
            page = ctx.new_page()
            page.set_default_timeout(12000)
            page.on('pageerror', lambda e: issues.append(str(e)))
            exercise(page)
            check(not issues, issues)
            print('PASS', args.apk.name, 'IPA, pause, six rates, decoded MP3, selected homophone')
        finally:
            browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apk', type=Path, required=True)
    parser.add_argument('--browser', default='auto', choices=('auto', 'edge', 'chrome', 'chromium'))
    run(parser.parse_args())
