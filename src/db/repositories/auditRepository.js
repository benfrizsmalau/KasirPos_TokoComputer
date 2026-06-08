import { db } from '../localDb.js'
import { v4 as uuidv4 } from 'uuid'

export const auditRepository = {
  async log({ userId, action, entity, entityId, before = null, after = null }) {
    await db.audit_logs.add({
      id: uuidv4(),
      userId,
      action,
      entity,
      entityId: entityId || null,
      before,
      after,
      createdAt: new Date().toISOString(),
    })
  },
  async findAll() {
    return db.audit_logs.orderBy('createdAt').reverse().toArray()
  },
}
