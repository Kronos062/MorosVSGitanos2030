import type { AbyssProgress } from './abyss';
import { MONUMENTS } from './monuments';

export function hasCompleteChronicle(read: Readonly<Record<string, boolean>>, abyss: AbyssProgress) {
  return abyss === 'revealed' && MONUMENTS.every(monument => read[monument.id] === true);
}

export const HISPANIA_CHAPTERS = [
  { number: 'I', title: "La unión de dos mundos", illustration: 'mon-003', paragraphs: [
    "Hispania era un reino de mortales gobernado por el rey Oski.",
    "Más allá del mundo conocido existían dominios gobernados por fuerzas que los mortales apenas podían comprender.",
    "Entre ellas se encontraba la Diosa del Abismo.",
    "Los caminos de Oski y la Diosa se cruzaron y de su unión nació un heredero que poseía sangre mortal y divina.",
    "El heredero desconocía su verdadera naturaleza.",
    "Su madre tuvo que regresar a su reino para mantener el control desde las sombras.",
    "Con el paso del tiempo, su existencia desapareció de los registros históricos de Hispania.",
  ] },
  { number: 'II', title: "La Corona de Hispania", illustration: 'mon-001', paragraphs: [
    "Oski contrajo matrimonio con Vilsia, una mujer de extraordinario poder.",
    "Vilsia tenía un hijo llamado Tripablosker.",
    "Oski y Vilsia construyeron una vida juntos y permanecen vivos y felices.",
    "Mientras tanto, el heredero de Oski sentía una atracción inexplicable hacia las profundidades de Hispania.",
    "Algo lo llamaba desde el Abismo.",
  ] },
  { number: 'III', title: "La hermandad de Crityal", illustration: 'mon-005', paragraphs: [
    "Frank y Osker crecieron dentro de la facción Crityal.",
    "Compartieron conocimientos, ambiciones y una extraordinaria capacidad para desarrollar armas.",
    "Ambos disputaron el control de la facción.",
    "La rivalidad amenazó con destruir su relación.",
    "Osker decidió abandonar Crityal por el bien de su hermandad.",
    "Los dos hermanos consiguieron fabricar armas capaces de romper las leyes de la realidad.",
    "Sus creaciones llegarían a sorprender incluso a una divinidad.",
  ] },
  { number: 'IV', title: "La desaparición del heredero", illustration: 'mon-004', paragraphs: [
    "El heredero de Hispania decidió adentrarse en las profundidades.",
    "Antes de su partida, Oski le entregó Moski, su preciado mosquete.",
    "El heredero recorrió regiones desconocidas hasta alcanzar las zonas más profundas del Abismo.",
    "Allí encontró una cámara secreta.",
    "Una sala que parecía haber permanecido oculta durante toda la eternidad.",
    "Una sala que lo estaba esperando.",
  ] },
  { number: 'V', title: "El despertar morado", illustration: 'mon-008', paragraphs: [
    "En aquella cámara descubrió la verdadera identidad de su madre.",
    "Era la Diosa del Abismo.",
    "Comprendió que su desaparición no había sido necesariamente una tragedia, sino el resultado de su regreso al reino del Caos.",
    "Al conocer su verdadero origen, una intensa aura morada apareció alrededor de su cuerpo.",
    "Su legado hereditario despertó.",
    "Las profundidades reconocieron su autoridad.",
    "No había conquistado el Abismo.",
    "Había heredado su dominio.",
    "Desde aquel instante se convirtió en el Rey del Abismo.",
  ] },
  { number: 'VI', title: "El regreso de un dios", illustration: 'mon-013', paragraphs: [
    "El heredero regresó al mundo de los mortales.",
    "Decidió ocultar su identidad y pasar desapercibido.",
    "No reclamó públicamente la Corona de Hispania.",
    "Comenzó a observar las hazañas de los mortales y a intervenir cuando lo consideraba oportuno.",
    "Algunos recibieron su ayuda.",
    "Otros consiguieron ganarse su respeto.",
    "Las historias sobre sus intervenciones dieron origen al título de Dios entre mortales.",
    "Nadie conocía su verdadera identidad.",
  ] },
  { number: 'VII', title: "Los fracturadores", illustration: 'mon-007', paragraphs: [
    "El Rey del Abismo descubrió las armas creadas por sus amigos Frank y Osker.",
    "Ambas poseían una fracción de su poder.",
    "Kronos quedó anonadado al comprobar que dos mortales habían conseguido fabricar armas capaces de romper la realidad.",
    "Su reacción fue de admiración y sorpresa.",
    "No de enemistad.",
  ] },
  { number: 'VIII', title: "Los soberanos", illustration: 'mon-012', paragraphs: [
    "Kronos y Lady69Dark mantienen una relación sentimental.",
    "Él gobierna el Abismo.",
    "Ella gobierna el Caos.",
    "Ambos son soberanos de sus respectivos dominios.",
    "Su relación es una unión entre iguales.",
  ] },
  { number: 'IX', title: "Las leyendas de Hispania", illustration: 'mon-014', paragraphs: [
    "Durante su estancia entre los mortales, Kronos conoció las historias de numerosos guerreros legendarios.",
    "Documentó las hazañas de Cdencha, Kyenz, Orsolete, Metalcoti, Tripabloski y los demás personajes.",
    "También reconoció personalmente la valentía de XxAlex08xX, a quien entregó un arma extraordinaria.",
  ] },
  { number: 'X', title: "El autor desconocido", illustration: 'mon-015', paragraphs: [
    "Kronos comenzó a escribir las descripciones de las armas, los personajes y los acontecimientos del mundo.",
    "Escribió sobre sus amigos.",
    "Sobre las leyendas.",
    "Sobre su familia.",
    "Y también sobre su propia desaparición.",
    "Ocultó deliberadamente su nombre bajo tres signos de interrogación.",
    "El heredero, el Dios entre mortales, el Rey del Abismo y el Cronista son la misma persona.",
  ] },
] as const;
