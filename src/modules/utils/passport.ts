import { ExtractJwt, Strategy as JwtStrategy } from 'passport-jwt';
import config from '../../config/config';
import { IPayload } from '../auth/auth.interface';
import { User } from '../user';

const jwtStrategy = new JwtStrategy(
  {
    secretOrKey: config.jwt.secret,
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  },
  async (payload: IPayload, done) => {
    try {
      const user = await User.findById(payload.sub);
      if (!user || user.isDeleted) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      done(error, false);
    }
  }
);

export default jwtStrategy;
