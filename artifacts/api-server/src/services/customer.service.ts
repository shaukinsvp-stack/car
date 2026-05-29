import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { Prisma } from '@prisma/client';

export const getAllCustomers = async (params: {
  search?: string; blacklisted?: boolean;
  sortBy?: 'createdAt' | 'fullName'; sortOrder?: 'asc' | 'desc';
  page?: number; pageSize?: number;
} = {}) => {
  const { search, blacklisted, sortBy = 'createdAt', sortOrder = 'desc', page = 1, pageSize = 20 } = params;
  const where: Prisma.CustomerWhereInput = {
    deletedAt: null,
    ...(blacklisted !== undefined ? { blacklisted } : {}),
    ...(search ? {
      OR: [
        { fullName: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
        { licenseNumber: { contains: search, mode: 'insensitive' } },
      ],
    } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true, fullName: true, mobile: true, whatsapp: true, email: true,
        address: true, licenseNumber: true, licenseExpiry: true, aadhaarNumber: true,
        emergencyContact: true, notes: true, blacklisted: true, blacklistReason: true,
        emailVerifiedAt: true, mobileVerifiedAt: true, createdAt: true,
      },
    }),
    prisma.customer.count({ where }),
  ]);
  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
};

export const getCustomerById = async (id: string) => {
  const customer = await prisma.customer.findFirst({
    where: { id, deletedAt: null },
    include: {
      bookings: { where: { deletedAt: null }, take: 10, orderBy: { createdAt: 'desc' }, include: { car: { select: { carName: true, brand: true } } } },
      documents: { where: { deletedAt: null }, orderBy: { createdAt: 'desc' } },
    },
  });
  if (!customer) throw new AppError(404, 'Customer not found');
  const { password: _, ...safe } = customer;
  return safe;
};

export const createCustomer = async (data: {
  fullName: string; mobile: string; whatsapp?: string; email?: string; address?: string;
  licenseNumber: string; licenseExpiry?: Date; aadhaarNumber?: string;
  emergencyContact?: string; notes?: string; blacklisted?: boolean; blacklistReason?: string;
}) => {
  const hashed = await bcrypt.hash(Math.random().toString(36), 10);
  return prisma.customer.create({
    data: { ...data, password: hashed },
    select: {
      id: true, fullName: true, mobile: true, email: true, licenseNumber: true,
      blacklisted: true, createdAt: true,
    },
  });
};

export const updateCustomer = async (id: string, data: Partial<{
  fullName: string; mobile: string; whatsapp: string; email: string; address: string;
  licenseNumber: string; licenseExpiry: Date; aadhaarNumber: string;
  emergencyContact: string; notes: string; blacklisted: boolean; blacklistReason: string;
}>) => {
  const customer = await prisma.customer.findFirst({ where: { id, deletedAt: null } });
  if (!customer) throw new AppError(404, 'Customer not found');
  return prisma.customer.update({ where: { id }, data });
};

export const deleteCustomer = async (id: string) => {
  const customer = await prisma.customer.findFirst({ where: { id, deletedAt: null } });
  if (!customer) throw new AppError(404, 'Customer not found');
  return prisma.customer.update({ where: { id }, data: { deletedAt: new Date() } });
};
