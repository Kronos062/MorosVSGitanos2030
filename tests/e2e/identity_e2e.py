"""Regresión de identidad pública y guardados anteriores al cambio de nombre."""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import sync_playwright
from browser_flow import board_bus, ensure_dev_server, launch_browser, log_console_errors, stop_server

ROOT = Path(__file__).resolve().parents[2]
FIXTURES = ROOT / 'tests' / 'fixtures' / 'pre_rebrand'
SAVE_KEY = 'mvg2030_save_v1'
TITLE = 'CRÓNICAS DEL ABISMO'
PUBLIC_URL = 'https://kronos062.github.io/MorosVSGitanos2030/'


def open_save_settings(page):
    page.get_by_role('button', name='Ajustes', exact=True).click()
    page.get_by_role('button', name='Partida guardada', exact=True).click()


def export_profile(page):
    with page.expect_download() as downloaded:
        page.get_by_role('button', name='Exportar partida', exact=True).click()
    result = downloaded.value
    assert result.suggested_filename.startswith('cronicas-del-abismo-save-')
    return json.loads(result.path().read_text(encoding='utf-8'))


def visible_title(page):
    heading = page.get_by_role('heading', name=TITLE, exact=True)
    heading.wait_for(state='visible')
    page.evaluate('() => document.fonts.ready')
    assert heading.evaluate("""element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return [...range.getClientRects()].every(rect =>
            rect.width > 0 && rect.left >= 0 && rect.top >= 0 &&
            rect.right <= innerWidth && rect.bottom <= innerHeight);
    }"""), 'El título queda recortado'
    assert page.get_by_text('Año 2030', exact=True).is_visible()


def check_brand(browser, base, size, mobile, evidence):
    width, height = size
    context = browser.new_context(viewport={'width': width, 'height': height},
                                  is_mobile=mobile, has_touch=mobile)
    page = context.new_page()
    errors = []
    log_console_errors(page, errors)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base)
    assert page.title() == TITLE
    for identity in ['meta[name="application-name"]', 'meta[property="og:title"]']:
        assert page.locator(identity).get_attribute('content') == TITLE
    assert page.locator('meta[property="og:url"]').get_attribute('content') == PUBLIC_URL
    manifest = page.request.get(urljoin(base, 'app.webmanifest'))
    assert manifest.ok
    fields = {key: manifest.json()[key] for key in ('name', 'short_name', 'start_url', 'scope')}
    assert fields == {'name': TITLE, 'short_name': 'Crónicas', 'start_url': './', 'scope': './'}
    assert 'id' not in manifest.json()
    visible_title(page)
    if evidence:
        page.screenshot(path=evidence / f'menu-{width}x{height}.png', animations='disabled')
    assert page.evaluate('(key) => localStorage.getItem(key)', SAVE_KEY) is None
    page.get_by_role('button', name='Jugar', exact=True).click()
    visible_title(page)
    assert page.locator('.faction-moros').get_by_text('MOROS', exact=True).is_visible()
    assert page.locator('.faction-gitanos').get_by_text('GITANOS', exact=True).is_visible()
    if evidence:
        page.screenshot(path=evidence / f'facciones-{width}x{height}.png', animations='disabled')

    faction = 'gitanos' if mobile else 'moros'
    page.locator(f'.faction-{faction}').click()
    page.get_by_role('button', name='Entendido', exact=True).click()
    page.locator('.char-card').first.wait_for()
    new_profile = page.evaluate('(key) => JSON.parse(localStorage.getItem(key))', SAVE_KEY)
    assert new_profile['faction'] == f'bando_{faction}'
    assert new_profile['gold'] == 0 and new_profile['progress']['runs'] == 0
    assert new_profile['bindings']['swapWeapon'] == 'KeyR'
    board_bus(page)
    assert not errors, errors
    context.close()
    print(f'PASS - {width}×{height}: identidad, metadatos, facciones y perfil nuevo')


def check_legacy_profile(browser, base, path):
    raw = path.read_text(encoding='utf-8')
    expected = json.loads(raw)
    origin = urlsplit(base)
    state = {'cookies': [], 'origins': [{
        'origin': f'{origin.scheme}://{origin.netloc}',
        'localStorage': [{'name': SAVE_KEY, 'value': raw}],
    }]}
    context = browser.new_context(storage_state=state)
    page = context.new_page()
    page.goto(base)
    visible_title(page)
    open_save_settings(page)
    assert page.evaluate('(key) => localStorage.getItem(key)', SAVE_KEY) == raw
    assert export_profile(page) == expected
    page.reload()
    page.get_by_role('button', name='Jugar', exact=True).click()
    page.locator('.char-card').first.wait_for()
    assert page.locator('.faction-choice').count() == 0
    assert page.evaluate('(key) => localStorage.getItem(key)', SAVE_KEY) == raw
    context.close()

    context = browser.new_context()
    page = context.new_page()
    page.goto(base)
    open_save_settings(page)
    page.locator('#import-save-input').set_input_files({
        'name': 'moros-vs-gitanos-2030-save-1791831600000.json',
        'mimeType': 'application/json',
        'buffer': path.read_bytes(),
    })
    page.wait_for_function('(key) => localStorage.getItem(key) !== null', arg=SAVE_KEY)
    assert page.evaluate('(key) => JSON.parse(localStorage.getItem(key))', SAVE_KEY) == expected
    page.reload()
    open_save_settings(page)
    assert export_profile(page) == expected
    context.close()
    print(f'PASS - {path.stem}: carga sin reescritura, recarga, importación antigua y exportación íntegra')


def main():
    process = None
    base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
    if len(sys.argv) == 1:
        process = ensure_dev_server(ROOT)
    evidence = os.environ.get('MVG_BRAND_EVIDENCE')
    evidence = Path(evidence) if evidence else None
    if evidence:
        evidence.mkdir(parents=True, exist_ok=True)
    try:
        with sync_playwright() as playwright:
            browser = launch_browser(playwright)
            for size, mobile in [((1280, 720), False), ((844, 390), True), ((568, 320), True)]:
                check_brand(browser, base, size, mobile, evidence)
            for name in ('bando_moros.json', 'bando_gitanos.json'):
                check_legacy_profile(browser, base, FIXTURES / name)
            browser.close()
    finally:
        stop_server(process)


if __name__ == '__main__':
    main()

