import {
  Controller,
  Get,
  Req,
  Res,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

interface GoogleUser {
  googleId: string;
  email: string;
  name: string;
  picture: string;
}

interface JwtUser {
  userId: string;
  email: string;
  name: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    console.log('🏗️ [AuthController] Initialized');
  }

  @Get('google')
  getGoogleAuthUrl() {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const redirectUri = process.env.GOOGLE_CALLBACK_URL;

    if (!clientId || !redirectUri) {
      throw new BadRequestException('Google OAuth not configured');
    }

    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=email profile`;

    return { google_auth_url: url };
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: { user: GoogleUser }, @Res() res: Response) {
    console.log('📥 [AuthController] Google callback received');
    const user = req.user;

    const savedUser = await this.authService.findOrCreateUser({
      email: user.email,
      name: user.name,
      picture: user.picture,
      googleId: user.googleId,
    });

    console.log('💾 [AuthController] User saved:', savedUser.email);

    // Get JWT secret
    const jwtSecret = this.configService.get<string>('JWT_SECRET');
    console.log(
      '🔐 [AuthController] Creating token with secret:',
      jwtSecret ? 'YES ✅' : 'NO ❌',
    );
    console.log(
      '🔐 [AuthController] Secret first 20 chars:',
      jwtSecret?.substring(0, 20),
    );

    // Create JWT token
    const payload = {
      sub: savedUser._id.toString(),
      email: savedUser.email,
      name: savedUser.name,
      picture: savedUser.picture,
    };

    console.log('📝 [AuthController] Token payload:', payload);

    const token = this.jwtService.sign(payload);

    console.log('✅ [AuthController] Token generated');
    console.log(
      '🎫 [AuthController] Token first 50 chars:',
      token.substring(0, 50),
    );

    return res.json({
      success: true,
      message: 'Google authentication successful',
      token: token,
      user: {
        user_id: savedUser._id,
        email: savedUser.email,
        name: savedUser.name,
        picture: savedUser.picture,
      },
    });
  }

  @Get('validate-token')
  @UseGuards(AuthGuard('jwt'))
  validateToken(@Req() req: { user: JwtUser }) {
    console.log('✅ [AuthController] Token validated for:', req.user.email);
    return {
      success: true,
      user: req.user,
    };
  }
}
