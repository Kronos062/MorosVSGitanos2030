"""Regresión de entrada multitáctil real del navegador mediante CDP, en Edge/Chromium."""
import json
from pathlib import Path

from playwright.sync_api import sync_playwright
from browser_flow import board_bus, depart, ensure_dev_server, launch_browser, open_roster, stop_server

ROOT = Path(__file__).resolve().parents[2]
URL = 'http://127.0.0.1:4173/?spritedebug&touchdiag=1'


def center(page, selector):
    rect = page.locator(selector).bounding_box()
    assert rect, selector
    return {'x': round(rect['x'] + rect['width'] / 2), 'y': round(rect['y'] + rect['height'] / 2)}


class Fingers:
    def __init__(self, context, page):
        self.cdp = context.new_cdp_session(page)
        self.active = {}

    def send(self, kind, point):
        # La ruta de CDP para varios punteros recibe el contacto que cambia.
        self.cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [point]})

    def down(self, finger, point):
        self.active[finger] = {'id': finger, **point}
        self.send('touchStart', self.active[finger])

    def move(self, finger, dx, dy):
        point = self.active[finger]
        point['x'] += dx
        point['y'] += dy
        self.send('touchMove', point)

    def up(self, finger):
        self.send('touchEnd', self.active.pop(finger))


def check_dash(page, fingers):
    joystick = center(page, '.joystick')
    fire = center(page, '.touch-fire')
    dash = center(page, '.touch-btn.dash')
    x0 = page.evaluate('() => window.__engine.player.x')
    fingers.down(1, joystick)
    fingers.move(1, 32, 0)
    page.wait_for_function('x => window.__engine.player.x > x + 5', arg=x0)
    fingers.down(2, fire)
    page.wait_for_function("""() => window.__engine.touchShoot &&
        window.__engine.projectiles.some(shot => shot.owner === 'player')""")
    start = 'window.__engine.player'
    fingers.down(3, dash)
    page.wait_for_function(f'() => {start}.isDashing && window.__engine.touchMove.active && window.__engine.touchShoot',
                           timeout=1500)
    fingers.up(3)
    assert page.evaluate('() => window.__engine.touchMove.active && window.__engine.touchShoot')
    page.wait_for_function(f'() => !{start}.isDashing && {start}.dashCooldown < {start}.dashCooldownMax - 0.2 && {start}.dashCooldown > 0.3')
    fingers.down(3, dash)
    fingers.up(3)
    assert page.evaluate(f'() => !{start}.isDashing && {start}.dashCooldown < {start}.dashCooldownMax - 0.1')
    page.wait_for_function(f'() => {start}.dashCooldown <= 0')
    assert page.evaluate(f'() => !{start}.isDashing')
    fingers.move(1, -64, 0)
    fingers.down(3, dash)
    page.wait_for_function(f"""() => {start}.isDashing && window.__engine.touchMove.x < 0 &&
        window.__engine.touchShoot""", timeout=1500)
    fingers.up(3)

    fingers.down(4, fire)
    fingers.up(4)
    assert page.evaluate('() => window.__engine.touchShoot')
    fingers.up(2)
    assert page.evaluate('() => window.__engine.touchMove.active && !window.__engine.touchShoot')
    fingers.up(1)
    assert page.evaluate('() => !window.__engine.touchMove.active && !window.__engine.touchShoot')

    # Un toque mantenido no se repite al terminar el tiempo de reutilización.
    page.wait_for_function(f'() => {start}.dashCooldown <= 0')
    fingers.down(5, dash)
    page.wait_for_function(f'() => {start}.isDashing')
    page.wait_for_function(f'() => {start}.dashCooldown <= 0')
    fingers.up(5)
    page.wait_for_timeout(120)
    assert page.evaluate(f'() => !{start}.isDashing && {start}.dashCooldown <= 0')


def prefer_pointer_only(page, selector):
    # Emula entrega parcial: se mantiene el pointerdown real y se oculta
    # touchstart al botón elegido, sin cambiar el contacto del joystick.
    page.evaluate("""selector => {
        const stop = event => {
            if (!(event.target instanceof Element) || !event.target.closest(selector)) return;
            window.removeEventListener('touchstart', stop, true);
            event.stopImmediatePropagation();
        };
        window.addEventListener('touchstart', stop, true);
    }""", selector)


def check_action_chords(page, fingers):
    joystick = center(page, '.joystick')
    fire = center(page, '.touch-fire')
    dash = center(page, '.touch-btn.dash')
    ultimate = center(page, '.touch-ultimate')
    interact = center(page, '.touch-interact')
    fingers.down(1, joystick)
    fingers.move(1, 0, 30)
    page.wait_for_function('() => window.__engine.touchMove.active')

    fingers.down(2, dash)
    page.wait_for_function('() => window.__engine.player.isDashing && window.__engine.touchMove.active',
                           timeout=1500)
    fingers.up(2)
    page.wait_for_function('() => !window.__engine.player.isDashing')

    def fire_ultimate(finger, shooting, pointer_only=False):
        # Prepara la carga entre casos. La definitiva se dispara mediante un contacto real de CDP.
        page.evaluate("""() => {
            const e = window.__engine;
            e.ultimateCooldown = 0;
            e.energy = e.ultimateEnergyCost();
        }""")
        page.wait_for_function("""() => {
            const e = window.__engine;
            return !e.ultimatePositionBlock() && e.ultimateCooldown <= 0 &&
                e.energy >= e.ultimateEnergyCost() &&
                document.querySelector('.touch-ultimate').getAttribute('aria-disabled') === 'false';
        }""")

        if pointer_only:
            prefer_pointer_only(page, '.touch-ultimate')
        fingers.down(finger, ultimate)
        fingers.up(finger)
        page.wait_for_function("""shooting => {
            const e = window.__engine;
            return e.ultimateCooldown > 0 && e.touchMove.active && e.touchShoot === shooting;
        }""", arg=shooting, timeout=1600)

    fire_ultimate(2, False)
    fingers.down(2, fire)
    page.wait_for_function('() => window.__engine.touchShoot')
    fire_ultimate(3, True, pointer_only=True)
    fingers.up(2)

    # Acerca un cofre real al jugador. La interacción efectiva la resuelve el motor.
    chest = page.evaluate("""() => {
        const e = window.__engine;
        const { x, y } = e.player;
        e.chests.length = 0;
        e.spawnChest('chest_street', x, y + 10, e.currentRoomId);
        return e.chests[0].id;
    }""")
    page.wait_for_function("() => document.querySelector('.touch-interact').getAttribute('aria-disabled') === 'false'")
    prefer_pointer_only(page, '.touch-interact')
    fingers.down(2, interact)
    fingers.up(2)
    page.wait_for_function("""id => {
        const e = window.__engine;
        return e.chests.find(chest => chest.id === id)?.opened && e.touchMove.active;
    }""", arg=chest, timeout=1600)

    assert page.locator('.touch-swap').count() == 0
    previous_weapon = page.evaluate("""() => {
        const e = window.__engine;
        e.pickups.length = 0;
        e.spawnPickup(e.player.x, e.player.y + 8, 'weapon', '#fff', 0, 'bat');
        return e.player.weaponId;
    }""")
    assert previous_weapon != 'bat'
    fingers.down(2, interact)
    fingers.up(2)
    page.wait_for_function("""reserve => {
        const e = window.__engine;
        return e.player.weaponId === 'bat' && e.player.reserveWeaponId === reserve && e.touchMove.active;
    }""", arg=previous_weapon, timeout=1600)

    swap = center(page, '.touch-swap')
    prefer_pointer_only(page, '.touch-swap')
    fingers.down(2, swap)
    fingers.up(2)
    page.wait_for_function("""active => window.__engine.player.weaponId === active &&
        window.__engine.touchMove.active""", arg=previous_weapon, timeout=1600)
    # Con ambas vías presentes, el gesto mueve el arma una vez.
    fingers.down(2, swap)
    fingers.up(2)
    page.wait_for_function("""() => window.__engine.player.weaponId === 'bat' &&
        window.__engine.touchMove.active""", timeout=1600)

    # Suprime solo la entrega de pointerdown al dash. El navegador sigue enviando
    # touchstart de confianza con tres contactos y el joystick conserva su captura.
    fingers.down(2, fire)
    page.wait_for_function('() => window.__engine.touchShoot')
    page.wait_for_function('() => window.__engine.player.dashCooldown <= 0')
    page.evaluate("""() => {
        window.addEventListener('pointerdown', event => event.stopImmediatePropagation(),
            { capture: true, once: true });
        document.querySelector('.touch-btn.dash').addEventListener('touchstart', event => {
            window.__dashTouch = [event.isTrusted, event.touches.length];
        }, { once: true });
    }""")
    fingers.down(3, dash)
    page.wait_for_function("""() => {
        const e = window.__engine;
        return e.player.isDashing && e.touchMove.active && e.touchShoot;
    }""", timeout=1500)
    assert page.evaluate('() => window.__dashTouch') == [True, 3]
    fingers.up(3)
    assert page.evaluate('() => window.__engine.touchMove.active && window.__engine.touchShoot')

    fingers.cdp.send('Input.dispatchTouchEvent', {'type': 'touchCancel', 'touchPoints': []})
    fingers.active.clear()
    page.wait_for_function('() => !window.__engine.touchMove.active && !window.__engine.touchShoot')


def check_bus(page, *, mobile):
    layout = page.locator('.bus-interior').evaluate("""interior => {
        const style = getComputedStyle(interior);
        const stage = interior.querySelector('.bus-stage').getBoundingClientRect();
        const header = document.querySelector('.bus-header').getBoundingClientRect();
        const controls = document.querySelector('.bus-controls').getBoundingClientRect();
        return {
            framed: parseFloat(style.borderTopWidth) > 0,
            fits: stage.top >= header.bottom && stage.bottom <= controls.top && stage.width > 0,
        };
    }""")
    assert layout == {'framed': not mobile, 'fits': True}, layout


def check_mobile_hud(page):
    assert page.locator('.run-loadout').count() == 1
    assert not page.locator('.run-loadout').is_visible()
    shield = page.locator('.hud-shield-mobile')
    assert shield.is_visible() and '0/0' in shield.inner_text()
    page.evaluate("""async () => {
        const { getEnemy } = await import('/src/content/enemies.ts');
        const e = window.__engine;
        e.player.maxShield = 80;
        e.player.shield = 40;
        e.spawnEnemyInRoom(getEnemy('boss_dragon_2030'), true);
        e.pushStats();
    }""")
    assert '40/80' in shield.inner_text()
    assert shield.locator('.health-bar-fill').evaluate('fill => fill.style.width') == '50%'
    page.locator('.boss-bar').first.wait_for()
    layout = page.evaluate("""() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const vitals = rect('.health-bar-container');
        const toolbar = rect('.touch-toolbar');
        const boss = rect('.boss-bar');
        return {
            corner: vitals.x <= 14 && vitals.y <= 12,
            clear: vitals.right <= boss.left && boss.right <= toolbar.left,
            filled: vitals.width > 0 && vitals.height > 0,
        };
    }""")
    assert all(layout.values()), layout
    page.get_by_role('button', name='Pausa', exact=True).tap()
    page.get_by_text('Diagnóstico táctil', exact=True).tap()
    entries = json.loads(page.get_by_role('textbox', name='Informe táctil').input_value())['entries']
    for action in ['ultimate', 'interact', 'swapWeapon']:
        queued = [row for row in entries if row['stage'] == 'entrada' and row.get('action') == action]
        assert len(queued) == 2 and all(row['queued'] and row['moving'] for row in queued), queued
    engine = [row for row in entries if row['stage'] == 'motor']
    assert len([row for row in engine if row['action'] == 'ultimate' and row['accepted']]) == 2
    assert any(row.get('openedChest') for row in engine)
    assert any(row.get('pickedUpWeapon') for row in engine)
    assert len([row for row in engine if row['action'] == 'swapWeapon' and row['weapon'] != row['active']]) == 2

    page.get_by_role('button', name='Armas', exact=True).tap()
    assert page.locator('.run-pause-section .pause-build').is_visible()
    assert page.get_by_role('button', name='Mapa', exact=True).is_visible()


def check_desktop(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 720})
    page = context.new_page()
    page.goto(URL)
    open_roster(page)
    board_bus(page)
    check_bus(page, mobile=False)
    depart(page, debug=True)
    assert page.locator('.run-loadout').is_visible()
    assert not page.locator('.touch-controls').is_visible()
    assert not page.locator('.hud-shield-mobile').is_visible()
    assert page.locator('.health-bar-container').bounding_box()['y'] > 360

    active = page.evaluate("""() => {
        const e = window.__engine;
        e.player.reserveWeaponId = 'bat';
        return e.player.weaponId;
    }""")
    assert active != 'bat'
    assert page.evaluate('() => window.__engine.getBindings().swapWeapon') == 'KeyR'
    page.keyboard.press('r')
    page.wait_for_function("() => window.__engine.player.weaponId === 'bat'")

    page.keyboard.press('Escape')
    page.get_by_role('button', name='Opciones', exact=True).click()
    page.get_by_role('button', name='Controles', exact=True).click()
    page.locator('.binding-row').filter(has_text='Cambiar arma').get_by_role('button').click()
    page.keyboard.press('x')
    page.wait_for_function("() => window.__engine.getBindings().swapWeapon === 'KeyX'")
    page.keyboard.press('Escape')
    page.get_by_role('button', name='Continuar', exact=True).click()
    page.keyboard.press('r')
    page.wait_for_timeout(100)
    assert page.evaluate('() => window.__engine.player.weaponId') == 'bat'
    page.keyboard.press('x')
    page.wait_for_function('id => window.__engine.player.weaponId === id', arg=active)
    context.close()
    print('PASS - PC: HUD, autobús, cambio con R y cambio con la tecla personalizada X')


def main():
    process = ensure_dev_server(ROOT)
    try:
        with sync_playwright() as playwright:
            browser = launch_browser(playwright)
            sizes = [(568, 320), (740, 360), (844, 390)]
            for width, height in sizes:
                context = browser.new_context(viewport={'width': width, 'height': height},
                                              is_mobile=True, has_touch=True, device_scale_factor=2)
                page = context.new_page()
                page.goto(URL)
                open_roster(page)
                board_bus(page)
                check_bus(page, mobile=True)
                depart(page, debug=True)
                check_dash(page, Fingers(context, page))
                print(f'PASS - {width}×{height}: movimiento + disparo + dash y reutilización')
                check_action_chords(page, Fingers(context, page))
                print(f'PASS - {width}×{height}: definitiva, interacción, cambio y cancelación multitáctil')
                check_mobile_hud(page)
                print(f'PASS - {width}×{height}: HUD, Build en pausa y autobús')
                context.close()
            check_desktop(browser)
            browser.close()
    finally:
        stop_server(process)


if __name__ == '__main__':
    main()

