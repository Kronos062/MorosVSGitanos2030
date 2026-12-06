# Fase D · validación de Crónicas del Abismo

El nombre comercial visible es **CRÓNICAS DEL ABISMO**. Moros VS Gitanos 2030 queda como referencia histórica. El año 2030 se mantiene como parte del mundo y aparece con la etiqueta «Año 2030». La Fase C está cerrada y la Fase B solo espera la medición de rendimiento bajo carga en Android físico. La automatización de los diez mapas sigue en el backlog sin bloquear el avance.

## Superficies actualizadas

- Menú principal, selección de facción y nombre ofrecido al exportar una copia de la partida. Se conservan las dos facciones y las pantallas mantienen su estructura.
- Título de la pestaña, nombre y descripción de la aplicación en HTML y metadatos de vista previa. El manifiesto declara `CRÓNICAS DEL ABISMO` como nombre y `Crónicas` como nombre corto, con los mismos valores `./` de `start_url` y `scope`.
- Portada del repositorio, guía de despliegue y documentación vigente. El repositorio y la URL pública mantienen su identificador histórico. El GDD original de 204 páginas y su copia anotada de la Fase C se conservan como documentos separados. [Versión pública](https://kronos062.github.io/MorosVSGitanos2030/).

## Evidencia de guardados anteriores

Los dos perfiles son datos de prueba, generados en contextos aislados y exportados por la versión pública anterior al cambio de nombre mediante **Ajustes → Partida guardada → Exportar partida**. Se guardan con su JSON original como fixtures del repositorio.

| Perfil | Evidencia conservada |
| --- | --- |
| Moros (`bando_moros`) | 173 monedas, Tariq en el historial, arma y mascota desbloqueadas, reliquia, inscripción, Abismo abierto, nivel de ascensión, logros y tecla X para cambiar de arma. |
| Gitanos (`bando_gitanos`) | 296 monedas, Rayo en el historial, arma y mascota desbloqueadas, reliquia, inscripción, Abismo revelado, nivel de ascensión, logros y tecla C para cambiar de arma. |

La prueba carga cada archivo en la clave existente `mvg2030_save_v1`, abre el juego y compara los datos almacenados byte por byte antes y después de recargar. Comprueba también que el menú lleva al selector de personajes del perfil existente. En perfiles limpios importa esos mismos JSON con su nombre de archivo anterior, recarga y vuelve a exportar. La comparación incluye todos los campos del JSON, entre otros el inventario, las estadísticas, los logros, las preferencias y las teclas personalizadas. Los perfiles nuevos se prueban desde la selección de facción hasta el autobús. [Escenarios E2E](../tests/e2e/identity_e2e.py) · [Perfiles exportados](../tests/fixtures/pre_rebrand/).

## Verificación técnica

| Comprobación | Resultado |
| --- | --- |
| TypeScript, unitarias y compilación de producción | Correctas. |
| Jugabilidad y sprites en Edge | 50 comprobaciones obligatorias de jugabilidad y 96 de sprites correctas. Se conservan los cuatro casos conocidos de recolocación de tiradores documentados en la Fase B. |
| Controles E2E en Edge | Pasaron las combinaciones táctiles de la Fase B y la reasignación de teclas en PC. |
| Identidad y revisión visual | Menú y selección de facción comprobados a 1280 × 720 en escritorio y a 844 × 390 y 568 × 320 con Android horizontal emulado. |
| Compatibilidad de guardados | Las dos exportaciones anteriores se cargaron y se volvieron a exportar con datos equivalentes. Los perfiles nuevos se crearon correctamente. |
| Instalación PWA existente | Verificados los campos del manifiesto y la URL. La actualización del nombre en un lanzador que ya tuviera instalada la aplicación queda por comprobar. |
| Descripción lateral de GitHub | La ficha «About» del repositorio conserva el texto anterior. Su edición requiere una sesión de GitHub con permisos de administración. La portada README sí lleva el nombre vigente. |

El cambio de nombre no modifica el esquema de persistencia, los identificadores, las facciones, la narrativa ni los recursos. Para repetir las comprobaciones de identidad y guardados en la URL publicada, ejecuta `python3 tests/e2e/identity_e2e.py https://kronos062.github.io/MorosVSGitanos2030/`.

