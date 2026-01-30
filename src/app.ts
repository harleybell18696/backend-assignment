import compression from 'compression';
import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import http from 'http';
import httpStatus from 'http-status';
import passport from 'passport';
import { ApiError, errorConverter, errorHandler } from './modules/errors';
import { morgan } from './modules/logger';
import routes from './routes/v1';
import { jwtStrategy } from './modules/utils';

const app: Express = express();
const server = http.createServer(app);

// set morgan logger
app.use(morgan.successHandler);
app.use(morgan.errorHandler);

// set security HTTP headers
app.use(helmet());

// enable cors
app.use(cors());

// parse json request body
app.use(express.json({ limit: '50mb' }));

// parse urlencoded request body
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// gzip compression
app.use(compression());

// jwt authentication
app.use(passport.initialize());
passport.use('jwt', jwtStrategy);

// v1 api routes
app.use('/v1', routes);

// send back a 404 error for any unknown api request
app.use((_req, _res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// handle error
app.use(errorHandler);

// convert error to ApiError, if needed
app.use(errorConverter);

export default server;
