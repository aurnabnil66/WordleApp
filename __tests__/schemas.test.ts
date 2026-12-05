import {logInFormValidationSchema} from '../src/schemas/login.schema';
import {createAccountFormValidationSchema} from '../src/schemas/createAccount.schema';

describe('login schema', () => {
  it('accepts a valid email and any non-empty password', async () => {
    await expect(
      logInFormValidationSchema.isValid({
        email: 'ada@example.com',
        password: 'abc',
      }),
    ).resolves.toBe(true);
  });

  it('rejects an empty password', async () => {
    await expect(
      logInFormValidationSchema.validateAt('password', {password: ''}),
    ).rejects.toThrow('Password is required');
  });

  it('rejects a malformed email', async () => {
    await expect(
      logInFormValidationSchema.isValid({email: 'ada@', password: 'secret'}),
    ).resolves.toBe(false);
  });
});

describe('create account schema', () => {
  const valid = {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'password1',
    confirmPassword: 'password1',
  };

  it('accepts a valid form', async () => {
    await expect(
      createAccountFormValidationSchema.isValid(valid),
    ).resolves.toBe(true);
  });

  it('requires at least 8 password characters', async () => {
    await expect(
      createAccountFormValidationSchema.validateAt('password', {
        ...valid,
        password: 'short',
      }),
    ).rejects.toThrow('at least 8 characters');
  });

  it('requires matching passwords', async () => {
    await expect(
      createAccountFormValidationSchema.isValid({
        ...valid,
        confirmPassword: 'different',
      }),
    ).resolves.toBe(false);
  });
});
