import { Request, Response } from 'express';
import httpStatus from 'http-status';
import ApiError from '../errors/ApiError';
import { IOptions } from '../paginate/paginate';
import { pick } from '../utils';
import catchAsync from '../utils/catchAsync';
import * as roleService from './role.service';
import { userService } from '../user';

export const createRole = catchAsync(async (req: Request, res: Response) => {
  const role = await roleService.createRole(req.body);
  res.status(httpStatus.CREATED).send(role);
});

export const updateRole = catchAsync(async (req: Request, res: Response) => {
  const role = await roleService.updateRole(req.params?.id as string, req.body);
  res.send(role);
});

export const getRole = catchAsync(async (req: Request, res: Response) => {
  const role = await roleService.getRole(req.params?.id as string);
  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }
  res.send(role);
});

export const getAllRolesPagination = catchAsync(async (req: Request, res: Response) => {
  const filter = pick(req.query, ['name']);
  const options: IOptions = pick(req.query, ['sortBy', 'limit', 'page', 'projectBy']);
  const result = await roleService.queryRolesWithPagination(filter, options);
  res.send(result);
});

export const deleteRole = catchAsync(async (req: Request, res: Response) => {
  const id = req.params?.id as string;
  const users = await userService.countUserByRole(id);
  if (users > 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'This role is used by users, you cannot delete it');
  }

  await roleService.deleteRole(id, req.user?._id);
  res.status(httpStatus.NO_CONTENT).send();
});
