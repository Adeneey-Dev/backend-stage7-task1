import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthModule } from './auth/auth.module';
import { PaymentsModule } from './payments/payments.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET is not configured');
        }

        const expiresInString = configService.get<string>(
          'JWT_EXPIRES_IN',
          '7d',
        );
        let expiresIn: number;

        if (expiresInString.endsWith('d')) {
          const days = parseInt(expiresInString, 10);
          expiresIn = days * 24 * 60 * 60;
        } else if (expiresInString.endsWith('h')) {
          const hours = parseInt(expiresInString, 10);
          expiresIn = hours * 60 * 60;
        } else if (expiresInString.endsWith('m')) {
          const minutes = parseInt(expiresInString, 10);
          expiresIn = minutes * 60;
        } else {
          expiresIn = parseInt(expiresInString, 10) || 604800;
        }

        return {
          secret,
          signOptions: {
            expiresIn,
          },
        };
      },
      inject: [ConfigService],
    }),
    AuthModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
