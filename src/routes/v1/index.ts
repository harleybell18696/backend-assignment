import express, { Router } from 'express';
import authRoute from './auth.route';
import roleRoute from './role.route';
import userRoute from './user.route';

const router = express.Router();

interface IRoute {
  path: string;
  route: Router;
}

const allRoute: IRoute[] = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/users',
    route: userRoute,
  },
  {
    path: '/roles',
    route: roleRoute,
  },
];

allRoute.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
