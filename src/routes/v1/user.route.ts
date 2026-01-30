import express, { Router } from 'express';
import { auth } from '../../modules/auth';
import permissionsTypes from '../../modules/role/permissions.types';
import RoutesType from '../../modules/role/role.enum';
import { userController, userValidation } from '../../modules/user';
import { validate } from '../../modules/validate';
import validatePermission from '../../modules/role/permission.middleware';

const router: Router = express.Router();


router
  .route('/list')
  .get(
    auth(),
    validatePermission({ routeType: RoutesType.USERS, permissionType: [permissionsTypes.READ] }),
    validate(userValidation.getUsers),
    userController.getUsersWithPagination
  );

router
  .route('/:id')
  .get(
    auth(),
    validatePermission({ routeType: RoutesType.USERS, permissionType: [permissionsTypes.READ] }),
    validate(userValidation.getUser),
    userController.getUser
  )
  .patch(
    auth(),
    validatePermission({ routeType: RoutesType.USERS, permissionType: [permissionsTypes.READWRITE] }),
    validate(userValidation.updateUser),
    userController.updateUser
  )
  .delete(
    auth(),
    validatePermission({ routeType: RoutesType.USERS, permissionType: [permissionsTypes.READWRITE] }),
    validate(userValidation.deleteUser),
    userValidation.validateUserDelete,
    userController.deleteUser
  );

export default router;
