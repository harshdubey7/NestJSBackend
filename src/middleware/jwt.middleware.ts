import {
  Injectable,
  NestMiddleware,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JwtMiddleware implements NestMiddleware {
  async use(req: any, res: any, next: () => void) {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new HttpException(
          'Authorization header is missing',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const [bearer, token] = authHeader.split(' ');

      if (bearer !== 'Bearer' || !token) {
        throw new HttpException(
          'Invalid authorization header format',
          HttpStatus.UNAUTHORIZED,
        );
      }

      jwt.verify(token, process.env.ACCESS_SECRET, (err, decoded) => {
        if (err) {
          return res.status(HttpStatus.UNAUTHORIZED).json({
            statusCode: HttpStatus.UNAUTHORIZED,
            message: 'Invalid or expired token',
            error: err.message,
          });
        }
        req.user = {
          userId: decoded['guid'],
          role: decoded['role'],
          email: decoded['email'],
        };
        next();
      });
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      throw new HttpException('Invalid token', HttpStatus.UNAUTHORIZED);
    }
  }
}
