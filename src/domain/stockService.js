import { v4 as uuidv4 } from 'uuid'

const MOVEMENT_SIGN = {
  SALE:       -1,
  VOID:        1,
  ADJUST_IN:   1,
  ADJUST_OUT: -1,
  OPENING:     1,
}

export function buildStockMovement(productId, movementType, qty, stockBefore, referenceId, createdBy, notes = '') {
  const sign = MOVEMENT_SIGN[movementType] ?? 1
  const quantity = sign * qty
  return {
    id: uuidv4(),
    productId,
    movementType,
    quantity,
    stockBefore,
    stockAfter: stockBefore + quantity,
    referenceId,
    notes,
    createdBy,
    createdAt: new Date().toISOString(),
  }
}

export function validateStockReduction(currentStock, qty, allowMinus) {
  if (allowMinus) return true
  return currentStock >= qty
}
