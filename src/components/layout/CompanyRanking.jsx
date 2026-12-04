import { useEffect, useState } from "react";
import { getCompanyRankings } from "@/api/ranking";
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

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

function CompanyLogo({ name, logoUrl }) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    // 서버가 "/images/..." 같은 상대 경로를 주면 API 주소를 앞에 붙입니다.
    const src = logoUrl.startsWith("http")
      ? logoUrl
      : `${API_BASE_URL}${logoUrl}`;

    return (
      <img
        src={src}
        alt={`${name} 로고`}
        onError={() => setImgError(true)}
        className="h-7 w-7 shrink-0 rounded-full border border-zinc-700 bg-white object-contain"
      />
    );
  }

  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/15 text-xs font-bold text-violet-300">
      {name?.slice(0, 1) || "?"}
    </span>
  );
}

export default function CompanyRanking({ myCompanyId }) {
  const [selectedSortKey, setSelectedSortKey] = useState(SORT_OPTIONS[0].key);
  const [rankings, setRankings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const currentSort =
    SORT_OPTIONS.find((option) => option.key === selectedSortKey) ||
    SORT_OPTIONS[0];

  useEffect(() => {
    // ignore가 true가 되면서 이전 요청 처리하지 말라고 함
    let ignore = false;

    async function fetchRankings() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await getCompanyRankings(myCompanyId, {
          sortBy: currentSort.sortBy,
          order: currentSort.order,
        });

        if (ignore) return;
        setRankings(data);
      } catch (error) {
        if (ignore) return;
        setRankings(null);
        setErrorMessage(
          error?.response?.data?.message ||
            "기업 순위를 불러오는 중 오류가 발생했습니다.",
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchRankings();
    return () => {
      ignore = true;
    };
  }, [myCompanyId, currentSort.sortBy, currentSort.order]);

  // 순위 계산과 주변 기업 선정은 백엔드 결과를 그대로 사용
  const companies = rankings?.myCompany
    ? [...rankings.higher, rankings.myCompany, ...rankings.lower]
    : [];

  return (
    <section className="w-full text-white">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">기업 순위 확인하기</h2>
        <Select value={selectedSortKey} onValueChange={setSelectedSortKey}>
          <SelectTrigger
            aria-label="순위 정렬 기준 선택"
            className="h-10 w-[200px] rounded-lg border-zinc-600 bg-[#131313] text-white"
          >
            <SelectValue />
          </SelectTrigger>

          <SelectContent
            position="popper"
            side="bottom"
            sideOffset={8}
            align="end"
            className="w-[200px] rounded-lg border border-white/50 bg-[#131313] p-0 text-white"
          >
            {SORT_OPTIONS.map((option) => (
              <SelectItem
                key={option.key}
                value={option.key}
                className="justify-center rounded-none border-b border-white/30 px-8 py-3 text-center last:border-b-0 focus:text-white"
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

      <div className="overflow-x-auto rounded-sm">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-[#2E2E2E] text-xs font-semibold text-zinc-300">
              <th className="w-20 px-4 py-3.5 text-left">순위</th>
              <th className="w-48 px-4 py-3.5 text-left">기업명</th>
              <th className="px-4 py-3.5 text-left">기업 소개</th>
              <th className="w-28 px-4 py-3.5 text-left">카테고리</th>
              <th className="w-32 px-4 py-3.5 text-right">누적 투자 금액</th>
              <th className="w-32 px-4 py-3.5 text-right">매출액</th>
              <th className="w-24 px-4 py-3.5 text-right">고용 인원</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-zinc-400"
                >
                  기업 순위를 불러오는 중입니다...
                </td>
              </tr>
            ) : companies.length === 0 ? (
              !errorMessage && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-zinc-400"
                  >
                    표시할 기업 순위가 없습니다.
                  </td>
                </tr>
              )
            ) : (
              companies.map((company) => (
                <tr
                  key={company.id}
                  className={`border-b border-[#383838] last:border-b-0 ${
                    company.id === rankings.myCompany.id
                      ? "bg-secondary"
                      : "bg-card"
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium text-zinc-300">
                    {company.investmentRank}위
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5 font-medium">
                      <CompanyLogo
                        name={company.name}
                        logoUrl={company.logoUrl}
                      />
                      <span className="truncate">{company.name}</span>
                    </div>
                  </td>
                  <td className="max-w-xs px-4 py-3.5 text-zinc-400">
                    <p className="line-clamp-1" title={company.description}>
                      {company.description}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-300">
                    {company.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-zinc-200">
                    {formatAmount(company.funding)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-zinc-200">
                    {formatAmount(company.revenue)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-zinc-200">
                    {company.employees.toLocaleString("ko-KR")}명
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
