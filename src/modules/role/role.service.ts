import httpStatus from 'http-status';
import { ApiError } from '../errors';
import { IOptions, QueryResult } from '../paginate/paginate';
import { getAccessCode } from '../utils';
import permissionTypes from './permissions.types';
import { IRole, IRoleDoc } from './role.interfaces';
import Role from './role.model';
import mongoose from 'mongoose';
import toJSON from '../toJSON/toJSON';

/**
 * create user role
 * @param {Partial<IRole>} payload
 * @returns {Promise<IRoleDoc>}
 */
export const createRole = async (payload: Partial<IRole>): Promise<IRoleDoc> => {
  if (await Role.isRoleTaken(payload.name as string)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Role already taken');
  }
  const role = await Role.create(payload);
  return role;
};

/**
 * Update role by id
 * @param {string} roleId
 * @param {Partial<IRole>} roleBody
 * @returns {Promise<IRoleDoc | null>}
 */
export const updateRole = async (
  roleId: string,
  roleBody: Partial<IRole>
): Promise<IRoleDoc | null> => {
  const role = await getRole(roleId);

  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }

  if (roleBody.name && (await Role.isRoleTaken(roleBody.name, roleId))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Role already taken');
  }

  Object.assign(role, roleBody);
  await role.save();
  return role;
};

/**
 * Get role by id
 * @param {string} id
 * @returns {Promise<IRoleDoc | null>}
 */
export const getRole = async (id: string): Promise<IRoleDoc | null> => Role.findOne({ _id: id }).lean();

/**
 * Get user role by id and return permission
 * @param {string} id
 * @param {String} componentType
 * @param {array} permissionType
 * @returns {Promise<IRoleDoc | null>}
 */
export const getUserPermissionByUser = async (
  roleId: string,
  componentType: string,
  permissionType: number[]
): Promise<boolean | null> => {
  if (permissionType.length) {
    const roleData = await getRole(roleId);
    const permissions: Record<string, number> = roleData?.permissions
      ? (roleData.permissions as Record<string, number>)
      : {};
    const getUserAccessCode = getAccessCode(permissions, componentType);
    if (permissionType.includes(permissionTypes.READ)) {
      return (
        getUserAccessCode === permissionTypes.READ ||
        getUserAccessCode === permissionTypes.READWRITE
      );
    }
    return permissionType.includes(getUserAccessCode);
  }
  return false;
};

/**
 * Query for roles with pagination
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
export const queryRolesWithPagination = async (filter: Record<string, any>, options: IOptions): Promise<QueryResult> => {
  const roles = await Role.paginate(filter, options);
  return roles;
};

/**
/**
 * Delete role by id
 * @param {string} id
 * @param {string | mongoose.Types.ObjectId} userId
 * @returns {Promise<IRoleDoc | null>}
 *
 */
export const deleteRole = async (id: string, userId: string | mongoose.Types.ObjectId): Promise<IRoleDoc | null> => {
  const role = await getRole(id);

  if (!role) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Role not found');
  }

  if (role.isDeleted) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Role already deleted');
  }

  role.isDeleted = true;
  role.deletedBy = userId;
  await role.save();
  return role;
};

/**
 * Find role by filter
 * @param {Record<string, any>} filter
 * @returns {Promise<IRoleDoc | null>}
 */
export const findRole = async (filter: Record<string, any>): Promise<IRoleDoc | null> => {
  return await Role.findOne(filter);
}