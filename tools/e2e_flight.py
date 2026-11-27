# Der Flug end to end at phone and tablet size: destination map, cockpit orders (done right, plus one
# deliberate wrong press), take-off, landing questions, arrival with stamp. One flight per pilot rank.
# Serve on :8766 first. python3 tools/e2e_flight.py <outdir>
import asyncio, sys, json
from playwright.async_api import async_playwright
OUT = sys.argv[1]; BASE = 'http://127.0.0.1:8766/'
async def press(pg, req):
    k, v = req.split(':')
    if k == 'hdg':
        cur = (await pg.evaluate('window.FL.state()'))['hdg']
        await pg.click(f'.ctl-knob .kb[data-d="{1 if int(v) > cur else -1}"]')
    elif k in ('flaps', 'thrust'): await pg.click(f'.ctl-lever[data-k="{k}"] .stop[data-v="{v}"]')
    else: await pg.click(f'[data-k="{k}"]')
async def fly(pg, name, flights, shots):
    await pg.evaluate(f"localStorage.setItem('wf.fl', JSON.stringify({{at:'gua',visited:['gua'],flights:{flights},open:['mex','pan','hav']}}))")
    await pg.goto(BASE + '#/flug'); await pg.wait_for_selector('.dest')
    if shots: await pg.screenshot(path=f'{OUT}/{name}-f1-map.png', full_page=True)
    await pg.click('.dest'); await pg.wait_for_selector('#go')
    if shots: await pg.screenshot(path=f'{OUT}/{name}-f2-ready.png')
    await pg.click('#go'); wrong_done = False; n = 0
    while n < 400:
        n += 1
        if await pg.query_selector('.arrive'): break
        if await pg.query_selector('#tower .opt:not([disabled])'):
            opts = await pg.query_selector_all('#tower .opt')
            await opts[n % 3 == 0 and 1 or 0].click(); await pg.wait_for_timeout(150)
            if shots and n < 80 and not await pg.query_selector(f'img.never'): pass
            await pg.click('#next'); await pg.wait_for_timeout(150); continue
        need = await pg.evaluate('window.FL && window.FL.need()')
        if need:
            if not wrong_done:
                await pg.click('.ctl-gear') if 'gear:up' not in need and 'gear:down' not in need else None
                wrong_done = True; await pg.wait_for_timeout(200)
                if shots: await pg.screenshot(path=f'{OUT}/{name}-f3-halt.png')
            await press(pg, need[0]); await pg.wait_for_timeout(120)
            if shots and n == 3: await pg.screenshot(path=f'{OUT}/{name}-f4-order.png')
            continue
        await pg.wait_for_timeout(250)
        if shots and await pg.query_selector('.spell') and not await pg.evaluate('window._shotSpell'):
            await pg.evaluate('window._shotSpell=1'); await pg.screenshot(path=f'{OUT}/{name}-f5-landing.png')
    await pg.wait_for_timeout(1500)
    if shots: await pg.screenshot(path=f'{OUT}/{name}-f6-arrive.png', full_page=True)
    st = await pg.evaluate("JSON.parse(localStorage.getItem('wf.fl'))")
    print(name, 'tier flights', flights, '-> arrived:', bool(await pg.query_selector('.arrive')), 'at', st['at'], 'open', len(st['open']), 'loops', n)
async def run(p, name, vp, mobile, dark=False):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport=vp, device_scale_factor=2, is_mobile=mobile, has_touch=True, locale='de-DE', color_scheme='dark' if dark else 'light')
    pg = await ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    await pg.goto(BASE); await pg.wait_for_selector('.flight-card')
    await pg.screenshot(path=f'{OUT}/{name}-f0-home.png', full_page=True)
    # spelling pools per rank
    pools = await pg.evaluate("[0,1,2,3,4].map(t => window.FLgen.landingItems(t, 11).map(i => i.show + '[' + i.gap + ']' + (i.rest||'') + ' / ' + i.opts.join('|')))")
    for t, items in enumerate(pools): print(name, 'tier', t, len(items), '|', '; '.join(items[:7]))
    if name == 'phone':
        for t in range(5):
            for run in range(2):
                pl = await pg.evaluate(f"(()=>{{const p=window.FLgen.flightPlan({t},{{rain:true,cold:true,night:false}},window.FLgen.CITY.ber); return [...p.ground,...p.climb,...p.cruise,...p.approach].map(x=>(x.pre?x.pre+' ':'')+x.text)}})()")
                print('  rank', t, 'plan', run + 1, '::', ' | '.join(pl))
    for i, fl in enumerate([0, 2, 4, 7, 11] if name == 'phone' else [4]):
        await fly(pg, name, fl, i == 0 or name != 'phone')
    print(name, 'ERRORS:', errs or 'none'); await b.close()
async def main():
    async with async_playwright() as p:
        await run(p, 'phone', {'width': 390, 'height': 844}, True)
        await run(p, 'tablet', {'width': 1180, 'height': 820}, False, True)
asyncio.run(main())
