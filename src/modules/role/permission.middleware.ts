import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import RoutesType from './role.enum';
import { getUserPermissionByUser } from './role.service';

interface ValidatePermissionParams {
  routeType: RoutesType;
  permissionType: number[];
}

const validatePermission =
  ({ routeType, permissionType }: ValidatePermissionParams) =>
    async (req: Request, res: Response, next: NextFunction) => {
      const role = req.user.role;
      if (!role || !await getUserPermissionByUser(role.toString(), routeType, permissionType)) {
        return res.status(httpStatus.UNAUTHORIZED).send({
          message: 'You do not have permission to access this endpoint.',
        });
      }
      next();
    };

export default validatePermission;