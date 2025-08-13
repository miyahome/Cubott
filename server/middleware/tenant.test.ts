import { Request, Response } from "express";
import { TenantMiddleware } from "./tenant";
import { sql } from "drizzle-orm";
import { jest, describe, it, expect, beforeEach } from "@jest/globals";

// Extend Request type to include user
interface AuthenticatedRequest extends Request {
  user?: { tenantId: string };
}

describe("TenantMiddleware", () => {
  let req: Partial<AuthenticatedRequest>;
  let res: Partial<Response>;
  let next: jest.Mock;
  let dbMock: { execute: jest.Mock };
  let middleware: TenantMiddleware;

  beforeEach(() => {
    req = {
      user: undefined
    };
    res = {
      status: jest.fn().mockReturnThis() as any,
      json: jest.fn() as any,
    };
    next = jest.fn();
    dbMock = { execute: jest.fn() };
    middleware = new TenantMiddleware(dbMock as any);
  });

  it("should set tenant context when tenantId is present", async () => {
    // Mock user with tenantId
    req.user = { tenantId: "tenant123" };

    await middleware.handle(req as AuthenticatedRequest, res as Response, next);

    expect(dbMock.execute).toHaveBeenCalledWith(sql`SET app.tenant_id = ${'tenant123'}`);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should not set tenant context when tenantId is missing", async () => {
    // No user or tenantId
    await middleware.handle(req as AuthenticatedRequest, res as Response, next);

    expect(dbMock.execute).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should handle database errors", async () => {
    req.user = { tenantId: "tenant123" };
    dbMock.execute.mockRejectedValue(new Error("DB error") as never);

    await middleware.handle(req as AuthenticatedRequest, res as Response, next);

    expect(dbMock.execute).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Failed to set tenant context" });
    expect(next).not.toHaveBeenCalled();
  });
});