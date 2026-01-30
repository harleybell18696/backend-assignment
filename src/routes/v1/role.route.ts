import express, { Router } from 'express';
import { auth } from '../../modules/auth';
import { roleController, roleValidation } from '../../modules/role';
import permissionsTypes from '../../modules/role/permissions.types';
import RoutesType from '../../modules/role/role.enum';
import { validate } from '../../modules/validate';
import validatePermission from '../../modules/role/permission.middleware';

const router: Router = express.Router();

router
  .route('/')
  .post(
    auth(),
    validatePermission({ routeType: RoutesType.ROLES, permissionType: [permissionsTypes.READWRITE] }),
    validate(roleValidation.createRole),
    roleController.createRole
  );

router
  .route('/list')
  .get(auth(), validate(roleValidation.getRoles), roleController.getAllRolesPagination);

router
  .route('/:id')
  .get(
    auth(),
    validatePermission({ routeType: RoutesType.ROLES, permissionType: [permissionsTypes.READ] }),
    validate(roleValidation.getRole),
    roleController.getRole
  )
  .patch(
    auth(),
    validatePermission({ routeType: RoutesType.ROLES, permissionType: [permissionsTypes.READWRITE] }),
    validate(roleValidation.updateRole),
    roleController.updateRole
  )
  .delete(
    auth(),
    validatePermission({ routeType: RoutesType.ROLES, permissionType: [permissionsTypes.READWRITE] }),
    validate(roleValidation.deleteRole),
    roleController.deleteRole
  );

export default router;
