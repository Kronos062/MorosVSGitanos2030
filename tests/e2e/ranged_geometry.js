// Escenario controlado de la semilla 94. Ejecuta los pasos reales del motor.
async () => {
    const { getEnemy } = await import('/src/content/enemies.ts');
    const { getRoomDoors } = await import('/src/game/sprites/roomDoors.ts');
    const e = window.__engine;
    e.running = false;
    const room = e.rooms.find(room => room.kind === 'combat' &&
        e.corridors.some(lane => (lane.from === room.id || lane.to === room.id) &&
            getRoomDoors(lane.bounds, room.bounds, false).length));
    const lane = e.corridors.find(lane => (lane.from === room.id || lane.to === room.id) &&
        getRoomDoors(lane.bounds, room.bounds, false).length);
    const peer = e.rooms.find(other => other.id === (lane.from === room.id ? lane.to : lane.from));
    const closed = !e.isConnectionOpen({ ...room, status: 'active' }, { ...peer, status: 'cleared' });
    const [door] = getRoomDoors(lane.bounds, room.bounds, !closed);
    const b = room.bounds;
    room.status = 'active';
    e.currentRoomId = e.activeCombatRoomId = room.id;

    const step = () => e.updateEnemies(1 / 60);
    const enemyShots = () => e.projectiles.filter(shot => shot.owner === 'enemy').length;
    const placePlayer = (x, y) => {
        Object.assign(e.player, { x, y });
        e.updateCorridorState();
    };
    const spawn = (id, parity, position, cooldown = 0.6) => {
        e.enemies.length = 0;
        e.projectiles.length = 0;
        const def = getEnemy(id);
        e.spawnEnemyInRoom(def);
        if (e.enemies[0].id % 2 !== parity) {
            e.enemies.length = 0;
            e.spawnEnemyInRoom(def);
        }
        const enemy = e.enemies[0];
        Object.assign(enemy, position(enemy.size), { spawnAnim: 0, detectionDelay: 0, attackTimer: cooldown });
        return enemy;
    };
    const withinRoom = ({ x, y, size }) =>
        x >= b.x + size && x <= b.x + b.w - size && y >= b.y + size && y <= b.y + b.h - size;
    const observe = (enemy, frames) => {
        const start = { x: enemy.x, y: enemy.y };
        let inBounds = true;
        let aimed = false;
        let displacement = 0;
        for (let frame = 0; frame < frames; frame++) {
            step();
            inBounds &&= withinRoom(enemy);
            aimed ||= !!enemy.rangedAim;
            displacement = Math.max(displacement, Math.hypot(enemy.x - start.x, enemy.y - start.y));
        }
        return { inBounds, aimed, displacement: Math.round(displacement * 10) / 10, shots: enemyShots() };
    };

    const cases = [];
    for (const [id, label] of [['shooter', 'Centinela'], ['sniper', 'Francotirador Cyber']]) {
        for (const parity of [0, 1]) {
            const middle = b.y + b.h / 2;
            const wallEnemy = spawn(id, parity, size => ({ x: b.x + size, y: middle }));
            placePlayer(wallEnemy.x + 100, middle);
            cases.push({ label, parity, geometry: 'pared', ...observe(wallEnemy, 240) });

            const cornerEnemy = spawn(id, parity, size => ({ x: b.x + size, y: b.y + size }));
            placePlayer(cornerEnemy.x + 84, cornerEnemy.y + 84);
            const corner = observe(cornerEnemy, 240);
            // El objetivo entre el tirador y la esquina deja espacio para retroceder hacia la sala.
            placePlayer(b.x + 12, b.y + 12);
            const recovery = observe(cornerEnemy, 120);
            cases.push({ label, parity, geometry: 'esquina', ...corner, recovery });
        }
    }

    const inward = door.edge === (door.vertical ? b.y : b.x) ? 1 : -1;
    const atDoor = offset => door.vertical
        ? { x: door.center, y: door.edge + inward * offset }
        : { x: door.edge + inward * offset, y: door.center };
    const doorEnemy = spawn('shooter', 0, size => atDoor(size), 0);
    let position = atDoor(100);
    placePlayer(position.x, position.y);
    step();
    const startedAim = !!doorEnemy.rangedAim;
    const lockedToRoom = e.getAccessibleWalkables().length === 1 && e.getAccessibleWalkables()[0] === b;
    position = atDoor(-6);
    placePlayer(position.x, position.y);
    const inCorridor = e.inCorridor;
    const outside = observe(doorEnemy, 60);
    // Esta colocación se hace con la fixture para verificar la guarda de apuntado.
    // En combate la puerta cerrada impide que el jugador cruce normalmente.
    position = atDoor(100);
    placePlayer(position.x, position.y);
    const inside = observe(doorEnemy, 180);
    return { cases, door: { closed, lockedToRoom, startedAim, inCorridor, outside, inside } };
}
