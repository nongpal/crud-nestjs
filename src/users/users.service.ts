import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) { }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { username, password } = createUserDto;

    const userExist = await this.usersRepository.findOne({ where: { username } });
    if (userExist) {
      throw new BadRequestException('Username sudah digunakan');
    }

    const salt = await bcrypt.genSalt();
    const pwHash = await bcrypt.hash(password, salt);

    const newUser = this.usersRepository.create({
      username,
      passwordHash: pwHash,
    });

    return this.usersRepository.save(newUser);
  }


  async findOneByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username } });
  }

}
