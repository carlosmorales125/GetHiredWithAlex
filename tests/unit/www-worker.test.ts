import { describe, expect, it } from 'vitest';
import www from '../../worker/www/index';

describe('the www redirect', () => {
  it.each([
    ['https://www.gethiredwithalex.com/', 'https://gethiredwithalex.com/'],
    [
      'https://www.gethiredwithalex.com/es/faq/?a=1&b=2',
      'https://gethiredwithalex.com/es/faq/?a=1&b=2',
    ],
    // Never to another site.
    [
      'https://www.gethiredwithalex.com//example.com/x',
      'https://gethiredwithalex.com//example.com/x',
    ],
  ])('sends %s to the same page without www', (from, to) => {
    const reply = www.fetch(new Request(from));
    expect(reply.status).toBe(301);
    expect(reply.headers.get('location')).toBe(to);
    expect(new URL(reply.headers.get('location')!).host).toBe('gethiredwithalex.com');
  });
});
