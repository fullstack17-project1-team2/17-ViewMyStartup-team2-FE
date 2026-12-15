import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getComparisonStatus } from "../api/comparison";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PAGE_SIZE = 10;

const SORT_OPTIONS = [
  {
    key: "myCompareCount-desc",
    label: "나의 기업 선택 횟수 높은순",
    sortBy: "myCompareCount",
    order: "desc",
  },
  {
    key: "myCompareCount-asc",
    label: "나의 기업 선택 횟수 낮은순",
    sortBy: "myCompareCount",
    order: "asc",
  },
  {
    key: "compareCount-desc",
    label: "비교 기업 선택 횟수 높은순",
    sortBy: "compareCount",
    order: "desc",
  },
  {
    key: "compareCount-asc",
    label: "비교 기업 선택 횟수 낮은순",
    sortBy: "compareCount",
    order: "asc",
  },
];

function CompanyBadge({ name, logoUrl }) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`${name} 로고`}
        onError={() => setImgError(true)}
        className="h-7 w-7 shrink-0 rounded-full border border-zinc-700 bg-zinc-900 object-cover"
      />
    );
  }

  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/15 text-xs font-bold text-violet-300">
      {name?.slice(0, 1) || "?"}
    </span>
  );
}

function ComparisonStatusPage() {
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedSortKey, setSelectedSortKey] = useState(SORT_OPTIONS[0].key);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const currentSort =
    SORT_OPTIONS.find((opt) => opt.key === selectedSortKey) || SORT_OPTIONS[0];
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  useEffect(() => {
    let ignore = false;

    async function fetchStatus() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await getComparisonStatus({
          page,
          size: PAGE_SIZE,
          sortBy: currentSort.sortBy,
          order: currentSort.order,
        });

        if (ignore) return;
        setItems(Array.isArray(data?.list) ? data.list : []);
        setTotalCount(Number(data?.totalCount ?? 0));
      } catch (error) {
        if (ignore) return;
        setErrorMessage(
          error?.response?.data?.message ||
            "비교 현황을 불러오는 중 오류가 발생했습니다.",
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchStatus();
    return () => {
      ignore = true;
    };
  }, [page, currentSort.sortBy, currentSort.order]);

  const handleSortChange = (value) => {
    setSelectedSortKey(value);
    setPage(1);
  };

  return (
    <div className="dark min-h-screen w-full bg-black text-white">
      <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-14 sm:px-6">
        {/* 1번 & 4번: 페이지 제목('비교 현황') + 정렬 셀렉트 가로 정렬 */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            비교 현황
          </h1>

          <div className="flex items-center">
            <Select value={selectedSortKey} onValueChange={handleSortChange}>
              <SelectTrigger
                aria-label="정렬 기준 선택"
                className="h-10 w-[240px] rounded-lg border-zinc-600 bg-[#131313] text-white"
              >
                <SelectValue />
              </SelectTrigger>

              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={8}
                align="end"
                className="w-[240px] rounded-lg border border-white/50 bg-[#131313] p-0 text-white"
              >
                {SORT_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.key}
                    value={option.key}
                    className="justify-center px-8 text-center rounded-none border-b border-white/30 py-3 last:border-b-0 focus:text-white"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {errorMessage}
          </div>
        )}

        {/* 2번 & 3번: 타이틀과 간격 확보, 헤더 가로 정렬, 로고 + 기업명 */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#2E2E2E] text-xs font-semibold text-zinc-300">
                <th className="rounded-l-sm w-20 px-4 py-3.5 text-left align-middle">
                  순위
                </th>
                <th className="w-48 px-4 py-3.5 text-center align-middle">
                  기업명
                </th>
                <th className="px-4 py-3.5 text-center align-middle">
                  기업 소개
                </th>
                <th className="w-28 px-4 py-3.5 text-left align-middle">
                  카테고리
                </th>
                <th className="w-36 px-4 py-3.5 text-right align-middle">
                  나의 기업 선택 횟수
                </th>
                <th className="rounded-r-sm w-36 px-4 py-3.5 text-right align-middle">
                  비교 기업 선택 횟수
                </th>
              </tr>
            </thead>
            <tbody>
              <tr aria-hidden="true">
                <td colSpan={6} className="h-4 p-0" />
              </tr>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-zinc-400"
                  >
                    비교 현황을 불러오는 중입니다...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-zinc-400"
                  >
                    <p>등록된 비교 현황 데이터가 없습니다.</p>
                    <Link
                      to="/compare"
                      className="mt-4 inline-flex rounded-lg bg-orange-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-600"
                    >
                      기업 비교하러 가기
                    </Link>
                  </td>
                </tr>
              ) : (
                items.map((company, index) => {
                  const rank = (page - 1) * PAGE_SIZE + index + 1;
                  return (
                    <tr
                      key={company.id}
                      className="border-b border-[#383838] bg-[#212121] transition last:border-b-0 hover:bg-[#292929]"
                    >
                      <td className="px-4 py-3.5 text-left align-middle font-medium text-zinc-300">
                        {rank}위
                      </td>
                      <td className="px-4 py-3.5 text-left align-middle">
                        <Link
                          to={`/companies/${company.id}`}
                          className="inline-flex items-center gap-2.5 font-medium text-white transition hover:text-orange-400"
                        >
                          <CompanyBadge
                            name={company.name}
                            logoUrl={company.logoUrl}
                          />
                          <span className="truncate">{company.name}</span>
                        </Link>
                      </td>
                      <td className="max-w-xs px-4 py-3.5 text-left align-middle text-zinc-400">
                        <p className="line-clamp-1" title={company.description}>
                          {company.description}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-left align-middle text-zinc-300">
                        {company.category}
                      </td>
                      <td className="px-4 py-3.5 text-right align-middle font-medium tabular-nums text-zinc-200">
                        {Number(company.myCompareCount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-right align-middle font-medium tabular-nums text-zinc-200">
                        {Number(company.compareCount ?? 0).toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalCount > 0 && (
          <nav
            aria-label="페이지네이션"
            className="mt-6 flex items-center justify-center gap-1.5"
          >
            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              &lt;
            </button>

            {Array.from(
              { length: Math.min(5, totalPages) },
              (_, idx) => Math.max(1, Math.min(page - 2, totalPages - 4)) + idx,
            ).map((pageNumber) => {
              const isActive = pageNumber === page;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  disabled={isLoading}
                  onClick={() => setPage(pageNumber)}
                  aria-current={isActive ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-lg px-2.5 text-sm font-medium transition disabled:cursor-not-allowed ${
                    isActive
                      ? "bg-orange-500 text-white"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-sm text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              &gt;
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}

export default ComparisonStatusPage;
