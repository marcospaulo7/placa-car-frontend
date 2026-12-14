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

export const paidPlans = [
  { code: 'technical', name: 'Técnico', headingId: 'plano-tecnico', description: 'Relatório sobre a versão do veículo, com ficha técnica e referências de preço conforme a cobertura.' },
  { code: 'full', name: 'Completo', headingId: 'plano-completo', description: 'Relatório técnico com informações de procedência, conforme a cobertura e as permissões das fontes.' },
] as const;

export const reportPlanLinks = [
  { category: 'dados_tecnicos', name: 'Ficha técnica', plan: paidPlans[0] },
  { category: 'fipe', name: 'Referências FIPE', plan: paidPlans[0] },
  { category: 'procedencia', name: 'Histórico do veículo', plan: paidPlans[1] },
  { category: 'recall', name: 'Recall', plan: paidPlans[1] },
] as const;
