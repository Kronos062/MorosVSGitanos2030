import { MONUMENTS, type ChronicleCategory } from './monuments';

const categoryIds = (category: ChronicleCategory) =>
  MONUMENTS.filter(entry => entry.category === category).map(entry => entry.id);

export const NARRATIVE_ACHIEVEMENTS = [
  { id: 'memory_first', name: 'El primer recuerdo', description: 'Descubre tu primer monumento.', count: 1 },
  { id: 'memory_ten', name: 'Cronista aprendiz', description: 'Descubre diez monumentos distintos.', count: 10 },
  { id: 'memory_crown', name: 'La Corona de Hispania', description: 'Completa las crónicas de la Corona.', entries: categoryIds('crown') },
  { id: 'memory_brothers', name: 'La sangre antes que el poder', description: 'Descubre la historia completa de Frank y Osker.', entries: categoryIds('crityal') },
  { id: 'memory_fracturers', name: 'Los fracturadores', description: 'Lee las inscripciones de ambos hermanos y la de sus armas.', entries: ['mon-frank', 'mon-osker', 'mon-007'] },
  { id: 'memory_warriors', name: 'Leyendas de Hispania', description: 'Completa las crónicas de los guerreros legendarios.', entries: categoryIds('warriors') },
  { id: 'memory_forgotten', name: 'La mujer olvidada', description: 'Lee las inscripciones de la mujer olvidada y la Diosa del Abismo.', entries: ['mon-003', 'mon-010'] },
  { id: 'memory_divinities', name: 'Entre dioses y mortales', description: 'Completa las crónicas públicas de las divinidades.', entries: categoryIds('divinities') },
  { id: 'memory_complete', name: 'Historiador de Hispania', description: 'Descubre todos los monumentos de Hispania.', entries: MONUMENTS.map(entry => entry.id) },
] as const;

export type NarrativeAchievementId = typeof NARRATIVE_ACHIEVEMENTS[number]['id'];
