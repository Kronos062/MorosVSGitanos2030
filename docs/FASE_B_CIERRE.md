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

## Pendiente

- Ejecutar la [prueba en Android físico](FASE_B_PRUEBA_ANDROID.md) y recibir los resultados. Quedan por validar el disparo simultáneo con movimiento, el dash, la definitiva, el cambio de arma, la interacción y la visibilidad de los controles bajo carga real. La guía incluye una muestra en reposo y dos de combate, con FPS estimados y tiempos entre frames cuando esté disponible la medición.
- Completar una partida automatizada de los mapas 1 a 10 con controles normales. Sigue en el backlog y por ahora permite avanzar el resto de la consolidación. La cobertura dirigida de la IA prueba dos perfiles y una geometría de puerta, y la validación del recorrido completo procede de la partida manual.

## Riesgos para la 1.0 y decisión

- **Android con carga y multitáctil.** Un solo ensayo emulado en la entrada no cubre escenas con muchos efectos, diferencias entre teléfonos ni cancelaciones de toques. Una congelación reproducible, pérdida sostenida del control o botones inaccesibles durante el combate requiere resolver la incidencia antes de cerrar esta comprobación.
- **Tiradores en las esquinas.** La recolocación casi nula es reproducible en una posición concreta. Los enemigos mantienen su capacidad de disparar y retroceden cuando el objetivo se sitúa entre ellos y la esquina. En ese escenario no se observó un bloqueo de partida. Queda por saber con qué frecuencia ocurre jugando con normalidad.

El cierre de la Fase B queda provisional hasta incorporar la prueba del Android físico. Si no revela incidencias importantes, la propuesta para iniciar la Fase C es retirar del backlog activo la propuesta de cooperativo y conservar su referencia histórica en el apartado 10.12 del GDD. La revisión del GDD la sitúa como una expansión futura. [Revisión del GDD](REVISION_GDD.md).

