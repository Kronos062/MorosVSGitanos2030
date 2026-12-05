import type { WeaponBase } from './weapons';

export type MythicPower = 'paralysis' | 'musket' | 'shrapnel' | 'sequence' | 'frost' | 'pulse' | 'orbit' | 'firewall' | 'venom' | 'breaker' | 'abyss';

export interface MythicAbility {
  power: MythicPower;
  name: string;
  description: string;
  lore: string;
}

export const MYTHIC_CHEST_CHANCE = .02;
export const MYTHIC_MIN_MAP = 4;
export const MYTHIC_COLOR = '#ff825e';
export const MYTHIC_PARALYSIS_SECONDS = 2;
export const MYTHIC_IMPACT_CYCLES = { paralysis: 4, shrapnel: 3, sequence: 8, pulse: 4, firewall: 5 } as const;

const define = (base: Omit<WeaponBase, 'baseRarity' | 'mythic'>, mythic: MythicAbility): WeaponBase =>
  ({ ...base, baseRarity: 'legendary', mythic });

export const MYTHIC_WEAPONS = [
  define({ id: 'myth_culminator', name: 'La Cdencha "Culminator"', damage: 52, fireRate: 2.4, projectileSpeed: 1230,
    projectileSize: 5, color: '#87deff', spread: .006, count: 1, pierce: 2, lifetime: 1.5, sound: 'shoot',
    tags: ['electric', 'arcane', 'precision'] },
    { power: 'paralysis', name: 'Descarga de abedul', description: 'Lanza rayos de largo alcance. Cada cuarto impacto directo paraliza al objetivo durante 2 s.',
      lore: 'El gran mago Cdencha llegó a ser reconocido en todo el mundo. Falleció de una torsión testicular al culminar y dejó atrás este gran bastón con su nombre.' }),
  define({ id: 'myth_moski', name: 'Moski', damage: 142, fireRate: .95, projectileSpeed: 830,
    projectileSize: 7, color: '#e8b17e', spread: .018, count: 1, pierce: 0, explosionRadius: 86, sound: 'shoot_heavy',
    tags: ['kinetic', 'heavy', 'explosive'] },
    { power: 'musket', name: 'Carga de avancarga', description: 'El disparo de mosquete estalla al impactar y daña a los enemigos en un radio de 86 px.',
      lore: 'Este mosquete perteneció al rey de Hispania, que se lo legó a su hijo «???». Cuando su hijo se adentró en estas ciudades, el arma se perdió en la oscuridad del abismo.' }),
  define({ id: 'myth_tripabloski', name: 'Tripabloski', damage: 44, fireRate: 1.9, projectileSpeed: 610,
    projectileSize: 5, color: '#f49a93', spread: .095, count: 1, pierce: 0, burstCount: 3, sound: 'shoot',
    tags: ['kinetic', 'rapid', 'burst'] },
    { power: 'shrapnel', name: 'Tercer compás', description: 'Dispara en ráfagas de tres. Cada tercer impacto directo provoca una explosión de metralla.',
      lore: 'El anterior portador de esta arma era una persona de lo más impredecible y meticulosa. Al crear un arma más poderosa, dejó esta atrás para ayudar a los demás en su travesía y grabó su nombre en ella.' }),
  define({ id: 'myth_xxalex08xx', name: 'XxAlex08xX', damage: 34, fireRate: 5.3, projectileSpeed: 940,
    projectileSize: 4, color: '#e99bf8', spread: .023, count: 1, pierce: 1, sound: 'shoot',
    tags: ['energy', 'rapid', 'precision'] },
    { power: 'sequence', name: 'Secuencia 08', description: 'Cada octavo impacto directo inflige el doble de daño.',
      lore: 'Esta arma lleva el nombre del guerrero que más lejos se ha adentrado en las profundidades de Hispania y ha vuelto con vida. Es el guerrero más implacable del reino. El gran Dios entre mortales le cedió el arma más poderosa y la bautizó con su nombre en honor a su valía.' }),
  define({ id: 'myth_vilsia', name: 'Vilsia', damage: 25, fireRate: 2.8, projectileSpeed: 560,
    projectileSize: 6, color: '#bdcef8', spread: .22, count: 3, pierce: 1, sound: 'shoot', tags: ['ice', 'control', 'spread'] },
    { power: 'frost', name: 'Loto de escarcha', description: 'Los perdigones ralentizan al enemigo durante 1,2 s.',
      lore: 'Esta arma perteneció a la valerosa reina de Hispania, capaz de doblegar a cualquiera que fuera en su contra. Era un catalizador de su inmenso poder y guarda el nombre de su portadora.' }),
  define({ id: 'myth_kyenz', name: 'Kyenz', damage: 64, fireRate: 2.7, projectileSpeed: 740,
    projectileSize: 8, color: '#ffffff', spread: .01, count: 1, pierce: 4, sound: 'shoot', tags: ['energy', 'piercing'] },
    { power: 'pulse', name: 'Pulso blanco', description: 'Su pulso blanco atraviesa enemigos. Cada cuarto impacto recupera 3 de energía.',
      lore: 'Esta arma lleva el nombre de un rebelde que encontró la manera de saquear todo el oro posible. Se lo conoce por ser la persona con más oro de Hispania. Su arma, tan implacable como su determinación, lleva su nombre.' }),
  define({ id: 'myth_orsolete', name: 'Orsolete', damage: 40, fireRate: 3.2, projectileSpeed: 575,
    projectileSize: 7, color: '#ffd16f', spread: .08, count: 1, pierce: 2, bounceCount: 3, lifetime: 2.6,
    sound: 'shoot', tags: ['energy', 'bounce', 'experimental'] },
    { power: 'orbit', name: 'Órbita de latón', description: 'Sus discos rebotan tres veces de base y ganan +25 % de daño cada vez que rebotan.',
      lore: 'Esta arma perteneció a un guerrero conocido por tener un mapache como mascota. Se dice que entre los dos lograron forjarla con objetos encontrados en la basura y que fue bautizada con el nombre de su creador.' }),
  define({ id: 'myth_frank', name: 'Frank', damage: 38, fireRate: 4.2, projectileSpeed: 795,
    projectileSize: 5, color: '#589bff', spread: .04, count: 1, pierce: 1, sound: 'shoot', tags: ['energy', 'tech', 'precision'] },
    { power: 'firewall', name: 'Cortafuegos azul', description: 'Cada quinto impacto directo desactiva los proyectiles enemigos a 115 px del objetivo.',
      lore: 'El primero de dos hermanos ermitaños creó un arma capaz de romper la realidad con tal de conservar su puesto en lo más alto de la familia. Bautizó el arma con su propio nombre. Le faltaba algo de originalidad…' }),
  define({ id: 'myth_osker', name: 'Osker', damage: 35, fireRate: 4.6, projectileSpeed: 700,
    projectileSize: 4, color: '#74eb81', spread: .055, count: 1, pierce: 1, sound: 'shoot', tags: ['toxic', 'tech', 'rapid'] },
    { power: 'venom', name: 'Inyección verde', description: 'Infecta al objetivo durante 3 s y le inflige un 24 % del daño del impacto por segundo.',
      lore: 'El segundo de dos hermanos ermitaños logró forjar un arma del mismo calibre que la de su hermano, capaz de romper la realidad. El arma porta el nombre de su creador. Digamos que le faltaba creatividad…' }),
  define({ id: 'myth_metalcoti', name: 'Metalcoti', damage: 100, fireRate: 1.5, projectileSpeed: 1050,
    projectileSize: 7, color: '#d2dde8', spread: .008, count: 1, pierce: 4, sound: 'shoot_heavy', tags: ['kinetic', 'heavy', 'rail'] },
    { power: 'breaker', name: 'Rompeblindajes', description: 'Inflige +35 % de daño directo a Campeones, élites y jefes.',
      lore: 'Esta arma perteneció a un guerrero que llegó a ser una leyenda y que ahora ayuda a algunas personas en su travesía. Pero como soy «yo» quien escribe esto, me falta añadir que es un tieso de época.' }),
] as const;
