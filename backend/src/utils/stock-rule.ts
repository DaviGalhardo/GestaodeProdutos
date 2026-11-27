import { HttpError } from "./http-error.js";

export function ensureSufficientStock(available: number, requested: number) {
  if (requested > available) {
    throw new HttpError(400, `Estoque insuficiente. Disponível: ${available} unidade(s).`);
  }
}
