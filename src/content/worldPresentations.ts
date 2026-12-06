const WORLD_PRESENTATIONS = [
  { id: 'ceuta', name: 'Ceuta', icon: '🌊' },
  { id: 'alhambra', name: 'Alhambra', icon: '🏰' },
  { id: 'mercadillo', name: 'Mercadillo', icon: '📦' },
  { id: 'tetuan', name: 'Tetuán', icon: '🏛️' },
  { id: 'zaragoza', name: 'Zaragoza', icon: '🏰' },
  { id: 'meknes', name: 'Meknes', icon: '🏰' },
  { id: 'sacromonte', name: 'Sacromonte', icon: '🌅' },
  { id: 'jerez', name: 'Jerez de la Frontera', icon: '🏚️' },
  { id: 'chefchaouen', name: 'Chefchaouen', icon: '🌊' },
  { id: 'ait_ben_haddou', name: 'Aït Ben Haddou', icon: '🌋' },
] as const;

export function getWorldPresentation(mapNumber: number) {
  const index = Math.min(WORLD_PRESENTATIONS.length, Math.max(1, Math.floor(mapNumber) || 1)) - 1;
  return WORLD_PRESENTATIONS[index];
}
