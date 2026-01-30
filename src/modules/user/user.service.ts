import httpStatus from 'http-status';
import ApiError from '../errors/ApiError';
import { IOptions, QueryResult } from '../paginate/paginate';
import { IUser, IUserDoc } from './user.interfaces';
import User from './user.model';
import mongoose from 'mongoose';
import { roleService } from '../role';

/**
 * Create a user
 * @param {Partial<IUser>} userBody
 * @returns {Promise<IUserDoc>}
 */
export const createUser = async (userBody: Partial<IUser>): Promise<IUserDoc> => {
  if (userBody.email && (await User.isEmailTaken(userBody.email))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  if (userBody.phone && (await User.isPhoneTaken(userBody.phone))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Phone already taken');
  }

  const role = await roleService.findRole({ isDeleted: false });
  if (!role) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Default role not found');
  }

  userBody.role = role._id;
  const user = new User(userBody);
  await user.save();
  return user;
};

/**
 * Update user
 * @param {string} userId
 * @param {Partial<IUser>} userBody
 * @returns {Promise<IUserDoc | null>}
 */
export const updateUser = async (
  userId: string,
  userBody: Partial<IUser>
): Promise<IUserDoc | null> => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  if (userBody.email && (await User.isEmailTaken(userBody.email, userId))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  Object.assign(user, userBody);
  await user.save();
  return user;
};

/**
 * Query for users with pagination
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryUsersWithPagination = async (filter: Record<string, any>, options: IOptions): Promise<QueryResult> => {
  const users = await User.paginate(filter, options);
  return users;
};

/**
 * Get user by id
 * @param {string} id
 * @returns {Promise<IUserDoc | null>}
 */
export const getUserById = async (id: string): Promise<IUserDoc | null> =>
  User.findById(id);


/**
 * Delete user by id
 * @param {string} id
 * @param {string | mongoose.Types.ObjectId} userId
 * @returns {Promise<IUserDoc | null>}
 */
export const deleteUser = async (
  id: string,
  userId: string | mongoose.Types.ObjectId
): Promise<IUserDoc | null> => {
  const user = await getUserById(id);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  if (user.isDeleted) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User already deleted');
  }
  user.isDeleted = true;
  user.deletedBy = userId;
  await user.save();
  return user;
};

/**
 * Find a user by filter
 * @param {Record<string, any>} filter
 * @returns {Promise<IUserDoc | null>}
 */
export const findUser = async (filter: Record<string, any>): Promise<IUserDoc | null> =>
  User.findOne(filter);

/**
 * Count users by role
 * @param {string} roleId
 * @returns {Promise<number>}
 */
export const countUserByRole = async (roleId: string): Promise<number> => {
  return User.countDocuments({ role: roleId, isDeleted: false });
}