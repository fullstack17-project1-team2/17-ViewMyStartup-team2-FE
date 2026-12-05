// 기업 목록 기본 정렬값
export const DEFAULT_COMPANY_SORT = "funding:desc";

// 기업 목록 정렬 옵션
export const COMPANY_SORT_OPTIONS = [
  {
    value: "funding:desc",
    label: "누적 투자 금액 높은순",
  },
  {
    value: "funding:asc",
    label: "누적 투자 금액 낮은순",
  },
  {
    value: "revenue:desc",
    label: "매출액 높은순",
  },
  {
    value: "revenue:asc",
    label: "매출액 낮은순",
  },
  {
    value: "employees:desc",
    label: "고용 인원 많은순",
  },
  {
    value: "employees:asc",
    label: "고용 인원 적은순",
  },
];
