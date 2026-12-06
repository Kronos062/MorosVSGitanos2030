import { ARCHIVE_RELIC, ECHO_RELIC, FORGE_RELIC, GARDEN_RELIC, MINUTE_RELIC, SUNKEN_RELIC } from './items';

export const SECRET_DISCOVERIES = [
  { relic: ARCHIVE_RELIC, name: 'Archivo del Último Inventario',
    detail: 'Al abrir ocho cofres durante una partida, una pared falsa puede ceder en una sala despejada.',
    reward: 'Llave del Archivo y 45 monedas.' },
  { relic: MINUTE_RELIC, name: 'Andén del Minuto Perdido',
    detail: 'A partir del mapa 4, derrota al jefe en un máximo de 30 segundos y despeja su sala.',
    reward: 'Aguja del Minuto Perdido.' },
  { relic: GARDEN_RELIC, name: 'Invernadero Sellado',
    detail: 'Cruza dos mapas consecutivos sin perder vida por daño. Busca una celosía en la entrada del mapa siguiente.',
    reward: 'Semilla de Vidrio.' },
  { relic: FORGE_RELIC, name: 'Fragua de los Seis',
    detail: 'Completa tu primer legado de la partida con cinco armas distintas y supera las dos oleadas de la fragua.',
    reward: 'Broche del Temple y la reliquia de ese legado si aún te falta.' },
  { relic: ECHO_RELIC, name: 'Cámara de los Tres Ecos',
    detail: 'Recoge tres reliquias distintas de una misma familia en una partida y derrota a los guardianes de la cámara.',
    reward: 'Sigilo del Eco.' },
  { relic: SUNKEN_RELIC, name: 'Cripta de Bajamar',
    detail: 'Busca el umbral inundado en una sala despejada entre los mapas 5 y 9. Dentro te espera el Campanero Hundido.',
    reward: 'Brújula de Bajamar.' },
];
