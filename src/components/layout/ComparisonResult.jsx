import { useState } from "react";
import CompanyLogo from "@/components/common/CompanyLogo";
import formatAmount from "@/utils/formatAmount";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_OPTIONS = [
  {
    key: "funding-desc",
    label: "누적 투자금액 높은순",
    sortBy: "funding",
    order: "desc",
  },
  {
    key: "funding-asc",
    label: "누적 투자금액 낮은순",
    sortBy: "funding",
    order: "asc",
  },
  {
    key: "revenue-desc",
    label: "매출액 높은순",
    sortBy: "revenue",
    order: "desc",
  },
  {
    key: "revenue-asc",
    label: "매출액 낮은순",
    sortBy: "revenue",
    order: "asc",
  },
  {
    key: "employees-desc",
    label: "고용 인원 많은순",
    sortBy: "employees",
    order: "desc",
  },
  {
    key: "employees-asc",
    label: "고용 인원 적은순",
    sortBy: "employees",
    order: "asc",
  },
];

// 직원 수는 0 이상의 정수일 때만 정상 값으로 봅니다.
function isValidEmployees(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

// 정렬에 쓸 값을 BigInt로 바꿉니다. 없거나 형식이 잘못된 값은 null을 돌려줍니다.
// 잘못된 값을 0으로 바꾸지 않아야 실제 0과 구분됩니다.
function toSortValue(value, sortBy) {
  if (sortBy === "employees") {
    return isValidEmployees(value) ? BigInt(value) : null;
  }
  // 금액은 원 단위 숫자 문자열만 정상 값입니다. (formatAmount와 같은 기준)
  return typeof value === "string" && /^\d+$/.test(value)
    ? BigInt(value)
    : null;
}

function sortCompanies(companies, sortBy, order) {
  // sort는 배열을 직접 바꾸므로 복사본([...companies])을 정렬합니다.
  return [...companies].sort((a, b) => {
    // 큰 금액 문자열도 정확하게 비교하려고 BigInt로 바꿉니다.
    const valueA = toSortValue(a[sortBy], sortBy);
    const valueB = toSortValue(b[sortBy], sortBy);

    // 값이 없거나 잘못된 기업은 정렬 방향과 관계없이 맨 아래에 둡니다.
    if (valueA === null || valueB === null) {
      if (valueA === null && valueB === null) return a.id - b.id;
      return valueA === null ? 1 : -1;
    }

    // 값이 같으면 정렬 방향과 관계없이 ID가 작은 기업이 먼저입니다.
    if (valueA === valueB) return a.id - b.id;

    // sort는 양수면 b->a순 / 음수면 a->b순 / 0이면 작성 순으로 정렬
    const ascendingResult = valueA > valueB ? 1 : -1;
    return order === "asc" ? ascendingResult : -ascendingResult;
  });
}

export default function ComparisonResult({ result, isLoading, errorMessage }) {
  const [selectedSortKey, setSelectedSortKey] = useState(SORT_OPTIONS[0].key);

  const currentSort =
    SORT_OPTIONS.find((option) => option.key === selectedSortKey) ||
    SORT_OPTIONS[0];

  // 정렬 결과는 state에 저장하지 않고, 화면을 그릴 때마다 계산합니다.
  const companies = result
    ? sortCompanies(
        [result.myCompany, ...result.targets],
        currentSort.sortBy,
        currentSort.order,
      )
    : [];

  return (
    <section className="mb-12 w-full text-white min-[745px]:mb-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold min-[376px]:text-lg min-[745px]:text-xl">
          비교 결과 확인하기
        </h2>
        <Select value={selectedSortKey} onValueChange={setSelectedSortKey}>
          <SelectTrigger
            aria-label="비교 결과 정렬 기준 선택"
            className="h-10 w-[172px] rounded-lg border-zinc-600 bg-[#131313] text-white min-[376px]:w-[180px] min-[745px]:w-[200px]"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent
            position="popper"
            side="bottom"
            sideOffset={8}
            align="end"
            className="w-[172px] rounded-lg border border-white/50 bg-[#131313] p-0 text-white min-[376px]:w-[180px] min-[745px]:w-[200px]"
          >
            {SORT_OPTIONS.map((option) => (
              <SelectItem
                key={option.key}
                value={option.key}
                className="justify-center rounded-none border-b border-white/30 px-6 py-3 text-center last:border-b-0 focus:text-white"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {errorMessage}
        </div>
      )}

      {/* 화면이 표보다 좁으면 가로로 스크롤합니다. */}
      <div className="overflow-x-auto rounded-sm">
        <table className="w-full min-w-[680px] table-fixed border-collapse text-center text-sm">
          <thead>
            <tr className="bg-[#2E2E2E] text-zinc-300">
              <th className="w-[21%] px-2 py-3 font-medium">기업명</th>
              <th className="w-[29%] px-2 py-3 font-medium">기업 소개</th>
              <th className="w-[11%] px-2 py-3 font-medium">카테고리</th>
              <th className="w-[15%] px-2 py-3 font-medium">누적 투자 금액</th>
              <th className="w-[12%] px-2 py-3 font-medium">매출액</th>
              <th className="w-[12%] px-2 py-3 font-medium">고용 인원</th>
            </tr>
          </thead>

          {/* 시안처럼 표 머리글과 본문 사이를 띄우는 빈 줄입니다. */}
          <tbody aria-hidden="true">
            <tr>
              <td colSpan={6} className="h-3" />
            </tr>
          </tbody>

          <tbody className="bg-card">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-zinc-400">
                  비교 결과를 불러오는 중입니다...
                </td>
              </tr>
            ) : companies.length === 0 ? (
              !errorMessage && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-zinc-400">
                    표시할 비교 결과가 없습니다.
                  </td>
                </tr>
              )
            ) : (
              companies.map((company) => (
                <tr
                  key={company.id}
                  className={`h-16 border-b border-[#383838] last:border-b-0 ${
                    company.id === result.myCompany.id
                      ? "bg-secondary"
                      : "bg-card"
                  }`}
                >
                  <td className="px-2 py-3">
                    {/* 묶음은 칸 가운데에 두고, 로고 위치는 행마다 맞춥니다. */}
                    <div className="mx-auto flex max-w-40 items-center gap-2 text-left font-medium min-[745px]:gap-3">
                      <CompanyLogo
                        name={company.name}
                        logoUrl={company.logoUrl}
                        sizeClassName="h-8 w-8"
                      />
                      <span className="truncate" title={company.name}>
                        {company.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-zinc-400">
                    <p
                      className="mx-auto line-clamp-2 max-w-64 text-left"
                      title={company.description}
                    >
                      {company.description}
                    </p>
                  </td>
                  <td className="break-keep px-2 py-3 text-zinc-300">
                    {company.category}
                  </td>
                  <td className="break-keep px-2 py-3 tabular-nums text-zinc-200">
                    {formatAmount(company.funding)}
                  </td>
                  <td className="break-keep px-2 py-3 tabular-nums text-zinc-200">
                    {formatAmount(company.revenue)}
                  </td>
                  <td className="break-keep px-2 py-3 tabular-nums text-zinc-200">
                    {isValidEmployees(company.employees)
                      ? `${company.employees.toLocaleString("ko-KR")}명`
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
