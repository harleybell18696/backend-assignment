import { JwtPayload } from "jsonwebtoken";

export interface IPayload extends JwtPayload {
  sub: string;
  iat: number;
  exp: number;
}