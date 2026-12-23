/** Digits written in other scripts, as the digits 0 to 9. */
const DIGIT_ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0c66];

/** Digits written in other scripts (Arabic, Devanagari, Bengali, Telugu) as 0 to 9. */
export function asciiDigits(text: string): string {
  let result = text;
  for (const zero of DIGIT_ZEROS) {
    result = result.replace(
      new RegExp(`[\\u{${zero.toString(16)}}-\\u{${(zero + 9).toString(16)}}]`, 'gu'),
      (digit) => String(digit.codePointAt(0)! - zero),
    );
  }
  return result;
}
