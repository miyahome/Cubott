import { Request, Response } from 'express';
import { authenticate, storeSession, rotateRefreshToken, invalidateSession } from './auth';
import redis from '../redis';
import jwt from 'jsonwebtoken';

jest.mock('../redis');
jest.mock('jsonwebtoken');

interface CustomRequest extends Request {
  tenantId?: string;
  user?: any;
}

const mockRequest = (headers: any = {}, body: any = {}, tenantId?: string, user?: any) => ({
  headers,
  body,
  tenantId,
  user,
} as CustomRequest);

const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockNext = jest.fn();

describe('Authentication Middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test_secret';
  });

  describe('authenticate', () => {
    it('should allow requests without token', async () => {
      const req = mockRequest();
      const res = mockResponse();
      
      await authenticate(req, res, mockNext);
      
      expect(mockNext).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject invalid token signature', async () => {
      const req = mockRequest({ authorization: 'Bearer invalid_token' });
      const res = mockResponse();
      
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });
      
      await authenticate(req, res, mockNext);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid token' });
    });

    it('should reject token missing tenant_id', async () => {
      const req = mockRequest({ authorization: 'Bearer valid_token' });
      const res = mockResponse();
      
      (jwt.verify as jest.Mock).mockReturnValue({});
      
      await authenticate(req, res, mockNext);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Missing tenant ID in token' });
    });

    it('should reject token not in Redis', async () => {
      const req = mockRequest({ authorization: 'Bearer valid_token' });
      const res = mockResponse();
      
      (jwt.verify as jest.Mock).mockReturnValue({ tenant_id: 'tenant1' });
      (redis.get as jest.Mock).mockResolvedValue(null);
      
      await authenticate(req, res, mockNext);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid or expired session' });
    });

    it('should attach user and tenant for valid token', async () => {
      const req = mockRequest({ authorization: 'Bearer valid_token' });
      const res = mockResponse();
      const decoded = { tenant_id: 'tenant1', user_id: 'user1' };
      
      (jwt.verify as jest.Mock).mockReturnValue(decoded);
      (redis.get as jest.Mock).mockResolvedValue('session_data');
      (redis.expire as jest.Mock).mockResolvedValue(1);
      
      await authenticate(req, res, mockNext);
      
      expect(req).toHaveProperty('user', decoded);
      expect(req).toHaveProperty('tenantId', 'tenant1');
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('storeSession', () => {
    it('should store session in Redis with TTL', async () => {
      await storeSession('token1', 'user1', 'tenant1');
      
      expect(redis.setex).toHaveBeenCalledWith(
        'session:tenant1:token1',
        3600,
        'user1'
      );
    });
  });

  describe('rotateRefreshToken', () => {
    it('should rotate refresh tokens atomically', async () => {
      await rotateRefreshToken('old_token', 'new_token', 'user1', 'tenant1');
      
      expect(redis.multi).toHaveBeenCalled();
      expect(redis.setex).toHaveBeenCalledWith(
        'refresh:tenant1:new_token',
        2592000,
        'user1'
      );
      expect(redis.del).toHaveBeenCalledWith('refresh:tenant1:old_token');
    });
  });

  describe('invalidateSession', () => {
    it('should delete session from Redis', async () => {
      const req = mockRequest({ authorization: 'Bearer token1' }, {}, 'tenant1');
      const res = mockResponse();
      
      await invalidateSession(req as Request, res);
      
      expect(redis.del).toHaveBeenCalledWith('session:tenant1:token1');
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should handle missing token or tenant', async () => {
      const req = mockRequest();
      const res = mockResponse();
      
      await invalidateSession(req, res);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Missing token or tenant ID' });
    });
  });
});