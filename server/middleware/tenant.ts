import { Request, Response, NextFunction } from "express";
import { sql } from "drizzle-orm";
import type { DbClient } from "../db";

export class TenantMiddleware {
    constructor(private db: DbClient) {}

    async handle(req: Request, res: Response, next: NextFunction) {
        const tenantId = (req as any).user?.tenantId;

        try {
            if (tenantId) {
                await this.db.execute(sql`SET app.tenant_id = ${tenantId}`);
            }
            next();
        } catch (error) {
            console.error("Error setting tenant context:", error);
            res.status(500).json({ error: "Failed to set tenant context" });
        }
    }
}