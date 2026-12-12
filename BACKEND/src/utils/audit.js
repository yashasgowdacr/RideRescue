import AuditLog from "../models/AuditLog.js";

export function recordAudit({ req, actor = null, action, resource, resourceId = null, metadata = {} }) {
  return AuditLog.create({ actor, action, resource, resourceId, metadata, ipAddress: req.ip }).catch((error) => {
    console.error("Audit log failed:", error.message);
  });
}
