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

interface GoogleUser {
  googleId: string;
  email: string;
  name: string;
  picture: string;
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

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
    const user = req.user;

    const savedUser = await this.authService.findOrCreateUser({
      email: user.email,
      name: user.name,
      picture: user.picture,
      googleId: user.googleId,
    });

    return res.json({
      success: true,
      message: 'Google authentication successful',
      user: {
        user_id: savedUser._id,
        email: savedUser.email,
        name: savedUser.name,
        picture: savedUser.picture,
      },
    });
  }
}
