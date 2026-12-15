// 数値の表示形式（design.md 8.5）

/** 1,000 倍ごとの接尾辞。K が 1e3、Dc が 1e33 */
const SUFFIXES = ["K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"] as const;
const SIGNIFICANT_DIGITS = 3;
/** これ以上は接尾辞がないので 1.23e36 の形にする */
const EXPONENT_FORM_FROM = 10 ** (3 * (SUFFIXES.length + 1));
/** 割り算の誤差（1.23 が 1.2299999… になるなど）で 1 つ下の値に切り捨てないための余裕 */
const ROUNDING_TOLERANCE = 1e-9;

export function formatNumber(value: number): string {
  if (Number.isNaN(value)) {
    return "0";
  }
  if (!Number.isFinite(value)) {
    return "∞";
  }
  if (value < 1_000) {
    return String(Math.floor(value));
  }
  const exponent = decimalExponent(value);
  const digits = leadingDigits(value, exponent);
  if (value >= EXPONENT_FORM_FROM) {
    return `${digits[0]}.${digits.slice(1)}e${exponent}`;
  }
  const integerDigitCount = (exponent % 3) + 1;
  const integerPart = digits.slice(0, integerDigitCount);
  const fractionPart = digits.slice(integerDigitCount);
  const suffix = SUFFIXES[Math.floor(exponent / 3) - 1];
  return `${integerPart}${fractionPart ? `.${fractionPart}` : ""}${suffix}`;
}

/** 10 の何乗の桁か。log10 の誤差で境目がずれたら直す */
function decimalExponent(value: number): number {
  let exponent = Math.floor(Math.log10(value));
  if (10 ** exponent > value) {
    exponent -= 1;
  }
  if (10 ** (exponent + 1) <= value) {
    exponent += 1;
  }
  return exponent;
}

/** 上から有効数字の桁数ぶんの数字。四捨五入せず切り捨てる */
function leadingDigits(value: number, exponent: number): string {
  const scaled = value / 10 ** (exponent - (SIGNIFICANT_DIGITS - 1));
  const truncated = Math.min(Math.floor(scaled + ROUNDING_TOLERANCE), 10 ** SIGNIFICANT_DIGITS - 1);
  return String(truncated);
}
