import { JwtService } from '@nestjs/jwt';
import { InMemoryStudioRepository } from '../store/in-memory.repository';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;

  beforeEach(() => {
    auth = new AuthService(new InMemoryStudioRepository(), new JwtService({}));
  });

  it('logs in the seeded admin and issues a token pair', async () => {
    const result = await auth.login({ email: 'admin@coderza.demo', password: 'Admin@123' });
    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.user.role).toBe('admin');
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a wrong password', async () => {
    await expect(
      auth.login({ email: 'admin@coderza.demo', password: 'wrong-password' }),
    ).rejects.toThrow('Invalid email or password');
  });

  it('rotates refresh tokens and rejects reuse of the old one', async () => {
    const first = await auth.login({ email: 'member@coderza.demo', password: 'Member@123' });
    const second = await auth.refresh(first.refreshToken);
    expect(second.refreshToken).not.toBe(first.refreshToken);
    await expect(auth.refresh(first.refreshToken)).rejects.toThrow();
  });

  it('registers new accounts as members only', async () => {
    const result = await auth.register({
      name: 'New Person', email: 'new@studio.example', password: 'StrongPass@123',
    });
    expect(result.user.role).toBe('member');
  });

  it('rejects duplicate registration', async () => {
    await expect(
      auth.register({ name: 'Copy Cat', email: 'admin@coderza.demo', password: 'StrongPass@123' }),
    ).rejects.toThrow('already exists');
  });
});
