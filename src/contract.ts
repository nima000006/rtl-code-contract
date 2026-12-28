export type Width = 4 | 6 | 8;
export type ContractStatus = 'empty' | 'partial' | 'ready' | 'invalid-character' | 'overlength';
export interface Result {
  status: ContractStatus;
  canonical: string | null;
  digitCount: number;
}
export interface Fixture {
  id: string;
  input: string;
  expected: string | null;
  status: ContractStatus;
}

export function asAsciiDigit(char: string): string | null {
  const cp = char.codePointAt(0);
  if (cp === undefined || [...char].length !== 1) return null;
  for (const zero of [0x30, 0x660, 0x6f0]) {
    if (cp >= zero && cp <= zero + 9) return String(cp - zero);
  }
  return null;
}

/** One bounded mock-code draft: accepted separators are ASCII space/hyphen only. */
export function assess(input: string, width: Width): Result {
  let digits = '';
  for (const char of input) {
    if (char === ' ' || char === '-') continue;
    const digit = asAsciiDigit(char);
    if (digit === null) return { status: 'invalid-character', canonical: null, digitCount: digits.length };
    digits += digit;
  }
  if (digits.length === 0) return { status: 'empty', canonical: null, digitCount: 0 };
  if (digits.length > width) return { status: 'overlength', canonical: null, digitCount: digits.length };
  if (digits.length < width) return { status: 'partial', canonical: null, digitCount: digits.length };
  return { status: 'ready', canonical: digits, digitCount: digits.length };
}

export function asciiOnly(input: string, width: Width): string | null {
  return new RegExp(`^[0-9]{${width}}$`).test(input) ? input : null;
}

export function fixtures(width: Width): Fixture[] {
  const expected = '01234567'.slice(0, width);
  const localize = (start: number) => [...expected].map(digit => String.fromCodePoint(start + Number(digit))).join('');
  const fa = localize(0x6f0), ar = localize(0x660);
  return [
    { id: 'plain', input: expected, expected, status: 'ready' },
    { id: 'persian', input: fa, expected, status: 'ready' },
    { id: 'arabic', input: ar, expected, status: 'ready' },
    { id: 'mixed', input: expected.slice(0, 1) + fa[1] + ar.slice(2), expected, status: 'ready' },
    { id: 'grouped', input: fa.slice(0, width / 2) + '-' + ar.slice(width / 2), expected, status: 'ready' },
    { id: 'spaces', input: ' ' + fa + ' ', expected, status: 'ready' },
    { id: 'short', input: fa.slice(0, -1), expected: null, status: 'partial' },
    { id: 'long', input: fa + '۹', expected: null, status: 'overlength' },
    { id: 'letter', input: fa + 'A', expected: null, status: 'invalid-character' },
    { id: 'bidi', input: fa.slice(0, 2) + '\u202e' + fa.slice(2), expected: null, status: 'invalid-character' },
    { id: 'fullwidth', input: localize(0xff10), expected: null, status: 'invalid-character' },
  ];
}
