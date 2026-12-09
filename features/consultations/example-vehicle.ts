import type { Vehicle } from './vehicle-summary';

export const exampleVehicle: Vehicle = {
  plate: 'Placa ilustrativa',
  make: 'Marca Exemplo',
  model: 'Compacto',
  year: 2020,
  fipe: [
    { month: 'Dezembro de 2026', priceCents: 6_400_000 },
    { month: 'Novembro de 2026', priceCents: 6_360_000 },
  ],
  market: {
    status: 'available',
    sampleSize: 5,
    medianCents: 6_250_000,
    minCents: 5_990_000,
    maxCents: 6_490_000,
    differencePercent: -2.34375,
  },
  technical: { Carroceria: 'Hatch', Câmbio: 'Manual', Combustível: 'Flex' },
};
