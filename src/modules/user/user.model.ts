import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import validator from 'validator';
import paginate from '../paginate/paginate';
import toJSON from '../toJSON/toJSON';
import { IUserDoc, IUserModel } from './user.interfaces';
import { DEFAULT_COUNTRY_CODE } from '../utils/constants/variable';

const userSchema = new mongoose.Schema<IUserDoc, IUserModel>(
  {
    firstName: {
      type: String,
      required: false,
      trim: true,
    },
    lastName: {
      type: String,
      required: false,
      trim: true,
    },
    email: {
      type: String,
      required: false,
      unique: true,
      trim: true,
      lowercase: true,
      null: true,
      validate(value: string) {
        if (!validator.isEmail(value)) {
          throw new Error('Invalid email');
        }
      },
    },
    role: {
      type: mongoose.Types.ObjectId,
      ref: 'Role',
      required: true,
    },
    password: {
      type: String,
      trim: true,
      required: true,
      minlength: 8,
      validate(value: string) {
        if (!value.match(/\d/) || !value.match(/[a-zA-Z]/)) {
          throw new Error('Password must contain at least one letter and one number');
        }
      },
      private: true,
    },
    phonePrefix: {
      type: String,
      required: false,
      default: DEFAULT_COUNTRY_CODE,
    },
    phone: {
      type: String,
      unique: true,
      trim: true,
      null: true,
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
userSchema.plugin(toJSON);
userSchema.plugin(paginate as any);

/**
 * Check if email is taken
 * @param {string} email - The user's email
 * @param {ObjectId} [excludeUserId] - The id of the user to be excluded
 * @returns {Promise<boolean>}
 */
userSchema.static(
  'isEmailTaken',
  async function (email: string, excludeUserId?: mongoose.Types.ObjectId | string): Promise<boolean> {
    const filter: any = { email };
    if (excludeUserId) {
      filter._id = { $ne: excludeUserId };
    }
    const user = await this.findOne(filter);
    return !!user;
  }
);

/**
 * Check if phone is taken
 * @param {string} phone - The user's phone
 * @param {ObjectId} [excludeUserId] - The id of the user to be excluded
 * @returns {Promise<boolean>}
 */
userSchema.static(
  'isPhoneTaken',
  async function (
    phone: string,
    excludeUserId?: mongoose.Types.ObjectId | string
  ): Promise<boolean> {
    const filter: any = { phone };
    if (excludeUserId) {
      filter._id = { $ne: excludeUserId };
    }
    const user = await this.findOne(filter);
    return !!user;
  }
);

/**
 * Check if password matches the user's password
 * @param {string} password
 * @returns {Promise<boolean>}
 */
userSchema.method('isPasswordMatch', async function (password: string): Promise<boolean> {
  const user = this;
  return bcrypt.compare(password, user.password);
});

userSchema.pre('save', async function () {
  const user = this;
  if (user.isModified('password')) {
    user.password = await bcrypt.hash(user.password, 8);
  }
});

const User = mongoose.model<IUserDoc, IUserModel>('User', userSchema);

export default User;
