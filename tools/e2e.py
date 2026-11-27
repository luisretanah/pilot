# Walk the whole app headlessly at phone and tablet size: home, fuzzy search, entry, topic,
# my words, circuit map, a full race with Boxenstopp and podium. Serve on :8766 first.
# python3 tools/e2e.py <outdir>
import asyncio, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8766/'
async def run(p, name, vp, mobile, dark=False):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport=vp, device_scale_factor=2, is_mobile=mobile, has_touch=True, locale='de-DE', color_scheme='dark' if dark else 'light')
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    shot = lambda n, full=False: pg.screenshot(path=f'{OUT}/{name}-{n}.png', full_page=full)
    await pg.goto(BASE); await pg.wait_for_selector('.game'); await shot('01-home')
    await pg.fill('#q', 'Fogel'); await pg.wait_for_timeout(300); await shot('02-fuzzy')
    first = await pg.text_content('#sugg .sugg a')
    print(name, 'Fogel ->', first)
    await pg.fill('#q', 'ging'); await pg.wait_for_timeout(200); print(name, 'ging ->', await pg.text_content('#sugg .sugg a'))
    await pg.goto(BASE + '#/wort/Hund'); await pg.wait_for_selector('.word'); await pg.wait_for_timeout(1500); await shot('03-entry', True)
    await pg.click('#keep')
    await pg.goto(BASE + '#/suchen'); await pg.wait_for_timeout(300); await shot('04-dict')
    await pg.goto(BASE + '#/thema/mathe'); await pg.wait_for_timeout(300); await shot('05-topic')
    await pg.goto(BASE + '#/meine'); await pg.wait_for_timeout(300); await shot('06-mine')
    await pg.goto(BASE + '#/rennen'); await pg.wait_for_timeout(300); await shot('07-map', True)
    for circ in ['guatemala']:
        await pg.goto(BASE + '#/rennen/' + circ); await pg.wait_for_selector('#go'); await shot('08-start')
        await pg.click('#go'); await pg.wait_for_timeout(3600); await shot('09-q1')
        n = 0
        while await pg.query_selector('.opt:not([disabled])'):
            opts = await pg.query_selector_all('.opt')
            await opts[n % 4 == 3 and 1 or 0].click()  # mostly first option: some right, some wrong
            await pg.wait_for_timeout(250)
            if n == 2: await shot('10-feedback')
            await pg.click('#next'); n += 1
            await pg.wait_for_timeout(300)
            if await pg.query_selector('.flag'): await pg.wait_for_timeout(1800)
            if n > 40: break
        await pg.wait_for_timeout(500); await shot('11-result')
        print(name, 'answered', n, 'result:', (await pg.text_content('.result h2')) if await pg.query_selector('.result') else 'NO RESULT')
    # other circuit types render (unlock them for the test)
    await pg.evaluate("localStorage.setItem('wf.race', JSON.stringify({guatemala:1,mexiko:1,monaco:1,monza:1,silverstone:1}))")
    for circ in ['mexiko', 'monaco', 'silverstone', 'suzuka']:
        await pg.goto(BASE + '#/rennen/' + circ); await pg.wait_for_selector('#go'); await pg.click('#go'); await pg.wait_for_timeout(3600)
        await shot('12-' + circ)
    print(name, 'ERRORS:', errs or 'none')
    await b.close()
async def main():
    async with async_playwright() as p:
        await run(p, 'phone', {'width': 390, 'height': 844}, True)
        await run(p, 'tablet', {'width': 1180, 'height': 820}, False)
        await run(p, 'dark', {'width': 390, 'height': 844}, True, True)
asyncio.run(main())
