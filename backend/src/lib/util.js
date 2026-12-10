// Converte um id vindo da URL ou da query em inteiro positivo.
// Retorna null se for inválido (ausente, texto, decimal, zero ou negativo).
function parseId(valor) {
  if (typeof valor !== 'string' && typeof valor !== 'number') return null;
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

module.exports = { parseId };
