import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module'

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let jwtToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init()
  });

  afterAll(async () => {
    await app.close()
  });

  it('/users/register (POST) -> [SUCCESS] membuat daftar pengguna baru', () => {
    return request(app.getHttpServer())
      .post('/users/register').send({
        username: `testuser_${Date.now()}`,
        password: 'rahasia',
      }).expect(201);
  })

  it('/auth/login (POST) -> [SUCCESS] login dan mendapatkan token', async () => {
    const uniqueUsername = `loginuser_${Date.now()}`;
    await request(app.getHttpServer())
      .post('/users/register')
      .send({ username: uniqueUsername, password: 'rahasia' });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: uniqueUsername, password: 'rahasia' })
      .expect(201);

    expect(response.body).toHaveProperty('access_token');

    jwtToken = response.body.access_token;
  });

  it('/todos (GET) -> [FAILED(401)] tidak ada token', () => {
    return request(app.getHttpServer())
      .get('/todos')
      .expect(401)
  });

  it('/todos (GET) -> [SUCCESS(200)] membawa token user', () => {

    return request(app.getHttpServer())
      .get('/todos')
      .set('Authorization', `Bearer ${jwtToken}`)
      .expect(200)
  });

  let createdTodoId: number;

  it('/todos (POST) -> [SUCCESS(201)] membuat todo baru dengan token', async () => {
    const response = await request(app.getHttpServer())
      .post('/todos')
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({
        title: 'Terpaksa menunda menguasai low-level demi kerja',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.title).toBe('Terpaksa menunda menguasai low-level demi kerja');
    createdTodoId = response.body.id;
  });

  it('/todos/:id (DELETE) -> [SUCCESS(200)] mengahpus todo berdasarkan ID', () => {
    return request(app.getHttpServer())
      .delete(`/todos/${createdTodoId}`)
      .set('Authorization', `Bearer ${jwtToken}`)
      .expect(200);
  });

  it('/todos/:id (DELETE) -> [FAILED(404)] gagal hapus karena bukan pemilik', async () => {
    const otherName = `other_${Date.now()}`;
    await request(app.getHttpServer())
      .post('/users/register')
      .send({ username: otherName, password: 'dummy' });

    const loginRespone = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: otherName, password: 'dummy' });

    const otherToken = loginRespone.body.access_token;

    await request(app.getHttpServer())
      .delete(`/todos/${createdTodoId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(404);
  });
});
