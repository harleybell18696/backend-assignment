import mongoose, { Document, Model, PopulatedDoc } from 'mongoose';
import { QueryResult } from '../paginate/paginate';
import { IUser } from '../user/user.interfaces';

export interface IRole {
  name: string;
  permissions: object;
  deletedBy?: PopulatedDoc<IUser & Document> | mongoose.Types.ObjectId | string;
  isDeleted: boolean;
}

export interface IRoleDoc extends IRole, Document { }

export interface IRoleModel extends Model<IRoleDoc> {
  isRoleTaken(name: string, excludeRoleId?: mongoose.Types.ObjectId | string): Promise<boolean>;
  paginate(filter: Record<string, any>, options: Record<string, any>): Promise<QueryResult>;
}