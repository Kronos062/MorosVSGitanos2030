import os
import subprocess
import time
import urllib.request
from urllib.error import URLError


def ensure_dev_server(root, port=4173):
    """Reuse a running Vite dev server or start one for the test suite."""
    url = f'http://127.0.0.1:{port}/@vite/client'

    def ready():
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                return response.status == 200 and 'javascript' in response.headers['Content-Type']
        except (URLError, TimeoutError):
            return False

    if ready():
        return None
    local_vite = os.path.join(root, 'node_modules', 'vite', 'bin', 'vite.js')
    process = subprocess.Popen(
        ['node', local_vite, '--configLoader', 'runner', '--host', '127.0.0.1', '--port', str(port), '--strictPort'],
        cwd=root,
    )
    for _ in range(60):
        if process.poll() is not None:
            raise RuntimeError(f'Vite dev terminó con código {process.returncode}')
        if ready():
            return process
        time.sleep(0.25)
    stop_server(process)
    raise RuntimeError(f'Vite dev no está disponible en {url}')


def stop_server(process):
    if process is not None:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def launch_browser(playwright, **options):
    executable = os.environ.get('MVG_E2E_BROWSER')
    return playwright.chromium.launch(**({'executable_path': executable} if executable else {}), **options)


def log_console_errors(page, errors):
    def on_console(message):
        url = message.location['url']
        if message.type == 'error' and not url.endswith('/favicon.ico'):
            errors.append((message.text, url))

    page.on('console', on_console)


def open_roster(page, faction='moros'):
    page.get_by_role('button', name='Jugar', exact=True).click()
    page.locator(f'.faction-{faction.lower()}').click()
    page.get_by_role('button', name='Entendido', exact=True).click()
    page.locator('.char-card').first.wait_for()


def board_bus(page):
    sheet = page.locator('.character-sheet[open]')
    if not sheet.count():
        page.locator('.char-card').first.click()
    sheet.get_by_role('button', name='Seleccionar', exact=True).click()
    page.get_by_role('region', name='Autobús').wait_for()


def depart(page, *, debug=False):
    if debug:
        page.get_by_role('button', name='Dificultad', exact=True).click()
        page.get_by_text('Semilla manual de prueba', exact=True).click()
        page.get_by_label('Semilla de partida', exact=True).fill('94')
        page.get_by_role('button', name='Volver al autobús', exact=True).click()
    page.locator('.bus-stop-door').click()
    page.get_by_role('button', name='Bajar y jugar').click()
    page.locator('.hud').wait_for()
    if debug:
        page.wait_for_function('() => window.__engine?.running === true')
    else:
        page.locator('.map-arrival').wait_for(state='hidden')
