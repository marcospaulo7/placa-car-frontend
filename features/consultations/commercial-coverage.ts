const features = [
  { key: 'color', name: 'Cor', description: 'Cor cadastrada na fonte consultada.' },
  { key: 'fuel', name: 'Combustível', description: 'Tipo de combustível registrado na fonte consultada.' },
  { key: 'auction', name: 'Leilão', description: 'Passagens por leilão registradas pelas fontes consultadas.' },
  { key: 'accident', name: 'Sinistro', description: 'Ocorrências de sinistro disponíveis nas fontes consultadas.' },
  { key: 'theft', name: 'Roubo ou furto', description: 'Registros de roubo ou furto cobertos pelo relatório.' },
  { key: 'fipe', name: 'FIPE atual e histórico', description: 'Valores de referência da versão identificada, quando disponíveis.' },
  { key: 'chassis', name: 'Chassi', description: 'Identificação do chassi, conforme a cobertura da fonte.' },
] as const;

export type Coverage = typeof features[number]['key'];

export function coveredFeatures(coverage: readonly Coverage[] = []) {
  return features.filter(feature => coverage.includes(feature.key));
}
