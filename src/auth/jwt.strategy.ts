import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private configService: ConfigService) {
    const secretOrKey = configService.get<string>('JWT_SECRET');

    console.log('[JwtStrategy] JWT_SECRET loaded:', secretOrKey ? 'YES' : 'NO');
    console.log(
      '[JwtStrategy] JWT_SECRET first 20 chars:',
      secretOrKey?.substring(0, 20),
    );

    if (!secretOrKey) {
      throw new Error('JWT_SECRET is not configured in environment variables');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey,
    });

    console.log('[JwtStrategy] Strategy initialized successfully');
  }

  validate(payload: JwtPayload) {
    console.log('[JwtStrategy] Validating payload:', {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
    });

    if (!payload.sub || !payload.email) {
      console.error('[JwtStrategy] Invalid payload - missing sub or email');
      throw new UnauthorizedException('Invalid token payload');
    }

    console.log('[JwtStrategy] Payload validated successfully');

    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };
  }
}
