import mongoose from 'mongoose';
import { paginate } from '../paginate';
import toJSON from '../toJSON/toJSON';
import { IRoleDoc, IRoleModel } from './role.interfaces';
import permissionsTypes from './permissions.types';
import RoutesType from './role.enum';
import { permissionTypes } from '.';

const PermissionsSchema = new mongoose.Schema({
  [RoutesType.USERS]: {
    type: Number,
    enum: Object.values(permissionTypes),
    default: permissionTypes.NOTHING,
  },
  [RoutesType.ROLES]: {
    type: Number,
    enum: Object.values(permissionTypes),
    default: permissionTypes.NOTHING,
  },
}, {
  _id: false,
});

const roleSchema = new mongoose.Schema<IRoleDoc, IRoleModel>(
  {
    name: {
      type: String,
      required: true,
      index: true,
      unique: true,
      trim: true,
    },
    permissions: {
      type: PermissionsSchema,
      default: {
        [RoutesType.USERS]: permissionsTypes.READ,
      },
    },
    deletedBy: {
      type: mongoose.Types.ObjectId,
      ref: 'User',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
roleSchema.plugin(toJSON);
roleSchema.plugin(paginate as any);

/**
 * Check if role is taken
 * @param {string} role - The role
 * @param {mongoose.Types.ObjectId | string} [excludeRoleId] - The id of the role to be excluded
 * @returns {Promise<boolean>}
 */
roleSchema.static('isRoleTaken', async function (name: string, excludeRoleId?: mongoose.Types.ObjectId | string): Promise<boolean> {
  const filter: any = { name };
  if (excludeRoleId) {
    filter._id = { $ne: excludeRoleId };
  }
  const role = await this.findOne(filter);
  return !!role;
});

const Role = mongoose.model<IRoleDoc, IRoleModel>('Role', roleSchema);

export default Role;
