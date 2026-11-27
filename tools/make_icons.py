# App icon: an F1 helmet (tools/icon.svg) rendered with headless Chromium, then scaled to the icon sizes.
import asyncio, os
from PIL import Image
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
async def render():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 1024, 'height': 1024})).new_page()
        await pg.goto('file://' + os.path.join(HERE, 'icon.svg')); await pg.screenshot(path='/tmp/pilot-icon-1024.png'); await b.close()
asyncio.run(render())
im = Image.open('/tmp/pilot-icon-1024.png').convert('RGB')
def save(size, out, pad=0.0):
    x = im
    if pad:
        bg = Image.new('RGB', im.size, (0x14, 0x28, 0x4A)); sm = im.resize((int(1024 * (1 - pad)),) * 2, Image.LANCZOS)
        bg.paste(sm, ((1024 - sm.width) // 2,) * 2); x = bg
    x.resize((size, size), Image.LANCZOS).save(os.path.join(ROOT, out))
save(180, 'icons/apple-touch-icon.png'); save(192, 'icons/icon-192.png'); save(512, 'icons/icon-512.png'); save(512, 'icons/icon-maskable-512.png', .18)
print('ok')
