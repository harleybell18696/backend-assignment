import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import Joi from 'joi';
import { objectId } from '../validate/custom.validation';
import { ApiError } from '../errors';

const updateUserBody: Record<string, Joi.Schema> = {
  email: Joi.string().email(),
  firstName: Joi.string(),
  lastName: Joi.string(),
  phoneCode: Joi.string(),
  phone: Joi.string(),
};

export const updateUser = {
  params: Joi.object().keys({
    id: Joi.required().custom(objectId),
  }),
  body: Joi.object().keys(updateUserBody).min(1),
};

export const getUsers = {
  query: Joi.object().keys({
    search: Joi.string().allow(''),
    sortBy: Joi.string(),
    projectBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

export const getUser = {
  params: Joi.object().keys({
    id: Joi.string().custom(objectId),
  }),
};

export const deleteUser = {
  params: Joi.object().keys({
    id: Joi.string().custom(objectId),
  }),
};

export const validateUserDelete = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { user } = req;

  if (id === user._id.toString()) {
    return next(new ApiError(httpStatus.BAD_REQUEST, 'You cannot delete your own account'));
  }

  return next();
};
