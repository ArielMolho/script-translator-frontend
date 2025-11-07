import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
  beforeAll,
  afterAll,
} from '@jest/globals';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

// Mock Prisma client singleton
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

jest.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}));

// Mock bcryptjs
jest.mock('bcryptjs', () => ({
  hash: jest.fn((password: string) => Promise.resolve(`hashed_${password}`)),
}));

// Mock NextResponse
jest.mock('next/server', () => ({
  NextResponse: {
    json: jest.fn((data, options: { status: number }) => ({
      json: () => Promise.resolve(data),
      status: options?.status || 200,
    })),
  },
}));

const { POST } = require('@/app/api/register/route');

describe('Register API', () => {
  let originalEnv: NodeJS.ProcessEnv;

  beforeAll(() => {
    originalEnv = process.env;
    process.env = {
      ...originalEnv,
      AUTH_REGISTRATION_DOMAIN: 'globaltask.net',
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  afterEach(() => {
    jest.clearAllMocks();
    mockPrisma.user.findUnique.mockReset();
    mockPrisma.user.create.mockReset();
  });

  it('should register a new user successfully', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.user.create as jest.Mock).mockResolvedValue({
      id: '1',
      email: 'test@globaltask.net',
      password: 'hashed_password',
    });

    const mockRequest = {
      json: () =>
        Promise.resolve({
          email: 'test@globaltask.net',
          password: 'password123',
        }),
    } as NextRequest;

    const response = await POST(mockRequest);
    const responseJson = await response.json();

    expect(response.status).toBe(201);
    expect(responseJson.message).toBe('User registered successfully');
    expect(responseJson.user).toEqual({
      id: '1',
      email: 'test@globaltask.net',
    });
    expect(responseJson.user?.password).toBeUndefined();
    expect(mockPrisma.user.create).toHaveBeenCalledWith({
      data: {
        email: 'test@globaltask.net',
        password: 'hashed_password123',
      },
    });
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@globaltask.net' },
    });
  });

  it('should return 400 if email or password are missing', async () => {
    const mockRequest = {
      json: () => Promise.resolve({ email: 'test@globaltask.net' }),
    } as NextRequest;

    const response = await POST(mockRequest);
    const responseJson = await response.json();

    expect(response.status).toBe(400);
    expect(responseJson.message).toBe('Email and password are required');
  });

  it('should return 403 if email domain is not allowed', async () => {
    const mockRequest = {
      json: () =>
        Promise.resolve({ email: 'test@example.com', password: 'password123' }),
    } as NextRequest;

    const response = await POST(mockRequest);
    const responseJson = await response.json();

    expect(response.status).toBe(403);
    expect(responseJson.message).toBe(
      'You are not authorized to register for this platform.'
    );
  });

  it('should return 409 if user with email already exists', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: '1',
      email: 'test@globaltask.net',
      password: 'hashed_password',
    });

    const mockRequest = {
      json: () =>
        Promise.resolve({
          email: 'test@globaltask.net',
          password: 'password123',
        }),
    } as NextRequest;

    const response = await POST(mockRequest);
    const responseJson = await response.json();

    expect(response.status).toBe(409);
    expect(responseJson.message).toBe('User with this email already exists');
  });

  it('should return 500 for internal server errors', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockRejectedValue(
      new Error('Database error')
    );

    const mockRequest = {
      json: () =>
        Promise.resolve({
          email: 'test@globaltask.net',
          password: 'password123',
        }),
    } as NextRequest;

    const response = await POST(mockRequest);
    const responseJson = await response.json();

    expect(response.status).toBe(500);
    expect(responseJson.message).toBe('Internal server error');
  });
});
