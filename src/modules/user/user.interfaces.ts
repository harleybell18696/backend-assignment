import mongoose, { Document, Model, PopulatedDoc } from 'mongoose';
import { QueryResult } from '../paginate/paginate';
import { IRole } from '../role/role.interfaces';

export interface IUser {
  firstName: string;
  lastName: string;
  email: string;
  role: PopulatedDoc<IRole & Document> | mongoose.Types.ObjectId | string;
  phonePrefix?: string;
  phone?: string;
  password: string;
  deletedBy?: PopulatedDoc<IUser & Document> | mongoose.Types.ObjectId | string;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserDoc extends IUser, Document {
  isPasswordMatch(password: string): Promise<boolean>;
}

export interface IUserModel extends Model<IUserDoc> {
  isEmailTaken(email: string, excludeUserId?: mongoose.Types.ObjectId | string): Promise<boolean>;
  isPhoneTaken(phone: string, excludeUserId?: mongoose.Types.ObjectId | string): Promise<boolean>;
  paginate(filter: Record<string, any>, options: Record<string, any>): Promise<QueryResult>;
}