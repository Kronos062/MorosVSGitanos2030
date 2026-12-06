"""Smoke test del build de producción servido como sitio estático.
Uso: python3 tests/e2e/prod_smoke.py <URL_BASE>   (p. ej. http://localhost:8081/  o  http://localhost:8081/mvg/)
Comprueba: el juego arranca, no hay errores de consola/página ni peticiones 4xx/5xx, y los audios y el manifiesto de sprites cargan."""
import sys
from playwright.sync_api import sync_playwright
from browser_flow import board_bus, depart, launch_browser, log_console_errors, open_roster
base = sys.argv[1]
bad, ok_assets, errs = [], [], []
with sync_playwright() as pw:
    b = launch_browser(pw, args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.on('response', lambda r: (bad.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else ok_assets.append(r.url) if '/assets/' in r.url else None))
    log_console_errors(pg, errs)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(base)
    open_roster(pg)
    board_bus(pg)
    depart(pg)
    debug_exposed = pg.evaluate("() => Boolean(window.__engine || window.__sprites)")
    px = pg.evaluate("() => { const c = document.querySelector('canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 400) if (d[i] + d[i+1] + d[i+2] > 60) n++; return n; }")
    b.close()
sounds = [u for u in ok_assets if '/sounds/' in u or '/music/' in u]
manifest = [u for u in ok_assets if 'sprites/manifest.json' in u]
print('peticiones /assets OK:', len(ok_assets), '| audio:', len(sounds), '| manifest sprites:', len(manifest), '| píxeles de juego en canvas:', px)
print('errores:', errs, '| 4xx/5xx:', bad, '| debug expuesto:', debug_exposed)
fail = bool(bad or errs or not manifest or debug_exposed or px < 50)
print('RESULTADO:', 'FALLO' if fail else 'OK'); sys.exit(1 if fail else 0)
