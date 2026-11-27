# Das Match end to end: question samples per kind, a won match (mostly right answers) and a lost
# one (mostly wrong), phone and tablet, light and dark. Serve on :8766 first.
# python3 tools/e2e_match.py <outdir>
import asyncio, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8766/'
async def play(pg, name, cup, right_rate, shots):
    await pg.goto(BASE + '#/match'); await pg.wait_for_selector('.circuit')
    await pg.goto(BASE + '#/match/' + cup); await pg.wait_for_selector('#go')
    if shots: await pg.screenshot(path=f'{OUT}/{name}-m1-start.png')
    await pg.click('#go'); n = 0; shot_q = False
    while n < 300:
        n += 1
        if await pg.query_selector('.result'): break
        if await pg.query_selector('.opt:not([disabled])'):
            it = await pg.evaluate('window.MTcur')
            opts = await pg.query_selector_all('.opt')
            texts = [await o.text_content() for o in opts]
            good = (n * 37 % 100) < right_rate * 100
            idx = texts.index(it['ok']) if good else next(i for i, t in enumerate(texts) if t != it['ok'])
            if shots and not shot_q: await pg.screenshot(path=f'{OUT}/{name}-m2-question.png'); shot_q = True
            await opts[idx].click(); await pg.wait_for_timeout(200)
            nxt = await pg.query_selector('#next')
            if nxt:
                if shots and n < 30: await pg.screenshot(path=f'{OUT}/{name}-m3-miss.png')
                await nxt.click()
            continue
        await pg.wait_for_timeout(300)
    await pg.wait_for_timeout(1200)
    if shots: await pg.screenshot(path=f'{OUT}/{name}-m4-result.png', full_page=True)
    print(name, cup, 'rate', right_rate, '->', await pg.text_content('.result h2') if await pg.query_selector('.result') else 'NO RESULT', '| loops', n)
async def run(p, name, vp, mobile, dark=False):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport=vp, device_scale_factor=2, is_mobile=mobile, has_touch=True, locale='de-DE', color_scheme='dark' if dark else 'light')
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    await pg.goto(BASE); await pg.wait_for_selector('.match-card')
    await pg.evaluate("localStorage.setItem('wf.mute','true')")
    await pg.screenshot(path=f'{OUT}/{name}-m0-home.png', full_page=True)
    if name == 'phone':
        await pg.evaluate('window.MTgen.load()')
        for k in ['reim', 'gegen', 'gruppe', 'familie']:
            qs = await pg.evaluate(f"Array.from({{length: 6}}, () => window.MTgen.q('{k}')).map(q => q.prompt + ' ' + q.opts.join('|') + ' => ' + q.ok)")
            print(k, '::', ' ;; '.join(qs))
    await pg.goto(BASE + '#/match'); await pg.wait_for_selector('.circuit')
    await pg.screenshot(path=f'{OUT}/{name}-m5-cups.png', full_page=True)
    await play(pg, name, 'acapulco', .9, True)
    if name == 'phone':
        await play(pg, name + '-lose', 'acapulco', .2, False)
        await pg.evaluate("localStorage.setItem('wf.cups', JSON.stringify({acapulco:1,miami:1,madrid:1,paris:1,london:1,newyork:1}))")
        for cup in ['madrid', 'paris', 'basel']: await play(pg, name, cup, .85, False)
    print(name, 'ERRORS:', errs or 'none'); await b.close()
async def main():
    async with async_playwright() as p:
        await run(p, 'phone', {'width': 390, 'height': 844}, True)
        await run(p, 'tablet', {'width': 1180, 'height': 820}, False, True)
asyncio.run(main())
