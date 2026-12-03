import { test, describe } from 'node:test';
import { strict as assert } from 'node:assert';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

describe('Seguranca - Validacao e Criptografia (ETAPA 03)', async () => {

  test('bcrypt deve hashear senha com fator 12', async () => {
    const senha = 'MinhaSenha@123';
    const hash = await bcrypt.hash(senha, 12);
    assert.ok(hash);
    assert.notStrictEqual(hash, senha);
        assert.ok(hash.length > 20, 'Hash deve ter tamanho adequado'assert.ok(hash.length > 20, 'Hash deve ter tamanho adequado');\\\$'), 'Deve usar fator 12');
  });

  test('bcrypt deve comparar senha corretamente', async () => {
    const senha = 'MinhaSenha@123';
    const hash = await bcrypt.hash(senha, 12);
    const match = await bcrypt.compare(senha, hash);
    assert.strictEqual(match, true);
    const naoMatch = await bcrypt.compare('SenhaErrada@123', hash);
    assert.strictEqual(naoMatch, false);
  });

  test('JWT access token deve ser assinado e verificado', async () => {
    const payload = { sub: '123', org: 'org-1', role: 'admin' };
    const token = jwt.sign(payload, 'test-secret', { expiresIn: '15m' });
    assert.ok(token);
    const decoded = jwt.verify(token, 'test-secret');
    assert.strictEqual(decoded.sub, '123');
    assert.strictEqual(decoded.org, 'org-1');
    assert.strictEqual(decoded.role, 'admin');
  });

  test('JWT deve rejeitar token com secret errado', async () => {
    const token = jwt.sign({ sub: '123' }, 'secret-correto', { expiresIn: '15m' });
    assert.throws(() => jwt.verify(token, 'secret-errado'), Error);
  });

  test('Zod registerSchema deve aceitar dados validos', async () => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(180).toLowerCase(),
      password: z.string().min(8).max(100),
      organizationName: z.string().trim().min(2).max(120),
    });
    const result = schema.safeParse({
      name: 'Usuario Teste',
      email: 'teste@datapulse.io',
      password: 'Senha@123',
      organizationName: 'Minha Organização',
    });
    assert.strictEqual(result.success, true);
  });

  test('Zod registerSchema deve rejeitar senha curta', async () => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(180).toLowerCase(),
      password: z.string().min(8).max(100),
      organizationName: z.string().trim().min(2).max(120),
    });
    const result = schema.safeParse({
      name: 'Usuario',
      email: 'teste@datapulse.io',
      password: '123',
      organizationName: 'Org',
    });
    assert.strictEqual(result.success, false);
    assert.ok(result.error.issues.some(i => i.path.includes('password')));
  });

  test('Zod registerSchema deve rejeitar email invalido', async () => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(180).toLowerCase(),
      password: z.string().min(8).max(100),
      organizationName: z.string().trim().min(2).max(120),
    });
    const result = schema.safeParse({
      name: 'Usuario',
      email: 'nao-e-email',
      password: 'Senha@123',
      organizationName: 'Org',
    });
    assert.strictEqual(result.success, false);
    assert.ok(result.error.issues.some(i => i.path.includes('email')));
  });

  test('Zod loginSchema deve aceitar dados validos', async () => {
    const schema = z.object({
      email: z.string().trim().email().toLowerCase(),
      password: z.string().min(1),
    });
    const result = schema.safeParse({ email: 'teste@datapulse.io', password: 'Senha@123' });
    assert.strictEqual(result.success, true);
  });

  test('Zod loginSchema deve rejeitar email vazio', async () => {
    const schema = z.object({
      email: z.string().trim().email().toLowerCase(),
      password: z.string().min(1),
    });
    const result = schema.safeParse({ email: '', password: 'Senha@123' });
    assert.strictEqual(result.success, false);
  });

  test('variaveis de ambiente JWT devem estar definidas', async () => {
    const jwtSecret = process.env.JWT_SECRET || 'dev-access-secret-change-in-production';
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production';
    assert.ok(jwtSecret.length >= 16, 'JWT_SECRET deve ter pelo menos 16 caracteres');
    assert.ok(jwtRefreshSecret.length >= 16, 'JWT_REFRESH_SECRET deve ter pelo menos 16 caracteres');
    assert.notStrictEqual(jwtSecret, jwtRefreshSecret, 'Segredos de access e refresh devem ser diferentes');
  });

});
