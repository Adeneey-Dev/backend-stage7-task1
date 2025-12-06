import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

export interface UserData {
  email: string;
  name: string;
  picture: string;
  googleId: string;
}

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async findOrCreateUser(data: UserData): Promise<User> {
    // Check if user exists by googleId
    let user = await this.userModel.findOne({ googleId: data.googleId });

    if (user) {
      // Update existing user
      user.email = data.email;
      user.name = data.name;
      user.picture = data.picture;
      user.lastLogin = new Date();
      await user.save();
      return user;
    }

    // Check if email already exists (different google account)
    const existingEmail = await this.userModel.findOne({ email: data.email });
    if (existingEmail) {
      throw new ConflictException('User with this email already exists');
    }

    // Create new user
    user = new this.userModel({
      ...data,
      lastLogin: new Date(),
    });

    await user.save();
    return user;
  }

  async findUserByGoogleId(googleId: string): Promise<User | null> {
    return this.userModel.findOne({ googleId });
  }
}
