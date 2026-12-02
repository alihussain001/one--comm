import { describe, expect, it } from '@jest/globals';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  it('should be defined', () => {
    expect(new AuthGuard(undefined as never, undefined as never)).toBeDefined();
  });
});
