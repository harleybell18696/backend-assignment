import Joi from 'joi';
import { objectId } from '../validate/custom.validation';
import RoutesType from './role.enum';
import permissionsTypes from './permissions.types';

const permissionValues = Object.values(permissionsTypes).filter((v) => typeof v === 'number') as number[];

const roleBody: Record<string, Joi.Schema> = {
  role: Joi.string().required(),
  permissions: Joi.object({
    [RoutesType.USERS]: Joi.number().valid(...permissionValues),
    [RoutesType.ROLES]: Joi.number().valid(...permissionValues),
  }).required(),
};

export const createRole = {
  body: Joi.object().keys(roleBody),
};

export const updateRole = {
  params: Joi.object().keys({
    id: Joi.required().custom(objectId),
  }),
  body: Joi.object().keys(roleBody).min(1),
};

export const getRole = {
  params: Joi.object().keys({
    id: Joi.string().custom(objectId),
  }),
};

export const getRoles = {
  query: Joi.object().keys({
    search: Joi.string().allow(''),
    sortBy: Joi.string(),
    projectBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

export const deleteRole = {
  params: Joi.object().keys({
    id: Joi.string().custom(objectId),
  }),
};
