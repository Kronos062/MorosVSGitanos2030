# Fase B · informe de validación y cierre provisional

## Validado

| Área | Evidencia |
| --- | --- |
| Recorrido principal hasta el mapa 10 | Kronos informó que lo completó en la versión pública con los controles normales. Derrotó a los jefes, encontró los cofres de jefe y de armería, recogió recompensas y continuó sin bloqueos. |
| Puertas, tiradores y jefes en Ceuta | La automatización de la versión pública observó el cierre durante las oleadas y el paso posterior, disparos a distancia y las tres fases de Pallico. Esos intentos terminaron en el mapa 1. |
| Anomalías anidadas | Kronos aprobó su conservación como parte del diseño. La PR #113 comprobó los retornos a cada origen, la persistencia de las salas y la concesión única de recompensas en el caso Cámara de los Tres Ecos → Archivo del Último Inventario. |
| Controles y rendimiento preliminar en móvil emulado | Edge registró movimiento, dash y definitiva a 844 × 390 y 568 × 320. En la entrada obtuvo 60 FPS y p95 de 16,8 ms durante tres segundos por tamaño. La medición es de escritorio con emulación y corresponde a una escena tranquila. |
| Tiradores cerca de geometría | En la semilla 94, el Centinela y el Francotirador Cyber se recolocaron por el lateral de la pared con ambas paridades de movimiento. En la puerta cerrada, el Centinela canceló la mira al colocar al objetivo en el pasillo sin generar nuevos disparos. Al volver a poner el objetivo dentro de la sala, el Centinela se recolocó y volvió a disparar. |

[Evidencias de la partida pública y validación del jugador](FASE_B_PRUEBA_PARTIDA_PUBLICA.md) · [PR #113](https://github.com/Kronos062/MorosVSGitanos2030/pull/113)

## Hallazgo reproducible en esquinas

Con el tirador pegado a la esquina superior izquierda y el objetivo fijo 84 unidades hacia dentro en cada eje, ambos perfiles apuntaron y dispararon. En cuatro segundos, el Centinela se alejó como máximo 0,8 unidades de su punto inicial y el Francotirador Cyber 0,6. Ocurrió en ambas paridades de movimiento. Al colocar al objetivo junto a la esquina, a 12 unidades de cada pared, los dos retrocedieron hacia el interior de la sala. La prueba registra la limitación conocida como `XFAIL` y verifica la recuperación por separado.

Para repetirlo, ejecuta `npm run test:e2e` con las dependencias de navegador de la suite. El escenario usa una sala de combate y un pasillo generados por la semilla 94, las definiciones reales de ambos enemigos y pasos fijos de 1/60 s. Coloca a los participantes de forma controlada y comprueba el movimiento, los límites de la sala, la mira y la creación de proyectiles. El salto al pasillo comprueba la cancelación del apuntado con el jugador fuera de la sala. El paso con los controles normales se comprobó previamente en Ceuta. [Escenario reproducible](../tests/e2e/ranged_geometry.js).

## Comprobaciones técnicas

TypeScript, las dos suites unitarias y el build de producción pasaron. Edge pasó las 96 comprobaciones de sprites. La suite de jugabilidad pasó 50 de 50 comprobaciones obligatorias y registró cuatro casos conocidos de recolocación casi nula en esquinas. También pasó la regresión de anomalías anidadas. El bloque de medición se comprobó con intervalos simulados de 60 FPS, dos pausas artificiales y un cambio de visibilidad de la pestaña.

## Primera prueba en Android físico

Kronos informó que durante la primera prueba física solo consiguió activar el dash una vez. También pidió colocar las barras de vida y escudo arriba a la izquierda, quitar el acceso rápido a Build en móvil y simplificar los marcos del autobús. Todavía no ha comunicado FPS, tiempos de frame ni un resultado de la comprobación bajo carga.

La prueba dirigida en Edge reprodujo el fallo al intentar hacer dash con movimiento y disparo activos. El botón dependía de `click`, que puede faltar cuando el contacto es secundario. El botón pasa la pulsación al motor en `pointerdown` y conserva la activación por teclado o asistencia. Cada pulsación se sigue evaluando con el tiempo de reutilización vigente. El disparo mantenido solo se suelta al terminar o cancelarse el contacto que lo inició.

En móvil, las barras de vida y escudo pasan a la esquina superior izquierda, con espacio reservado para los avisos de jefe y los controles de la derecha. Se oculta el acceso rápido de la partida. Las secciones de Build y Mapa siguen en Pausa. El autobús aprovecha más espacio al retirar el marco exterior y reducir los márgenes de la escena. El cambio de arma de escritorio conserva R de serie y respeta las teclas personalizadas.

En Edge con entrada táctil emulada, la regresión pasa a 568 × 320, 740 × 360 y 844 × 390. Prueba el dash repetido con movimiento y disparo simultáneos, el respeto del enfriamiento, la ausencia de repeticiones al mantener pulsado y la liberación de cada dedo por separado. También comprueba la posición de las barras con el aviso de jefe presente, el acceso a Build desde Pausa y el autobús. En escritorio se verificó el cambio con R y después con X al reasignarlo desde Ajustes. La prueba usa datos preparados para comprobar el escudo, el aviso de jefe y el arma en reserva. [Regresión móvil y de escritorio](../tests/e2e/mobile_controls_e2e.py).

La repetición de la prueba debe hacerse en la nueva versión pública. Apunta cuántos intentos con el dash cargado funcionan con dos dedos y cuántos con tres, y registra si al soltar dash se mantiene el disparo o el movimiento. [Protocolo de Android físico](FASE_B_PRUEBA_ANDROID.md).


## Segunda prueba en Android físico · incidencia P1

Kronos acotó el fallo al mantener pulsado el joystick. El disparo seguía funcionando, mientras que dash, definitiva e interacción no respondían. El fallo seguía presente para él después del primer cambio de dash. No comunicó un resultado nuevo de FPS.

En Edge se reprodujo el fallo de la definitiva al tocarla y soltarla con el joystick todavía activo. El disparo ya se iniciaba al bajar su propio puntero. Definitiva e interacción esperaban un `click`, y el dash dependía de `pointerdown` tras la primera corrección. La nueva ruta comparte una única activación por `touchstart` para dash, definitiva, interacción y cambio de arma en navegadores con Touch Events. En los demás casos usa `pointerdown` o la activación accesible del botón. La captura del joystick y del disparo sigue asociada al identificador de su dedo. Los eventos táctiles del canvas y la liberación táctil global quedan fuera del estado del ratón.

La interacción se solicita directamente al motor y este comprueba el alcance en el mismo paso de simulación. El aviso del HUD sigue siendo informativo. Se conservan el enfriamiento, los costes y las condiciones de uso de las habilidades, además de los ajustes visuales de la primera corrección móvil.

La regresión con eventos táctiles de confianza de Edge cubre 568 × 320, 740 × 360 y 844 × 390. Verifica movimiento con disparo, dash, definitiva, apertura de cofre y cambio de arma. Comprueba también movimiento más disparo más dash o definitiva, la liberación de los contactos y el dash cuando la prueba suprime la entrega de `pointerdown` pero conserva `touchstart`. La carga de definitiva, la posición del cofre y el arma de reserva se preparan en la escena de prueba. [Regresión multitáctil](../tests/e2e/mobile_controls_e2e.py).


Tras esa prueba, se dejó la P1 pendiente de volver a comprobar la versión pública en el Android de Kronos. [Protocolo de Android físico](FASE_B_PRUEBA_ANDROID.md).


## Tercera prueba en Android físico · resultado parcial de la PR #116

Kronos comunicó seis comprobaciones correctas. Funcionaron movimiento con disparo, movimiento con dash, movimiento con disparo y dash con tres dedos, vida y escudo arriba a la izquierda, Build en Pausa y el autobús simplificado. Fallaron cuatro combinaciones. No respondieron la definitiva, la interacción ni el cambio de arma con el joystick mantenido, ni la definitiva con movimiento y disparo simultáneos. El dash queda validado para esas combinaciones en el teléfono del jugador. La incidencia P1 quedó abierta tras esa prueba.

El dash de la PR #116 ya compartía componente y cola con las otras tres acciones. El disparo tiene su propio contacto sostenido por `pointerId`. Las diferencias de motor son específicas de cada acción. La definitiva comprueba energía, enfriamiento, pasillo y si hay un dash en curso. La interacción comprueba distancia y prioridad de los objetivos en el paso de simulación. El cambio comprueba que existe un arma de reserva e intercambia ambas posiciones. La corrección conserva esas reglas.

La regresión emulada reproduce un caso de pérdida de la definitiva cuando se suprime únicamente la entrega de `touchstart` al botón y se mantiene el `pointerdown` real. Eso demuestra una dependencia de una sola vía en la PR #116. Todavía no identifica qué sucedió con cada toque en el Android del jugador. La corrección permite a definitiva, interacción y cambio de arma entrar por cualquiera de las dos vías y los dos eventos del mismo contacto cuentan como una sola acción. El dash y el disparo conservan sus rutas táctiles validadas.

En Edge pasaron las combinaciones a 568 × 320, 740 × 360 y 844 × 390. Las pruebas verifican la carga de definitiva, la distancia al cofre, la recogida de un arma y el arma de reserva antes de cambiar. Simulan la entrega parcial de eventos para las tres acciones y comprueban en el diagnóstico que se encolan una sola vez por gesto y que el motor las ejecuta. También se conserva la regresión del dash, el disparo y la reasignación de teclas en PC. [Pruebas E2E](../tests/e2e/mobile_controls_e2e.py).


El diagnóstico optativo registra el destinatario del contacto, la entrada a la cola y la decisión o el efecto observado en el motor. Se consulta en **Pausa → Resumen → Diagnóstico táctil**. Los datos se mantienen en la pestaña y solo salen si el jugador copia y comparte el informe. [Abrir la versión pública con diagnóstico](https://kronos062.github.io/MorosVSGitanos2030/?touchdiag=1).


## Validación manual de la PR #117 y cierre de la P1

Kronos realizó esta comprobación en su dispositivo Android físico con la versión pública de la [PR #117](https://github.com/Kronos062/MorosVSGitanos2030/pull/117). Comunicó **4 de 4 pruebas correctas**, sin nuevos fallos durante la comprobación y sin utilizar el diagnóstico táctil.

| Combinación probada | Resultado |
| --- | --- |
| Joystick y definitiva cargada | Correcto |
| Joystick e interacción con un cofre u objeto cercano | Correcto |
| Joystick y cambio de arma con dos armas equipadas | Correcto |
| Joystick, disparo y definitiva con tres dedos | Correcto |

Kronos autorizó el **cierre oficial de la incidencia P1 de los controles multitáctiles**. Los resultados complementan las seis comprobaciones físicas que ya habían pasado con la PR #116, incluido el dash con dos y tres dedos. La sesión de la PR #117 aporta evidencia funcional manual. Las pruebas automatizadas de Edge quedan registradas por separado.

## Rendimiento pendiente en Android físico

La referencia disponible es de 60 FPS y p95 de 16,8 ms en Edge de escritorio con emulación móvil, durante tres segundos por resolución y en la sala de entrada. El 4/4 de Android físico no incluyó mediciones de rendimiento ni describe una sesión prolongada bajo carga.

Para cerrar esta comprobación quedan pendientes tres muestras según el protocolo de Android físico. Una de 20 segundos en la entrada y dos de unos 20 segundos en combates concurridos, una después de varios minutos de juego. Conviene registrar el método de medición, FPS, p95 y máximo del intervalo entre fotogramas, número de intervalos superiores a 50 y 250 ms, y si hubo tirones, congelaciones o pérdida de respuesta táctil. Sin contador se puede registrar la observación cualitativa y dejar los FPS como «sin medición». [Protocolo de Android físico](FASE_B_PRUEBA_ANDROID.md).

## Backlog

- Automatizar una partida de los mapas 1 a 10 con controles normales. La partida completa ya está validada manualmente. Esta tarea no bloquea el avance del proyecto.

## Riesgos pendientes para la 1.0

- **Android con carga y multitáctil.** Falta caracterizar los tirones, las congelaciones y la respuesta a los controles cuando coinciden muchos enemigos, proyectiles y efectos durante varias oleadas.
- **Tiradores en las esquinas.** La recolocación casi nula es reproducible en una posición concreta. Los enemigos mantienen su capacidad de disparar y retroceden cuando el objetivo se sitúa entre ellos y la esquina. En ese escenario no se observó un bloqueo de partida. Queda por saber con qué frecuencia ocurre jugando con normalidad.

## Balance de la Fase B y estado de la Fase C

La Fase B ha validado el recorrido principal con una partida manual completa, la regresión de anomalías anidadas y los controles multitáctiles en Android físico. La **P1 está cerrada**. El cierre definitivo de la Fase B queda pendiente de la evidencia de rendimiento en Android físico durante combates concurridos.

**La Fase C ha cumplido sus criterios documentales.** El cooperativo queda descartado del desarrollo actual y fuera de la 1.0 y del backlog activo. El apartado 10.12 del GDD se conserva como referencia histórica. La Fase D fija Crónicas del Abismo como nombre comercial y la medición de rendimiento de la Fase B sigue su propio curso. [Roadmap vigente y criterios de cierre](ROADMAP.md) · [Registro histórico del GDD](REVISION_GDD.md#registro-histórico-del-apartado-1012)
