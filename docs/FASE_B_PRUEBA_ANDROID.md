# Prueba de juego y rendimiento en Android físico

Haz la prueba en horizontal, en Normal, con tu personaje habitual y los controles táctiles del juego. Empieza en una partida normal desde el autobús. Cuenta con unos 15 minutos. Anota el modelo, la versión de Android y de Chrome, la frecuencia de pantalla si la sabes y si está activado el ahorro de batería. Conserva los mismos ajustes durante la comparación. [Abrir el juego](https://kronos062.github.io/MorosVSGitanos2030/).

## Recorrido

1. **Entrada.** Baja del autobús y quédate 20 segundos en la primera zona tranquila. Toma la muestra de referencia si tienes una forma de medir FPS. Mueve el personaje en cuatro direcciones y en diagonal. Haz cambios rápidos de sentido con el pulgar izquierdo y comprueba que al soltarlo deja de moverse.
2. **Primera sala de combate.** Durante al menos tres oleadas, alterna mover y mantener pulsado el disparo con dos dedos. Suelta primero disparo y después movimiento. Repite al revés. Comprueba que cada acción se detiene por separado, que ninguna se queda pulsada y que los cambios de sentido siguen respondiendo bajo fuego.
3. **Dash y definitiva.** En la versión actualizada, repite tres veces el dash con el joystick activo y otros tres intentos con movimiento y disparo mantenidos mientras tocas dash con un tercer dedo. Espera a que termine el enfriamiento antes de cada intento. Al soltar el dash, comprueba que los otros dedos siguen controlando el movimiento y el disparo. Anota por separado cuántas activaciones obtienes en cada combinación. Cuando cargues la definitiva, úsala mientras te desplazas. En otra ocasión con la definitiva disponible, mantén también el disparo y tócala con un tercer dedo. Prueba fuera de un pasillo y cuando el dash haya terminado. Anota si se activa en cada combinación.
4. **Cambiar de arma e interactuar.** Con la sala despejada, acércate a un cofre o a un arma o una pieza de equipo en el suelo. Mantén el joystick activo y pulsa Interactuar mientras sigues dentro de su alcance. Cuando tengas dos opciones de arma al recoger equipo con normalidad, fíjate en el sprite de la reserva. Cambia en combate dos veces, verifica qué arma dispara después de cada cambio y si puedes seguir moviéndote. Si no consigues otra arma o no llegas a cargar la definitiva, marca ese control como pendiente.
5. **Momento de más carga.** En una oleada con muchos enemigos, proyectiles y efectos a la vez, mide otros 20 segundos mientras sigues jugando. Si la oleada termina antes, indica qué parte de la muestra incluyó combate. Repite en otra oleada concurrida tras varios minutos de juego. Intenta reproducir cualquier congelación o toque perdido anotando qué estabas pulsando. Comprueba que el arco de botones, el arma en reserva y los indicadores se leen y quedan accesibles, también cerca de los bordes redondeados o del recorte de cámara si tu teléfono los tiene.

## Cómo medir

- **Desde el teléfono.** Si tu navegador o dispositivo ofrece un contador de FPS del juego, anota los FPS típicos y el mínimo observado en cada muestra. Si no tienes contador, apunta los tirones o congelaciones, su duración aproximada y si recuperaste el control. Deja los FPS como «sin medición». Los Hz de pantalla no sirven para rellenar ese dato.
- **Con el PC y un cable USB de datos.** Activa la depuración USB en el móvil, conecta el teléfono, abre la partida en Chrome para Android y pulsa **Inspect** en la pestaña correspondiente de `chrome://inspect/#devices` en Chrome del PC. Apaga la vista remota de la pantalla en DevTools y juega en el móvil. En la consola de esa pestaña ejecuta el bloque de abajo una vez por muestra con el juego visible. Copia el resultado cuando aparezca. Evita grabar vídeo mientras mides. [Guía oficial de Chrome DevTools](https://developer.chrome.com/docs/devtools/remote-debugging?hl=es-419).

El bloque calcula el ritmo de los callbacks de animación del navegador mientras la pestaña está visible. Los FPS son una estimación y el p95 indica el intervalo que alcanzó o mejoró el 95 % de los frames observados. Un promedio puede disimular pausas cortas. Por eso también se registra el mayor intervalo y cuántos superaron 50 y 250 ms.

```js
(() => {
  const intervals = [];
  let previous;
  let elapsed = 0;
  let interrupted = document.hidden;
  function onVisibilityChange() {
    interrupted ||= document.hidden;
  }
  function frame(now) {
    if (interrupted) {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      console.warn('Muestra descartada: la pestaña dejó de estar visible.');
      return;
    }
    if (previous !== undefined) {
      const interval = now - previous;
      intervals.push(interval);
      elapsed += interval;
    }
    previous = now;
    if (elapsed < 20_000) {
      requestAnimationFrame(frame);
      return;
    }
    document.removeEventListener('visibilitychange', onVisibilityChange);
    const sorted = intervals.sort((a, b) => a - b);
    console.table({
      seconds: +(elapsed / 1_000).toFixed(2),
      fps: +(sorted.length * 1_000 / elapsed).toFixed(1),
      p95Ms: +sorted[Math.ceil(sorted.length * 0.95) - 1].toFixed(1),
      maxMs: +sorted.at(-1).toFixed(1),
      over50Ms: sorted.filter(ms => ms > 50).length,
      over250Ms: sorted.filter(ms => ms > 250).length,
    });
  }
  document.addEventListener('visibilitychange', onVisibilityChange);
  requestAnimationFrame(frame);
})();
```

## Si un toque sigue fallando

1. Abre el juego con el diagnóstico táctil activado y entra a una partida normal. [Abrir el diagnóstico en el juego](https://kronos062.github.io/MorosVSGitanos2030/?touchdiag=1).
2. Con el joystick activo, prueba la definitiva cuando indique que está lista, fuera de pasillos y tras acabar el dash. Prueba Interactuar mientras el aviso del cofre o del objeto siga visible y Cambiar cuando se muestre el arma en reserva. Repite la definitiva con un tercer dedo cuando vuelva a estar lista.
3. Inmediatamente después de un fallo, abre **Pausa → Resumen → Diagnóstico táctil**. Copia el texto del recuadro y anota qué botón tocaste. Si hay varios fallos, copia el informe después de cada uno, porque conserva únicamente los últimos 100 registros. El informe queda en el dispositivo hasta que decidas compartirlo.

## Qué enviarme

```text
Modelo / Android / Chrome / Hz / ahorro de batería:
Personaje / mapa / sala y oleadas:
Método (contador, DevTools o a ojo):
Entrada (FPS / p95 / máximo / intervalos >50 y >250 ms):
Combate más cargado (mismos datos):
Segunda muestra en combate:
Movimiento / disparo simultáneo / dash / definitiva / cambio de arma / interactuar:
Dash de dos dedos y de tres dedos (aciertos/intentos con el dash cargado):
Definitiva con movimiento / definitiva con movimiento y disparo:
Interactuar con el joystick activo:
Controles tapados, toques perdidos, tirones o congelaciones:
Cómo repetirlo (arma, acción, sala y momento):
```

