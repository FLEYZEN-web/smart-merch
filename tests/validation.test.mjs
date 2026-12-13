import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PHONE_RE, TG_RE, WA_RE, formatUaPhone, authMessage } from '../lib/validation.ts';

describe('lib/validation', () => {
  it('validates Ukrainian phone numbers in canonical format', () => {
    assert.equal(PHONE_RE.test('+380 (67) 123-45-67'), true);
    assert.equal(PHONE_RE.test('+380671234567'), false);
    assert.equal(PHONE_RE.test('0671234567'), false);
  });

  it('validates Telegram usernames with letter first and 4-32 chars', () => {
    assert.equal(TG_RE.test('@smart_merch'), true);
    assert.equal(TG_RE.test('@abcd'), true);
    assert.equal(TG_RE.test('@_test'), false);
    assert.equal(TG_RE.test('@1abc'), false);
    assert.equal(TG_RE.test('@abc'), false);
  });

  it('validates WhatsApp E.164 numbers', () => {
    assert.equal(WA_RE.test('+380671234567'), true);
    assert.equal(WA_RE.test('380671234567'), false);
    assert.equal(WA_RE.test('+080671234567'), false);
  });

  it('formats Ukrainian phone numbers from common inputs', () => {
    assert.equal(formatUaPhone('+380671234567'), '+380 (67) 123-45-67');
    assert.equal(formatUaPhone('0671234567'), '+380 (67) 123-45-67');
    assert.equal(formatUaPhone('671234567'), '+380 (67) 123-45-67');
    assert.equal(formatUaPhone('12345'), '12345');
  });

  it('maps Supabase auth errors to Ukrainian user messages', () => {
    assert.equal(authMessage('Invalid login credentials'), 'Невірний email або пароль');
    assert.equal(authMessage('User already registered'), 'Цей email вже зареєстровано');
    assert.equal(authMessage('Email not confirmed'), 'Підтвердіть email: перевірте пошту');
    assert.equal(authMessage('Password should be at least 8 characters'), 'Пароль має містити щонайменше 8 символів');
    assert.equal(authMessage('Rate limit exceeded'), 'Забагато спроб. Спробуйте пізніше');
  });
});
