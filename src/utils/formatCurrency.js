// 금액을 억 원 또는 원 단위로 변환
export function formatCurrency(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  try {
    const amount = BigInt(value);

    const EOK = 100000000n;
    const MAN = 10000n;

    // 1억 원 이상
    if (amount >= EOK) {
      const whole = amount / EOK;
      const fraction = (amount % EOK) / 1000000n;

      const decimal = fraction.toString().padStart(2, "0").replace(/0+$/, "");

      return `${whole.toLocaleString("ko-KR")}${decimal ? `.${decimal}` : ""}억 원`;
    }

    // 1만 원 이상
    if (amount >= MAN) {
      return `${(amount / MAN).toLocaleString("ko-KR")}만 원`;
    }

    // 1만 원 미만
    return `${amount.toLocaleString("ko-KR")}원`;
  } catch {
    return "-";
  }
}
