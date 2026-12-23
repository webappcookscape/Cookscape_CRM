import prisma from '../lib/prisma.js';
import { asyncHandler, apiResponse } from '../utils/apiUtils.js';
import bcrypt from 'bcryptjs';

const SAFE_USER_SELECT = {
  id: true,
  username: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  status: true,
  avatar: true,
  showroomId: true,
  signaturePhotoId: true,
  businessHeadId: true,
  createdAt: true,
  updatedAt: true,
  showroom: true,
  signaturePhoto: true,
  businessHead: { select: { id: true, fullName: true, role: true } },
};

export const getUsers = asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({
    select: SAFE_USER_SELECT,
    orderBy: { createdAt: 'desc' },
  });
  apiResponse.success(res, users);
});

export const createUser = asyncHandler(async (req, res) => {
  const { username, fullName, email, phone, role, showroomId, signaturePhotoId, businessHeadId, status, password } = req.body;
  
  if (!username || !email || !fullName) {
    return apiResponse.error(res, 'Username, Email, and Full Name are required', 400);
  }

  // Sanitize empty strings to null for optional relations
  const data: any = {
    username: String(username),
    fullName: String(fullName),
    email: String(email),
    phone: phone ? String(phone) : null,
    role: role || 'CRE',
    status: status !== undefined ? Boolean(status) : true,
    showroomId: showroomId && showroomId !== '' ? String(showroomId) : null,
    signaturePhotoId: signaturePhotoId && signaturePhotoId !== '' ? String(signaturePhotoId) : null,
    businessHeadId: businessHeadId && businessHeadId !== '' ? String(businessHeadId) : null,
  };

  if (password) {
    data.password = await bcrypt.hash(password, 10);
  } else {
    // Default fallback if frontend doesn't provide one
    data.password = await bcrypt.hash('Welcome@123', 10);
  }

  try {
    const user = await prisma.user.create({
      data,
      select: SAFE_USER_SELECT,
    });
    apiResponse.success(res, user, 'User created successfully', 201);
  } catch (error: any) {
    console.error('❌ Prisma Create User Error:', error.code || error.message);
    if (error.code === 'P2002') {
      return apiResponse.error(res, 'Username or Email already exists', 400);
    }
    return apiResponse.error(res, error.message || 'Failed to create user', 500, error);
  }
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const allowedFields = ['username', 'fullName', 'email', 'phone', 'role', 'showroomId', 'signaturePhotoId', 'businessHeadId', 'status', 'password'];
  
  const updateData: any = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (['showroomId', 'signaturePhotoId', 'businessHeadId'].includes(field) && req.body[field] === '') {
        updateData[field] = null;
      } else if (field === 'password' && req.body[field]) {
        updateData[field] = await bcrypt.hash(req.body[field], 10);
      } else if (field === 'password' && !req.body[field]) {
        continue;
      } else {
        updateData[field] = req.body[field];
      }
    }
  }

  try {
    const updated = await prisma.user.update({
      where: { id: String(id) },
      data: updateData,
      select: SAFE_USER_SELECT,
    });
    apiResponse.success(res, updated, 'User updated successfully');
  } catch (error: any) {
    console.error('❌ Prisma Update User Error:', error.code || error.message);
    if (error.code === 'P2002') {
      return apiResponse.error(res, 'Username or Email already exists', 400);
    }
    return apiResponse.error(res, error.message || 'Failed to update user', 500, error);
  }
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await prisma.user.delete({ where: { id: String(id) } });
  apiResponse.success(res, null, 'User deleted successfully', 204);
});
