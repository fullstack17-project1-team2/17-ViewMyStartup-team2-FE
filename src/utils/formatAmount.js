// 원 단위 금액 문자열을 화면에 보여줄 한글 단위로 바꿉니다.
// 가장 큰 단위와 바로 아래 단위까지만 표시하고, 그 아래 금액은 버립니다.
// 예) "123456789" -> "1억 2,345만 원"
// 정밀도 손실을 막기 위해 전체 값을 Number로 바꾸지 않고 문자열을 4자리씩 나눕니다.
const UNITS = ["", "만", "억", "조", "경"];

// 4자리 묶음(1~9999)을 표시합니다. 예) 4000 -> "4천", 400 -> "4백", 4500 -> "4,500"
function formatGroup(value) {
  if (value >= 1000 && value % 1000 === 0) return `${value / 1000}천`;
  if (value >= 100 && value < 1000 && value % 100 === 0) {
    return `${value / 100}백`;
  }
  return value.toLocaleString("ko-KR");
}

export default function formatAmount(amount) {
  if (typeof amount !== "string" || !/^\d+$/.test(amount)) return "-";

  const digits = amount.replace(/^0+/, "");
  if (!digits) return "0원";

  // 오른쪽부터 4자리씩 나눕니다. groups[0]=일, groups[1]=만, groups[2]=억 ...
  const groups = [];
  for (let end = digits.length; end > 0; end -= 4) {
    groups.push(Number(digits.slice(Math.max(0, end - 4), end)));
  }
  if (groups.length > UNITS.length) return "-";

  const top = groups.length - 1;
  const parts = [];
  for (let i = top; i >= 0 && i >= top - 1; i -= 1) {
    if (groups[i] === 0) continue;
    parts.push(`${formatGroup(groups[i])}${UNITS[i]}`);
  }

  const text = parts.join(" ");
  // 숫자로 끝나면 붙여 쓰고(4,123원), 단위어로 끝나면 띄어 씁니다(40만 원).
  return /\d$/.test(text) ? `${text}원` : `${text} 원`;
}
