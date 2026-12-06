import { EQUIP_SLOT_LABELS, RARITY_COLORS, SET_DEFS } from '../content/equipment';
import type { BuildItemEntry, ItemPickupData } from '../game/types';
import { EquipIcon } from './EquipIcon';
import '../styles/equipment-pickup.css';

function EquipmentPiece({ label, item }: { label: string; item?: BuildItemEntry }) {
  const rarityColor = item && RARITY_COLORS[item.rarity as keyof typeof RARITY_COLORS];
  const setName = item && SET_DEFS.find(set => set.setId === item.setId)?.name;
  return (
    <section className="pickup-piece">
      <h3>{label}</h3>
      {item ? (
        <>
          <div className="pickup-piece-identity">
            <EquipIcon setId={item.setId} slot={item.slot} frame={rarityColor || undefined} fallback={item.icon} />
            <div>
              <strong style={{ color: item.color }}>{item.name}</strong>
              <small style={{ color: rarityColor || undefined }}>{item.rarity}</small>
            </div>
          </div>
          <ul>{item.mods.map((mod, index) => <li key={index}>{mod.label}</li>)}</ul>
          {item.description && <p>{item.description}</p>}
          {setName && <p><strong>Conjunto</strong> · {setName}</p>}
        </>
      ) : <p>Ranura vacía</p>}
    </section>
  );
}

export function EquipmentPickup({ item, current, onChoose }: {
  item: ItemPickupData;
  current?: BuildItemEntry;
  onChoose: (equip: boolean) => void;
}) {
  return (
    <div className="screen equipment-pickup-screen">
      <section className="screen-content equipment-pickup" aria-labelledby="equipment-pickup-title">
        <h2 id="equipment-pickup-title" className="section-title">Objeto encontrado · {EQUIP_SLOT_LABELS[item.slot]}</h2>
        <div className="equipment-comparison" tabIndex={0} role="region" aria-label="Comparar piezas">
          <EquipmentPiece label="Equipado" item={current} />
          <EquipmentPiece label="Encontrado" item={item} />
        </div>
        <div className="equipment-pickup-actions">
          <button type="button" className="menu-btn" onClick={() => onChoose(false)}>
            {current ? 'Mantener actual' : 'Dejar vacío'}
          </button>
          <button type="button" className="menu-btn primary" onClick={() => onChoose(true)}>Equipar</button>
        </div>
      </section>
    </div>
  );
}
