import jwt from 'jsonwebtoken';
import httpStatus from 'http-status';
import ApiError from '../errors/ApiError';
import dayjs, { Dayjs } from 'dayjs';
import { IUser, IUserDoc } from '../user/user.interfaces';
import { userService } from '../user';
import mongoose from 'mongoose';
import config from '../../config/config';

/**
 * Generate JWT token
 * @param {mongoose.Types.ObjectId | string} referenceId
 * @param {Dayjs} expires
 * @param {string} secret
 * @returns {string}
 */
export const generateToken = (
  referenceId: mongoose.Types.ObjectId | string,
  expires: Dayjs,
  secret: string = config.jwt.secret
): string => {
  const payload = {
    sub: referenceId,
    iat: dayjs().unix(),
    exp: expires.unix(),
  };
  return jwt.sign(payload, secret);
};

/**
 * Login user
 * @param {string} email
 * @param {string} password
 * @returns {Promise<IUserDoc>}
 */
export const login = async (email: string, password: string): Promise<IUserDoc> => {
  const user = await userService.findUser({ email });
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect email or password');
  }
  const token = generateToken(
    user._id,
    dayjs().add(config.jwt.accessExpirationMinutes, 'minutes'),
  );

  user.set('token', token, { strict: false });
  return user;
};

/**
  * Register a new user
  * @param {Partial<IUser>} user
  * @returns {Promise<IUserDoc>}
  */
export const register = async (user: Partial<IUser>): Promise<IUserDoc> => {
  return await userService.createUser(user);
};