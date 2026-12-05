export const CHRONICLE_CATEGORIES = {
  crown: 'La Corona de Hispania',
  crityal: 'La hermandad de Crityal',
  warriors: 'Guerreros legendarios',
  abyss: 'El origen del Abismo',
  divinities: 'Las divinidades',
  history: 'Monumentos históricos',
  author: 'El autor desconocido',
} as const;

export type ChronicleCategory = keyof typeof CHRONICLE_CATEGORIES;
export type MonumentArt = 'throne' | 'staff' | 'statue' | 'crown' | 'banner' | 'fracture' | 'arch' | 'flame' | 'lady' | 'star' | 'blades' | 'book' | 'anvil' | 'coins';

export interface Monument {
  id: string;
  map: number;
  category: ChronicleCategory;
  title: string;
  art: MonumentArt;
  inscription: string;
}

export const MONUMENTS: readonly Monument[] = [
  { id: 'mon-001', map: 2, category: 'crown', art: 'throne', title: 'El rey de Hispania',
    inscription: 'Oski, soberano de Hispania y padre de “???”. Entregó su preciado mosquete a su heredero antes de que este se adentrara en las profundidades. Desde entonces, ningún registro ha vuelto a mencionar su paradero.' },
  { id: 'mon-002', map: 2, category: 'crown', art: 'staff', title: 'La reina de Hispania',
    inscription: 'Valerosa soberana, esposa del rey Oski y madre de Tripablosker. Su poder era suficiente para doblegar a cualquiera que amenazara aquello que amaba.' },
  { id: 'mon-003', map: 4, category: 'history', art: 'statue', title: 'La mujer olvidada',
    inscription: 'Hubo una mujer cuyo nombre desapareció de la historia. Algunos aseguran que abandonó Hispania. Otros sostienen que jamás perteneció al mundo de los mortales.' },
  { id: 'mon-004', map: 7, category: 'crown', art: 'crown', title: 'El heredero perdido',
    inscription: 'Descendió portando el legado de su padre. Hispania perdió su rastro, pero las profundidades nunca devolvieron su cuerpo.' },
  { id: 'mon-005', map: 5, category: 'crityal', art: 'banner', title: 'Los hijos de Crityal',
    inscription: 'Dos hermanos crecieron bajo el mismo estandarte. Compartieron conocimientos, ambiciones y un talento que terminaría enfrentándolos.' },
  { id: 'mon-006', map: 5, category: 'crityal', art: 'banner', title: 'La renuncia',
    inscription: 'Pudo continuar luchando por el control de Crityal. Decidió marcharse. Hay victorias que no merecen el precio de una derrota familiar.' },
  { id: 'mon-007', map: 6, category: 'crityal', art: 'fracture', title: 'Los fracturadores',
    inscription: 'Dos mortales consiguieron romper las leyes de la realidad. Incluso una divinidad quedó sorprendida por sus creaciones. Aunque ninguno fue capaz de ponerle un nombre original a su arma.' },
  { id: 'mon-008', map: 8, category: 'abyss', art: 'arch', title: 'La cámara olvidada',
    inscription: 'En las profundidades existe una cámara que no fue construida para recibir visitantes. Fue construida para esperar a alguien.' },
  { id: 'mon-009', map: 8, category: 'abyss', art: 'flame', title: 'El despertar morado',
    inscription: 'Las profundidades temblaron. Una luz morada inundó la cámara. Desde aquel instante, el Abismo reconoció a un nuevo soberano.' },
  { id: 'mon-010', map: 8, category: 'divinities', art: 'statue', title: 'La Diosa del Abismo',
    inscription: 'Abandonó el mundo de los mortales para regresar al reino del Caos. Desde las sombras conservó su dominio, hasta que su legado encontró un digno sucesor.' },
  { id: 'mon-011', map: 9, category: 'abyss', art: 'throne', title: 'El Rey del Abismo',
    inscription: 'No conquistó las profundidades mediante la fuerza. No arrebató su trono a ningún soberano. El Abismo lo reconoció como legítimo heredero.' },
  { id: 'mon-012', map: 9, category: 'divinities', art: 'lady', title: 'La Reina del Caos',
    inscription: 'Lady69Dark, soberana del Caos y compañera del Rey del Abismo. Juntos gobiernan aquello que los mortales jamás conseguirán comprender.' },
  { id: 'mon-013', map: 10, category: 'divinities', art: 'star', title: 'El Dios entre mortales',
    inscription: 'Caminó entre nosotros sin exigir devoción. Recompensó a quienes consideró dignos y contempló las hazañas de aquellos que desafiaron lo imposible.' },
  { id: 'mon-014', map: 10, category: 'warriors', art: 'blades', title: 'El elegido de la divinidad',
    inscription: 'Su valentía consiguió llamar la atención del Dios entre mortales. Recibió un arma digna de su hazaña, cuyo nombre permanecería ligado al suyo para siempre.' },
  { id: 'mon-015', map: 10, category: 'author', art: 'book', title: 'El autor sin rostro',
    inscription: 'Conocía a los reyes, a los guerreros y a los dioses. Escribió sus historias, pero jamás permitió que nadie escribiera la suya.' },
  { id: 'mon-cdencha', map: 1, category: 'warriors', art: 'staff', title: 'Cdencha — El gran archimago',
    inscription: 'Dominó los secretos de la magia, desafió las leyes de la naturaleza y venció a innumerables adversarios. Su último enemigo, sin embargo, fueron sus propios testículos.' },
  { id: 'mon-tripabloski', map: 3, category: 'warriors', art: 'anvil', title: 'Tripabloski — El inventor incansable',
    inscription: 'Cada arma que forjaba superaba a la anterior. Nadie sabe dónde terminó su última creación. Probablemente esté fabricando otra.' },
  { id: 'mon-kyenz', map: 3, category: 'warriors', art: 'coins', title: 'Kyenz — El señor del oro',
    inscription: 'Encontró riquezas donde otros solo encontraron la muerte. Su fortuna fue tan inmensa que la Corona dejó de intentar contabilizarla.' },
  { id: 'mon-orsolete', map: 1, category: 'warriors', art: 'anvil', title: 'Orsolete — El maestro de los desechos',
    inscription: 'Demostró que hasta la basura podía convertirse en un arma legendaria. El mapache reclama la mitad del mérito.' },
  { id: 'mon-frank', map: 6, category: 'crityal', art: 'fracture', title: 'Frank — El primer fracturador',
    inscription: 'Rompió las leyes de la realidad para demostrar que era superior a su hermano. Una reacción bastante proporcionada, según él.' },
  { id: 'mon-osker', map: 6, category: 'crityal', art: 'fracture', title: 'Osker — El segundo fracturador',
    inscription: 'Repitió la hazaña de su hermano para demostrar que no era inferior. Sin embargo, comprendió que ningún trono valía más que su propia hermandad.' },
  { id: 'mon-metalcoti', map: 1, category: 'warriors', art: 'coins', title: 'Metalcoti — La leyenda errante',
    inscription: 'Ayudó a innumerables guerreros a encontrar su camino. Rico en conocimiento, pobre en absolutamente todo lo demás.' },
];

const monumentsById = new Map(MONUMENTS.map(monument => [monument.id, monument]));

export function getMonument(id: string) {
  return monumentsById.get(id);
}
