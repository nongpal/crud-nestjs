import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from './entities/todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
  ) { }

  async create(createTodoDto: CreateTodoDto, user: any): Promise<Todo> {
    const todo = this.todosRepository.create({
      title: createTodoDto.title,
      user: { id: user.userId },
    });
    return this.todosRepository.save(todo);
  }

  async findAll(userId: number): Promise<Todo[]> {
    return this.todosRepository.find({
      where: { user: { id: userId } },
    });
  }

  async update(id: number, userId: number, completed: boolean = false): Promise<Todo> {
    const todo = await this.todosRepository.update(
      { id, user: { id: userId } },
      { completed }
    );

    if (todo.affected === 0) {
      throw new NotFoundException('Todo tidak ditemukan atau Anda tidak memiliki akses');
    }

    return this.todosRepository.findOneOrFail({
      where: {
        id,
        user: { id: userId }
      }
    });
  }

  async remove(id: number, userId: number): Promise<{ message: string }> {
    const todo = await this.todosRepository.findOne({
      where: { id, user: { id: userId } },
    });

    if (!todo) {
      throw new NotFoundException('Todo tidak ditemukan atau Anda tidak memiliki akses');
    }

    await this.todosRepository.remove(todo);
    return { message: 'Todo berhasil dihapus' };
  }
}
