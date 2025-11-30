import { Injectable, UnauthorizedException } from '@nestjs/common';
import { SignInDTO, SignUpDTO } from './dtos/auth';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async signup(data: SignUpDTO) {
    const userAlreadyExists = await this.prismaService.user.findUnique({
      where: {
        email: data.email
      }
    })

    if (userAlreadyExists) {
      throw new UnauthorizedException('User already exists');
    }

    const user = await this.prismaService.user.create({
      data
    })

    return {
      id: user.id,
      name: user.name,
      email: user.email
    }
  }


  async signin(data: SignInDTO) {
    const user = await this.prismaService.user.findUnique({
      where: {
        email: data.email
      }
    })

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.password !== data.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = await this.jwtService.signAsync({
      id: user.id,
      email: user.email
    })

    return {
      token
    };
  }
}
