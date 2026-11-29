export const VALOR_MULTA_POR_DIA = 1;

export function estimarMulta(diasAtraso: number) {
  return Math.max(0, diasAtraso) * VALOR_MULTA_POR_DIA;
}