import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import redis from '../redis';

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return next(); // Continue without user
    }

    try {
        // Verify token signature first
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        const tenantId = (decoded as any).tenant_id;

        if (!tenantId) {
            return res.status(401).json({ error: "Missing tenant ID in token" });
        }

        // Check if token is valid in Redis
        const redisKey = `session:${tenantId}:${token}`;
        const sessionData = await redis.get(redisKey);

        if (!sessionData) {
            return res.status(401).json({ error: "Invalid or expired session" });
        }

        // Attach user and tenant to request
        (req as any).user = decoded;
        (req as any).tenantId = tenantId;
        
        // Refresh TTL on valid access
        await redis.expire(redisKey, parseInt(process.env.SESSION_TTL || '3600', 10));
        
        next();
    } catch (error) {
        console.error("Authentication failed:", error);
        return res.status(401).json({ error: "Invalid token" });
    }
};

// Session invalidation endpoint
// Store token in Redis with tenant isolation
export const storeSession = async (token: string, userId: string, tenantId: string) => {
    const redisKey = `session:${tenantId}:${token}`;
    const ttl = parseInt(process.env.SESSION_TTL || '3600', 10); // default 1 hour
    await redis.setex(redisKey, ttl, userId);
};

export const invalidateSession = async (req: Request, res: Response) => {
    const token = req.headers.authorization?.split(' ')[1];
    const tenantId = (req as any).tenantId;

    if (!token || !tenantId) {
        return res.status(400).json({ error: "Missing token or tenant ID" });
    }

    try {
        const redisKey = `session:${tenantId}:${token}`;
        await redis.del(redisKey);
        res.status(200).json({ message: "Session invalidated successfully" });
    } catch (error) {
        console.error("Session invalidation failed:", error);
        res.status(500).json({ error: "Failed to invalidate session" });
    }
};

// Implement refresh token rotation
export const rotateRefreshToken = async (oldRefreshToken: string, newRefreshToken: string, userId: string, tenantId: string) => {
    const oldKey = `refresh:${tenantId}:${oldRefreshToken}`;
    const newKey = `refresh:${tenantId}:${newRefreshToken}`;
    const ttl = parseInt(process.env.REFRESH_TTL || '2592000', 10); // default 30 days

    try {
        // Atomically create new token and delete old one
        const multi = redis.multi();
        multi.setex(newKey, ttl, userId);
        multi.del(oldKey);
        await multi.exec();
    } catch (error) {
        console.error("Refresh token rotation failed:", error);
        throw new Error("Failed to rotate refresh token");
    }
};