"""E2E de las correcciones de jugabilidad (Playwright). Ejecutar: python3 tests/e2e/gameplay_fixes_e2e.py
Arranca Vite en desarrollo si no hay servidor en :4173."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_flow import board_bus, depart, ensure_dev_server, launch_browser, log_console_errors, open_roster, stop_server

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
URL = 'http://127.0.0.1:4173/?spritedebug'
RES = []
def check(name, ok, detail=''):
    RES.append(bool(ok)); print(('PASS' if ok else 'FAIL'), '-', name, ('· ' + str(detail)) if detail != '' else '')

def check_ranged_geometry(pg):
    pg.goto(URL)
    open_roster(pg)
    board_bus(pg)
    depart(pg, debug=True)
    result = pg.evaluate(Path(__file__).with_name('ranged_geometry.js').read_text(encoding='utf-8'))
    for case in result['cases']:
        label = f"Tirador {case['label']} en {case['geometry']} (paridad {case['parity']})"
        check(f'{label}: permanece en la sala, apunta y dispara',
              case['inBounds'] and case['aimed'] and case['shots'] >= 2, case)
        if case['geometry'] == 'esquina':
            status = 'XPASS' if case['displacement'] >= 5 else 'XFAIL'
            print(f"{status} - {label}: desplazamiento en diagonal {case['displacement']} (objetivo ≥5)")
            recovery = case['recovery']
            check(f'{label}: retrocede cuando queda espacio hacia el interior',
                  recovery['inBounds'] and recovery['displacement'] >= 5, recovery)
        else:
            check(f'{label}: se recoloca por el lateral', case['displacement'] >= 5, case)
    door = result['door']
    outside, inside = door['outside'], door['inside']
    check('Tirador junto a la puerta: cancela la mira en el pasillo con el combate activo',
          door['closed'] and door['lockedToRoom'] and door['startedAim'] and door['inCorridor'] and
          outside['inBounds'] and not outside['aimed'] and outside['shots'] == 0, door)
    check('Tirador junto a la puerta: se recoloca y vuelve a disparar con objetivo en la sala',
          inside['inBounds'] and inside['displacement'] >= 5 and inside['aimed'] and inside['shots'] >= 2, inside)

def check_nested_anomalies(pg):
    """Prepare a discovered chain, then traverse each real portal with E."""
    pg.goto(URL)
    open_roster(pg)
    board_bus(pg)
    depart(pg, debug=True)
    setup = pg.evaluate("""() => {
        const e = window.__engine;
        const origin = e.rooms[0];
        const rewards = [];
        e.onRelicDiscover(id => rewards.push(id));
        window.__nestedFixture = { origin, roomCount: e.rooms.length, rewards, corridors: JSON.stringify(e.corridors) };
        e.chestsOpenedThisRun = 7;
        e.placeArchiveGate({ ...origin, kind: 'combat' });
        e.echoFamily = 'offense';
        e.placeEchoGate(origin);
        return { rooms: e.rooms.length, archive: !!e.secretGate, echo: !!e.echoGate };
    }""")
    check('Anomalías: siete cofres no abren el Archivo ni instancian la Cámara',
          setup['echo'] and not setup['archive'] and setup['rooms'] > 1, setup)

    def approach(kind, returning):
        return pg.evaluate("""([kind, returning]) => {
            const e = window.__engine;
            const door = e.visibleSecretGates().find(portal => portal.kind === kind && portal.returning === returning);
            if (!door) return null;
            e.player.x = door.x;
            e.player.y = door.y;
            return { label: door.label, origin: door.gate.origin.id, destination: door.gate.chamber?.id };
        }""", [kind, returning])

    def active_room():
        return pg.evaluate('() => window.__engine.currentRoomId')

    def cross_to(room_id):
        pg.keyboard.press('KeyE')
        pg.wait_for_function('id => window.__engine.currentRoomId === id', arg=room_id)

    echo_entrance = approach('echo', False)
    check('Anomalías: entrada de Ecos visible desde su origen', bool(echo_entrance), echo_entrance)
    pg.keyboard.press('KeyE')
    pg.wait_for_function('() => !!window.__engine.echoGate.chamber')
    echo_room = active_room()

    eligibility = pg.evaluate("""() => {
        const e = window.__engine, room = e.echoGate.chamber;
        e.chestsOpenedThisRun = 8;
        e.placeArchiveGate(room);
        return { status: room.status, exits: e.visibleSecretGates().length, archive: !!e.secretGate };
    }""")
    check('Anomalías: el combate de Ecos mantiene cerrados la salida y el acceso anidado',
          eligibility == {'status': 'active', 'exits': 0, 'archive': False}, eligibility)

    def clear_and_collect():
        return pg.evaluate("""() => {
            const e = window.__engine;
            const room = e.rooms.find(room => room.id === e.currentRoomId);
            e.enemies.length = 0;
            e.enemiesToSpawn.length = 0;
            const before = e.goldGross;
            e.clearRoom(room);
            e.clearRoom(room);
            e.handleInteractables({ interact: false });
            e.revealNearbySecretGates();
            return {
                gold: e.goldGross - before,
                rewards: [...window.__nestedFixture.rewards],
                gates: e.visibleSecretGates().map(({ kind, returning }) => [kind, returning]),
                minimap: e.buildMinimap().rooms.map(({ id, revealedSecretEntrance }) => [id, revealedSecretEntrance]),
            };
        }""")

    echo_clear = clear_and_collect()
    archive_entrance = approach('archive', False)
    check('Anomalías: Ecos despejada tiene dos accesos distintos y marca el Archivo en el mapa',
          echo_clear['gates'] == [['archive', False], ['echo', True]]
          and echo_clear['minimap'] == [[echo_room, True]]
          and archive_entrance is not None and archive_entrance['label'] == 'Examinar la pared'
          and archive_entrance['origin'] == echo_room and archive_entrance['destination'] is None, echo_clear)
    pg.keyboard.press('KeyE')
    pg.wait_for_function('() => !!window.__engine.secretGate.chamber')
    archive_room = active_room()
    check('Anomalías: el Archivo mantiene cerrada la salida durante el combate',
          approach('archive', True) is None)
    archive_clear = clear_and_collect()
    check('Anomalías: cada reliquia y las 45 monedas del Archivo se conceden una vez',
          echo_clear['rewards'] == ['relic_echo_sigil'] and archive_clear['rewards'] == ['relic_echo_sigil', 'relic_archive_key']
          and archive_clear['gold'] == 45 and archive_clear['gates'] == [['archive', True]], archive_clear)

    approach('archive', True)
    cross_to(echo_room)
    approach('archive', False)
    cross_to(archive_room)
    repeat = clear_and_collect()
    check('Anomalías: volver al Archivo reutiliza su sala y sus recompensas',
          repeat['gold'] == 0 and repeat['rewards'] == archive_clear['rewards'], repeat)
    approach('archive', True)
    cross_to(echo_room)
    approach('echo', True)
    cross_to(echo_entrance['origin'])
    approach('echo', False)
    cross_to(echo_room)
    echo_repeat = clear_and_collect()
    check('Anomalías: volver a Ecos tampoco concede una segunda reliquia',
          echo_repeat['gold'] == 0 and echo_repeat['rewards'] == archive_clear['rewards'], echo_repeat)
    approach('echo', True)
    cross_to(echo_entrance['origin'])
    result = pg.evaluate("""() => {
        const e = window.__engine, fixture = window.__nestedFixture;
        e.placeArchiveGate(fixture.origin);
        e.placeEchoGate(fixture.origin);
        return {
            rooms: e.rooms.length - fixture.roomCount,
            gates: e.secretGates().map(gate => gate.kind).sort(),
            mapRooms: e.buildMinimap().rooms.length,
            expectedMapRooms: fixture.roomCount,
            corridors: JSON.stringify(e.corridors) === fixture.corridors,
        };
    }""")
    check('Anomalías: los retornos restauran el recorrido principal y conservan solo dos salas secretas',
          result['rooms'] == 2 and result['gates'] == ['archive', 'echo']
          and result['mapRooms'] == result['expectedMapRooms'] and result['corridors'], result)
    next_map = pg.evaluate("""() => {
        const e = window.__engine;
        e.advanceToNextMap();
        const ordinary = e.rooms.find(room => room.kind === 'combat');
        ordinary.status = 'cleared';
        e.placeArchiveGate(ordinary);
        e.placeEchoGate(e.rooms[0]);
        return { map: e.mapNumber, repeats: e.secretGates().filter(gate => ['archive', 'echo'].includes(gate.kind)).length };
    }""")
    check('Anomalías: el avance al mapa siguiente conserva los límites de la partida',
          next_map == {'map': 2, 'repeats': 0}, next_map)


def main():
    proc = ensure_dev_server(ROOT)
    try:
        with sync_playwright() as p:
            b = launch_browser(p); pg = b.new_page(viewport={'width': 1280, 'height': 720})
            logs = {'console': [], 'page': []}
            log_console_errors(pg, logs['console'])
            pg.on('pageerror', lambda e: logs['page'].append(str(e)))
            pg.goto(URL)
            open_roster(pg)
            board_bus(pg)
            depart(pg, debug=True)
            # Escena limpia (sin enemigos que molesten) y jugador inmortal
            pg.evaluate("""() => { const e = window.__engine;
                const sweep = () => { e.enemies.length = 0; for (let i = e.projectiles.length - 1; i >= 0; i--) if (e.projectiles[i].owner === 'enemy') e.projectiles.splice(i, 1); e.player.hp = e.player.maxHp; };
                sweep(); window.__sw = setInterval(sweep, 20); }""")

            # --- Ráfagas con retardo real (chrono_disruptor: count 2, burst 3)
            r = pg.evaluate("""async () => { const e = window.__engine; const p = e.player;
                e.projectiles.length = 0; p.weaponId = 'chrono_disruptor'; p.fireCooldown = 0; p.countBonus = 0;
                e.fireWeapon(p, 1, 0);
                const n0 = e.projectiles.filter(x => x.owner === 'player').length, pend0 = e.pendingVolleys.length;
                await new Promise(r => setTimeout(r, 400));
                return { n0, pend0, pendAfter: e.pendingVolleys.length, n1: e.projectiles.filter(x => x.owner === 'player').length }; }""")
            check('Ráfaga: solo sale la 1ª tanda al disparar', r['n0'] == 2 and r['pend0'] == 2, r)
            check('Ráfaga: el resto sale con retardo', r['pendAfter'] == 0 and r['n1'] >= 6, r)

            # --- Rebotes
            r = pg.evaluate("""async () => { const e = window.__engine; const w = e.getAccessibleWalkables()[0];
                const mk = (x, vx) => ({ id: 99000 + x, x, y: w.y + w.h / 2, vx, vy: 0, damage: 1, color: '#fff', size: 4, pierce: 0, pierced: new Set(), life: 3, owner: 'player', sprite: 'x', _bounceCount: 1 });
                e.projectiles.length = 0;
                const away = mk(w.x + 20, 120), toward = mk(w.x + 70, -300);
                e.projectiles.push(away, toward);
                await new Promise(r => setTimeout(r, 450));
                return { awayVx: away.vx, awayCount: away._bounceCount, towardVx: toward.vx, towardCount: toward._bounceCount, towardAlive: e.projectiles.includes(toward) }; }""")
            check('Rebote: un disparo que se aleja del muro no gasta rebotes', r['awayVx'] > 0 and r['awayCount'] == 1, r)
            check('Rebote: bounceCount 1 rebota una vez y sigue vivo', r['towardVx'] > 0 and r['towardCount'] == 0 and r['towardAlive'], r)

            # --- Dash estando parado: se desplaza hacia donde mira
            r = pg.evaluate("""async () => { const e = window.__engine; const p = e.player; e.projectiles.length = 0;
                p.facingX = 1; p.facingY = 0; p.dashCooldown = 0; p.isDashing = false;
                const x0 = p.x; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft' }));
                await new Promise(r => setTimeout(r, 60)); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft' }));
                await new Promise(r => setTimeout(r, 300)); return { dx: p.x - x0 }; }""")
            check('Dash parado avanza hacia donde mira', abs(r['dx']) > 40, r)

            # --- Entrada: repetición, blur, pausa
            r = pg.evaluate("""() => { const e = window.__engine; e.running = false; // congela update para poder leer los sets
                e.pressedKeys.clear();
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', repeat: true }));
                const afterRepeat = e.pressedKeys.has('KeyE');
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', repeat: false }));
                const afterPress = e.pressedKeys.has('KeyE');
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
                const held = e.keys.has('KeyD');
                window.dispatchEvent(new Event('blur'));
                const out = { afterRepeat, afterPress, held, keysAfterBlur: e.keys.size, pressedAfterBlur: e.pressedKeys.size };
                e.running = true; return out; }""")
            check('Entrada: e.repeat no cuenta como pulsación nueva', r['afterRepeat'] is False and r['afterPress'] is True, r)
            check('Entrada: blur suelta todas las teclas', r['held'] is True and r['keysAfterBlur'] == 0 and r['pressedAfterBlur'] == 0, r)
            r = pg.evaluate("""async () => { const e = window.__engine; e.pause(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
                await new Promise(r => setTimeout(r, 120)); const left = e.pressedKeys.size; e.resume(); return { left }; }""")
            check('Entrada: pulsaciones hechas en pausa no se acumulan', r['left'] == 0, r)

            # --- Reliquias no caducan; cofres de evento reales
            r = pg.evaluate("""() => { const e = window.__engine; e.pickups.length = 0; e.chests.length = 0;
                e.spawnPickup(e.player.x + 400, e.player.y + 400, 'relic', '#fff', 1);
                const life = e.pickups[0] ? e.pickups[0].life : null;
                e.spawnChest('chest_legendary', e.player.x + 300, e.player.y + 300, e.currentRoomId);
                e.spawnChest('chest_rare', e.player.x - 300, e.player.y - 300, e.currentRoomId);
                return { life: String(life), ids: e.chests.map(c => c.defId) }; }""")
            check('Reliquia: vida infinita', r['life'] == 'Infinity', r)
            check('Cofres alias resuelven a cofre real', r['ids'] == ['chest_boss', 'chest_armory'], r)

            # --- Bombardero: cuenta como baja
            r = pg.evaluate("""async () => { const e = window.__engine; clearInterval(window.__sw);
                e.enemies.length = 0; const k0 = e.kills;
                e.spawnEnemyInRoom({ id: 'bomber', name: 'Bombardero', hp: 160, speed: 70, damage: 29, size: 18, color: '#ffe14a', glow: '#ff8800', shape: 'circle_pulse', score: 35, xp: 30, aiProfile: 'bomber_rush', attackRange: 50, attackCooldown: 1.6, explosionRadius: 60, tags: ['melee'], lore: '', threat: 2, cost: 3, role: 'burst' }, false);
                const en = e.enemies[0]; en.x = e.player.x + 25; en.y = e.player.y; e.player.invuln = 5;
                await new Promise(r => setTimeout(r, 300));
                return { dk: e.kills - k0, alive: e.enemies.length }; }""")
            check('Bombardero: su explosión cuenta como baja', r['dk'] == 1 and r['alive'] == 0, r)


            # --- Selector de objetos: HUD y pausa siguen funcionando tras elegir / cancelar / Escape
            pg.evaluate("""() => { const e = window.__engine; e.pickups.length = 0; e.chests.length = 0; const p = e.player; p.invuln = 0;
                e.spawnPickup(p.x + 10, p.y, 'weapon', '#fff', 0, 'bat'); e.spawnPickup(p.x - 10, p.y, 'weapon', '#fff', 0, 'axe_heavy'); }""")
            pg.wait_for_timeout(150); pg.keyboard.press('KeyE'); pg.wait_for_timeout(350)
            check('Selector: aparece con 2 objetos juntos', pg.get_by_text('OBJETOS EN EL SUELO').count() == 1)
            pg.locator('button.menu-btn').filter(has_text='Bate').first.click(); pg.wait_for_timeout(400)
            check('Selector: tras elegir vuelve el HUD y se equipa el arma', pg.locator('.hud').count() == 1 and pg.evaluate("() => window.__engine.player.weaponId") == 'bat')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            check('Selector: Escape pausa el juego después de elegir', pg.evaluate("() => window.__engine.running") is False)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.evaluate("() => { const e = window.__engine; const p = e.player; e.pickups.length = 0; e.spawnPickup(p.x + 10, p.y, 'weapon', '#fff', 0, 'bat'); e.spawnPickup(p.x - 10, p.y, 'weapon', '#fff', 0, 'axe_heavy'); }")
            pg.wait_for_timeout(150); pg.keyboard.press('KeyE'); pg.wait_for_timeout(350)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(350)
            check('Selector: Escape lo cancela y vuelve el HUD', pg.get_by_text('OBJETOS EN EL SUELO').count() == 0 and pg.locator('.hud').count() == 1 and pg.evaluate("() => window.__engine.running") is True)
            pg.evaluate("() => { window.__engine.pickups.length = 0; }")

            # --- Casi-muerte: cuenta una vez al cruzar el umbral, no en cada golpe
            r = pg.evaluate("""() => { const e = window.__engine; const p = e.player; clearInterval(window.__sw);
                const nd = () => e.enemyDirector.getTelemetrySnapshot().nearDeathCount; const n0 = nd();
                p.armor = 0; p.shield = 0; p.invuln = 0; p.hp = p.maxHp * 0.3; e.damagePlayer(p.maxHp * 0.1); const afterCross = nd();
                p.invuln = 0; e.damagePlayer(2); p.invuln = 0; e.damagePlayer(2); const afterMore = nd();
                p.hp = p.maxHp; p.invuln = 0; return { n0, afterCross, afterMore }; }""")
            check('Casi-muerte: +1 al cruzar y sin más por golpes siguientes', r['afterCross'] == r['n0'] + 1 and r['afterMore'] == r['afterCross'], r)

            # --- Intocable: el escudo absorbe sin fallar el desafío; perder vida sí lo falla
            r = pg.evaluate("""() => { const e = window.__engine; const p = e.player; e.currentEvent = { combatRules: { noDamage: true } }; e.challengeFailed = false;
                p.armor = 0; p.shield = 1; p.invuln = 0; e.damagePlayer(10); const afterShield = e.challengeFailed; p.invuln = 0; e.damagePlayer(5); const afterHp = e.challengeFailed;
                e.currentEvent = null; e.challengeFailed = false; p.hp = p.maxHp; p.invuln = 0; return { afterShield, afterHp }; }""")
            check('Intocable: escudo no falla, perder vida sí', r['afterShield'] is False and r['afterHp'] is True, r)

            # --- Mascotas no pisan efectos más fuertes del arma
            r = pg.evaluate("""() => { const e = window.__engine; const p = e.player; e.enemies.length = 0;
                e.getEquippedPetDef = () => ({ id: 'test', color: '#fff', stats: { orbitRadius: 0, orbitSpeed: 0, size: 1 }, effects: [
                  { kind: 'apply_status', key: 'fire', value: 3, radius: 900, interval: 0.1 }, { kind: 'slow_aura', radius: 900, interval: 0.1 } ] });
                e.pet = { x: p.x, y: p.y, trail: [], timers: { apply_statusfire: 0, slow_aura: 0 } };
                e.spawnEnemyInRoom({ id: 'x', name: 'x', hp: 99999, speed: 0, damage: 0, size: 10, color: '#fff', glow: '#fff', shape: 'circle_pulse', score: 1, xp: 1, aiProfile: 'chaser', attackRange: 10, attackCooldown: 9, tags: [], lore: '', threat: 1, cost: 1, role: 'swarm' }, false);
                const en = e.enemies[0]; en.burnDps = 500; en.burnTimer = 10; en.slowTimer = 9;
                e.updatePet(0.2); e.updatePet(0.2);
                const out = { burnDps: en.burnDps, burnTimer: en.burnTimer, slow: en.slowTimer }; e.enemies.length = 0; e.pet = null; delete e.getEquippedPetDef; return out; }""")
            check('Mascota: no reduce quemado ni ralentización más fuertes', r['burnDps'] >= 500 and r['burnTimer'] >= 9 and r['slow'] >= 8, r)

            # --- Crítico: la marca es el flag, no el color (arma amarilla crítica ≠ disparo normal)
            r = pg.evaluate("""() => { const e = window.__engine; const p = e.player; e.projectiles.length = 0; p.weaponId = 'rattler45'; p.critChance = 1; p.fireCooldown = 0; p.countBonus = 0;
                e.fireWeapon(p, 1, 0); const crit = e.projectiles.filter(q => q.owner === 'player'); p.critChance = 0; e.projectiles.length = 0; e.fireWeapon(p, 1, 0);
                const normal = e.projectiles.filter(q => q.owner === 'player'); p.critChance = 0.05; e.projectiles.length = 0;
                return { critFlag: crit.every(q => q._isCrit), critColor: crit[0].color, normalFlag: normal.some(q => q._isCrit), normalColor: normal[0].color }; }""")
            check('Crítico: color distinto al normal en armas amarillas', r['critFlag'] and not r['normalFlag'] and r['critColor'] != r['normalColor'], r)

            # Los límites de repetición de eventos son parte del contexto del mapa.
            r = pg.evaluate("""() => {
                const e = window.__engine;
                const layout = () => {
                    e.eventDirector.resetRun();
                    e.newMapLayout();
                    return JSON.stringify({
                        rooms: e.rooms.map(room => [room.id, room.kind, room.bounds, room.eventId, room.monumentId]),
                        corridors: e.corridors.map(corridor => [corridor.from, corridor.to, corridor.bounds]),
                    });
                };
                const baseline = layout();
                const rng = e.seededRandom('map');
                for (let i = 0; i < 25; i++) rng();
                return { same: baseline === layout(), rooms: e.rooms.length };
            }""")
            check('Mapa: misma semilla y contexto reproducen salas y pasillos', r['same'], r)

            # --- Puntuación Endless: el multiplicador no se compone ni se pierde
            r = pg.evaluate("""() => { const e = window.__engine; const st = e.runDirector.getAscensionState(); st.scoreMult = 2;
                e.score = 100; e.endRun('victory', true); const first = e.score;
                e.continueEndless(); e.score += 50; e.endRun('victory', true); return { first, second: e.score }; }""")
            check('Endless: ×2 sobre lo ganado en cada final (100→200, +50→+100)', r['first'] == 200 and r['second'] == 300, r)

            anomaly_page = b.new_page(viewport={'width': 1280, 'height': 720})
            log_console_errors(anomaly_page, logs['console'])
            anomaly_page.on('pageerror', lambda e: logs['page'].append(str(e)))
            check_nested_anomalies(anomaly_page)
            anomaly_page.close()
            ranged_page = b.new_page(viewport={'width': 1280, 'height': 720})
            log_console_errors(ranged_page, logs['console'])
            ranged_page.on('pageerror', lambda e: logs['page'].append(str(e)))
            check_ranged_geometry(ranged_page)
            check('Sin errores de consola ni de página', not logs['console'] and not logs['page'], logs)
            b.close()
    finally:
        stop_server(proc)
    ok = sum(RES); print(f'\n{ok}/{len(RES)} comprobaciones OK'); sys.exit(0 if ok == len(RES) else 1)

if __name__ == '__main__': main()
