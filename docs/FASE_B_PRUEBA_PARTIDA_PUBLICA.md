# Fase B · Puertas, tiradores y jefes en la versión pública

## Método

- Versión probada: [`664aac2`](https://github.com/Kronos062/MorosVSGitanos2030/commit/664aac2) en [GitHub Pages](https://kronos062.github.io/MorosVSGitanos2030/).
- Edge con Playwright, área de juego de 1.366 × 850 píxeles y un perfil temporal limpio por intento. Las partidas empezaron en Normal, con dificultad y asistencia de serie. Se seleccionaron facción y personaje desde el menú y se bajó por la puerta del autobús.
- La automatización leyó el HUD, el minimapa visible y los píxeles del Canvas. Envió pulsaciones y clics ordinarios. Se asignó Espacio a Atacar desde Ajustes para usar la puntería automática del teclado. El juego generó sus semillas. Las pruebas no escribieron en el guardado ni alteraron estados, estadísticas, enemigos, portales o resultados.
- Los segundos de las evidencias se cuentan desde el inicio de cada prueba, incluido el acceso al juego. Las capturas y los registros detallados se adjuntan al informe de la sesión.

## Validación manual del jugador

Kronos informó que completó el recorrido en la versión pública con los controles normales. Derrotó a los jefes, comprobó que aparecían los cofres de jefe y de armería, recogió recompensas y pudo continuar hasta el final. No encontró ningún bloqueo que le impidiera terminar y manifestó estar satisfecho con la experiencia de juego. Esta validación manual se registra a partir de su relato.

En esa partida encontró el acceso «[E] EXAMINAR LA PARED» dentro de la Cámara de los Tres Ecos. La entrada conducía al Archivo del Último Inventario y era distinta del portal de retorno de la Cámara. El anidamiento se conserva como comportamiento intencionado. La prueba de regresión reproduce este caso por separado en un escenario preparado.

## Evidencias de Ceuta

- **Bombeta y Calle 1.** Se pasó de Entrada a Pasillo y de allí a Calle 1. La puerta tenía su tramo central cerrado y el intento de cruzar mantuvo al jugador en la sala activa durante la primera oleada. Entre los segundos 13,9 y 42,0 se jugaron las tres oleadas. Tras despejar la sala se vieron las puertas abiertas y el aviso Pasillo, se abrió el Cofre de Calle y se atravesó el pasillo hasta Calle 3. Capturas `combate-01-puerta.jpg` y `combate-01-despejada.jpg`.
- **Tiradores en Calle 3.** Durante la segunda oleada se vio la señal punteada de puntería de un rival desde una separación de unos 320 píxeles en pantalla. Las capturas posteriores muestran proyectiles hostiles en tránsito mientras el jugador cambiaba de posición. Las tres oleadas terminaron. La observación confirma que esos rivales atacaron a distancia, pero no mide el rango exacto de cada perfil ni aísla casos de geometría con paredes.
- **Pallico con Bombeta.** La barra del jefe mostró Vigilia a 100 % de vida, Sismo a 49,44 % y Ruptura Tectónica a 21,25 %. Bombeta cayó en la última fase. El resultado registró 46 bajas, 0 jefes derrotados y 224 monedas para el perfil. Capturas `jefe-1-83.jpg`, `jefe-1-125.jpg`, `jefe-1-146.jpg` y `99-resultado.jpg`.
- **MOHAB.** Se repitió el bloqueo de la puerta en Calle 1 durante la primera oleada. Después de las tres oleadas, MOHAB salió al pasillo y entró en Calle 6. Cruzó al jefe tras despejar también esa sala. En Vigilia se vieron impactos y pérdida de vida durante el combate. MOHAB cayó antes del cambio de fase. El resultado registró 43 bajas, 0 jefes derrotados y 149 monedas para el perfil.
- **Bombeta y Cría de Gitano.** En el tercer intento, con el suceso Eclipse, se despejaron seis salas de Ceuta. En Compás Inicial se registraron avisos de disparo punteados y proyectiles rosas en varias direcciones. Bombeta cayó con el jefe todavía activo. El resumen registró 87 bajas, 0 jefes derrotados y 330 monedas para el perfil. Capturas `jefe-1-183.jpg`, `combate-05-07.jpg`, `combate-05-35.jpg` y `99-resultado.jpg`.

## Alcance y resultados

| Comprobación | Resultado |
| --- | --- |
| Entrada a una sala y activación de combate | Confirmadas desde la Entrada de Ceuta, a través del pasillo. |
| Puertas durante las oleadas y tras despejar | El cierre durante la pelea y la apertura y el paso posteriores se observaron en Ceuta. |
| Tiradores | Se registraron puntería y proyectiles en movimiento en las salas observadas. Queda verificar cada perfil y su capacidad para recolocarse cerca de esquinas, paredes y puertas en otros mapas. |
| Jefes | Se observaron las tres fases de Pallico y los avisos y disparos de Cría de Gitano en Compás Inicial. Las tres partidas terminaron en el mapa 1. |
| Derrota del jefe, recompensa y transición | Validadas manualmente por el jugador. Los intentos automatizados sin depuración solo abrieron cofres de combate y no derrotaron al jefe. |
| Recorrido hasta el mapa 10 | Completado manualmente por el jugador. La cobertura automatizada sin depuración sigue limitada a Ceuta. |

En las partidas públicas no hubo excepciones de página ni apareció un bloqueo reproducible que justificara modificar el juego. La PR de esta tarea contiene el informe de validación.

## Regresión de anomalías anidadas

La Cámara y el Archivo tienen orígenes propios. Tras despejar la Cámara, pueden coexistir su salida y la pared del Archivo. Sus zonas de interacción están separadas. Al salir del Archivo se vuelve a la Cámara. Al salir de la Cámara se vuelve a la sala original del mapa.

La Cámara y el Archivo conservan una sola instancia de cada sala en el mapa y registran la visita para toda la partida. El Archivo conserva su condición de ocho cofres y su requisito de una sala despejada. La salida de cada cámara aparece tras su combate. Los retornos reutilizan las salas despejadas. El mapa principal conserva sus conexiones.

La regresión en Edge prepara el encuentro y usa E para cruzar en ambos sentidos, volver a entrar a las dos cámaras y verificar que se conserva el recorrido principal. Comprueba el Sigilo del Eco, la Llave del Archivo y las 45 monedas del Archivo sin una segunda concesión por revisita. Una prueba unitaria verifica que los dos descubrimientos conservan sus identificadores al exportar e importar el perfil y que volver a registrarlos es idempotente. El escenario preparado y la partida pública relatada por el jugador son evidencias distintas.

## Regresión y comprobación técnica

Pasaron TypeScript, las dos suites unitarias y el build de producción. La revisión anterior validó el arranque en GitHub Pages. Con la regresión de anomalías pasan 32 comprobaciones de jugabilidad y 96 de sprites en Edge. Las suites históricas de regresión usan escenarios controlados por separado y sus resultados no cuentan como avances de las partidas públicas.

## Medición inicial en móvil horizontal

En la versión pública se comprobaron el desplazamiento con joystick invisible, el dash y la definitiva con entrada táctil emulada en Edge. Los cuatro botones del arco quedaron dentro del área visible en ambos tamaños. En la sala de entrada, durante tres segundos por tamaño, se midieron 60 FPS y 16,8 ms en el percentil 95 del intervalo entre frames tanto a 844 × 390 como a 568 × 320.

La medición corresponde al navegador de escritorio con pantalla y entrada emuladas. Falta medir un móvil físico durante un combate concurrido y comprobar las interacciones y el cambio de arma durante ese combate.

## Siguiente comprobación

Repetir la prueba en un móvil físico durante una sala con varias oleadas para medir rendimiento, alcance de los controles y uso simultáneo de movimiento y disparo. El recorrido completo queda validado manualmente según el informe del jugador. La automatización de extremo a extremo sigue pendiente.
