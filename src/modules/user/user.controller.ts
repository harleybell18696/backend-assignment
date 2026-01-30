import { Request, Response } from 'express';
import httpStatus from 'http-status';
import ApiError from '../errors/ApiError';
import { IOptions } from '../paginate/paginate';
import catchAsync from '../utils/catchAsync';
import pick from '../utils/pick';
import { QueryFilter } from "mongoose";
import * as userService from './user.service';
import { IUser } from './user.interfaces';

const getFilter = (req: Request) => {
  const search = req.query.search as string;
  const filter: QueryFilter<IUser> = {
    isDeleted: false,
  };
  if (search) {
    filter.$or = [
      { firstname: { $regex: search, $options: 'i' } },
      { lastname: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }
  return filter;
};

export const getUsersWithPagination = catchAsync(async (req: Request, res: Response) => {
  const filter = getFilter(req);
  const options: IOptions = pick(req.query, ['sortBy', 'limit', 'page', 'projectBy', 'populate']);
  const result = await userService.queryUsersWithPagination(filter, options);
  res.send(result);
});

export const getUser = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.params?.id as string);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  res.send(user);
});

export const updateUser = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.updateUser(req.params?.id as string, req.body);
  res.send(user);
});

export const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user._id;
  await userService.deleteUser(req.params?.id as string, userId);
  res.status(httpStatus.NO_CONTENT).send();
});
