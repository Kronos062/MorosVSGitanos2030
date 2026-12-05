import { ASCENSION_LEVELS } from './ascension';

export const ABYSS_ASCENSION_LEVEL = Math.max(...ASCENSION_LEVELS.map(difficulty => difficulty.level));
export type AbyssProgress = 'unseen' | 'open' | 'revealed';

export const ABYSS_REVEAL_LINE = 23;
export const ABYSS_DIALOGUE = [
  "Vaya... Así que finalmente has llegado.",
  "Debo admitir que no esperaba verte aquí.",
  "He observado tu travesía desde el momento en que decidiste adentrarte en estas ciudades.",
  "He visto tus victorias. Tus derrotas. Las veces que caíste y las veces que decidiste volver a levantarte.",
  "Muchos han recorrido estos caminos buscando riquezas, poder o reconocimiento.",
  "Pocos han demostrado una determinación como la tuya.",
  "Durante tu viaje quizá hayas encontrado historias sobre los grandes guerreros de Hispania.",
  "Quizá hayas oído hablar de un heredero desaparecido. De una divinidad que camina entre los mortales. Del soberano de estas profundidades.",
  "Tres historias. Tres títulos. Una sola persona.",
  "Oski me entregó su mosquete antes de mi partida. En estas profundidades descubrí quién era realmente mi madre.",
  "El Abismo reconoció mi sangre y me concedió el legado que me pertenecía.",
  "Regresé al mundo de los mortales. No para reclamar una corona, sino para vivir sin que nadie conociera mi verdadera identidad.",
  "Desde entonces he escrito las historias que has leído. He observado a sus protagonistas y he intervenido cuando lo he considerado oportuno.",
  "Fui yo quien recompensó a Alex. Quien quedó maravillado ante las creaciones de Frank y Osker.",
  "Y sí, también fui yo quien escribió que Metalcoti era un tieso. Algunas verdades merecen ser recordadas.",
  "Pero hoy no estamos aquí para hablar de ellos.",
  "Estamos aquí por ti.",
  "Has llegado hasta un lugar que innumerables guerreros jamás consiguieron alcanzar.",
  "No te has ganado mi obediencia. Tampoco mi poder.",
  "Te has ganado algo que muy pocos mortales poseen.",
  "Mi respeto.",
  "Por eso voy a concederte algo que durante años he negado al resto del mundo.",
  "Mi verdadero nombre.",
  "Soy Kronos. Heredero de Hispania. Dios entre mortales. Rey del Abismo.",
  "Y desde este momento, tu historia también merece ser recordada.",
  "Bienvenido a las leyendas de Hispania.",
  "Aunque pensándolo bien... Hay algo que todavía no has experimentado.",
  "Has recorrido mis dominios como un mortal. Has sobrevivido a sus peligros y has desafiado sus leyes.",
  "¿Nunca te has preguntado cómo sería recorrerlos desde mi perspectiva?",
  "Te concederé ese privilegio.",
  "No confundas esto con una cesión de mi trono. Simplemente tengo curiosidad por saber qué harás con mi poder.",
  "Diviértete. Te lo has ganado.",
  "Ah, y una cosa más...",
  "No le cuentes a mi padre que sigo vivo.",
  "Me ahorraría una conversación bastante incómoda.",
] as const;

export const FINAL_CHRONICLE = 'Todas las historias que has leído fueron escritas por mí. La próxima podría ser la tuya. — Kronos, Rey del Abismo.';

export const ABYSS_WEAPON_REMARKS: Readonly<Record<string, string | undefined>> = {
  myth_moski: 'Veo que has usado mi viejo mosquete. Cuídalo. Tiene más historia de la que imaginas.',
  myth_frank: 'Incluso después de tantos años, esas armas siguen sorprendiéndome.',
  myth_osker: 'Incluso después de tantos años, esas armas siguen sorprendiéndome.',
  myth_xxalex08xx: 'Se la entregué a un guerrero extraordinario. Veo que no me equivoqué al permitir que llegara hasta tus manos.',
  myth_culminator: 'Procura que tu final sea algo más digno que el de su anterior propietario.',
  myth_metalcoti: 'Al menos alguien ha conseguido sacar provecho de sus pertenencias.',
};

const GOLD_REMARK_THRESHOLD = 5_000;
const UNSUCCESSFUL_RUN_REMARK_THRESHOLD = 10;

export interface AbyssAudienceScript {
  kind: 'revelation' | 'reunion' | 'homecoming';
  lines: readonly string[];
  revealAt: number;
}

interface AbyssAudienceContext {
  asKronos: boolean;
  revealed: boolean;
  lastNotableWeapon: string | null;
  clearedOcasoFinal: boolean;
  allMonumentsRead: boolean;
  gold: number;
  unsuccessfulRuns: number;
}

export function getAbyssAudience(context: AbyssAudienceContext): AbyssAudienceScript {
  if (context.asKronos) {
    return { kind: 'homecoming', lines: ['Siempre es agradable volver a casa.'], revealAt: 0 };
  }
  const remark = (context.lastNotableWeapon ? ABYSS_WEAPON_REMARKS[context.lastNotableWeapon] : undefined)
    ?? (context.allMonumentsRead ? 'Has dedicado tiempo a conocer nuestra historia. Pocos se molestan en mirar más allá de sus propias batallas.' : undefined)
    ?? (context.clearedOcasoFinal ? 'Recordaré este día. Y también recordaré tu nombre.' : undefined)
    ?? (context.gold >= GOLD_REMARK_THRESHOLD ? 'Kyenz estaría preocupado por conservar su título.' : undefined)
    ?? (context.unsuccessfulRuns >= UNSUCCESSFUL_RUN_REMARK_THRESHOLD
      ? 'Te he visto caer más veces de las que puedo recordar. Y aun así, aquí estás.' : undefined);

  if (context.revealed) {
    return {
      kind: 'reunion',
      lines: remark ? ['¿Otra vez por aquí? Empiezo a pensar que te gusta mi compañía.', remark]
        : ['¿Otra vez por aquí? Empiezo a pensar que te gusta mi compañía.'],
      revealAt: 0,
    };
  }
  const afterIntroduction = ABYSS_REVEAL_LINE + 1;
  return {
    kind: 'revelation',
    lines: remark ? [...ABYSS_DIALOGUE.slice(0, afterIntroduction), remark, ...ABYSS_DIALOGUE.slice(afterIntroduction)] : ABYSS_DIALOGUE,
    revealAt: ABYSS_REVEAL_LINE,
  };
}
