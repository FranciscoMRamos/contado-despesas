import { expect, it } from 'vitest';
import { centsToInput, parseMoney } from '../src/domain/money';

it.each([
  ['12,5', 1250], ['12.50', 1250], ['1.250,50', 125050], ['1,250.50', 125050], ['1 250', 125000], ['1.250', 125000],
  ['50 €', 5000], ['0,99', 99], ['.5', 50], ['1.234.567', 123456700], ['0.125', null], ['12,345', 1234500], ['abc', null],
  ['', null], ['1,2,3', null], ['-5', null], ['19,99', 1999], ['1.1', 110],
])('lê %s', (text, cents) => expect(parseMoney(text)).toBe(cents));

it('ida e volta', () => {
  for (const c of [1, 99, 100, 1005, 123456]) expect(parseMoney(centsToInput(c))).toBe(c);
});
