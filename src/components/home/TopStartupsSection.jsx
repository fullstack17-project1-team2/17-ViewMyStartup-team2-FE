import { Link } from "react-router-dom";
import { ChevronRight, Crown } from "lucide-react";

import CompanyLogo from "../common/CompanyLogo.jsx";
import formatAmount from "../../utils/formatAmount.js";

function TopStartupsSection({ topStartups, loading, error }) {
  // 1. 순위별 배지 색상
  const rankStyles = {
    1: "bg-primary text-white",
    2: "bg-neutral-500 text-white",
    3: "bg-amber-800 text-white",
  };

  return (
    <section aria-labelledby="top-startups-heading">
      {/* 2. 섹션 제목 및 전체 보기 */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2
          id="top-startups-heading"
          className="border-l-4 border-primary pl-3 text-2xl font-bold md:text-4xl"
        >
          지금 주목받는 스타트업 TOP 3
        </h2>

        <Link
          to="/companies"
          className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          전체 보기
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {/* 3. 로딩 상태 */}
      {loading && (
        <div role="status" className="grid gap-4 md:grid-cols-3">
          <span className="sr-only">
            주요 기업을 불러오는 중입니다.
          </span>

          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-xl bg-card"
            />
          ))}
        </div>
      )}

      {/* 4. 오류 상태 */}
      {!loading && error && (
        <p
          role="alert"
          className="rounded-xl border border-border p-8 text-center text-muted-foreground"
        >
          주요 스타트업을 불러오지 못했습니다.
        </p>
      )}

      {/* 5. 조회 결과 없음 */}
      {!loading && !error && topStartups.length === 0 && (
        <p className="rounded-xl border border-border p-8 text-center text-muted-foreground">
          등록된 스타트업이 없습니다.
        </p>
      )}

      {/* 6. 기업 TOP 3 카드 */}
      {!loading && !error && topStartups.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {topStartups.map((company) => (
            <Link
              key={company.id}
              to={`/companies/${company.id}`}
              className={`group rounded-xl border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary ${
                company.rank === 1
                  ? "border-primary ring-1 ring-primary shadow-[0_0_18px_rgba(249,115,22,0.15)]"
                  : "border-border"
              }`}
            >
              {/* 6-1. 순위 배지 */}
              <div className="mb-4 flex items-center justify-between">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    rankStyles[company.rank] ||
                    "bg-secondary"
                  }`}
                >
                  TOP {company.rank}
                </span>

                {company.rank === 1 && (
                  <Crown
                    size={24}
                    className="text-amber-400"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* 6-2. 기업 로고 및 기본 정보 */}
              <div className="flex items-center gap-3">
                <CompanyLogo
                  logoUrl={company.logoUrl}
                  name={company.name}
                  sizeClassName="size-14"
                />

                <div className="min-w-0">
                  <h3 className="truncate text-3xl font-bold group-hover:text-primary">
                    {company.name}
                  </h3>

                  <span className="mt-1 inline-block rounded-full bg-secondary px-3 py-1 text-xs text-text-secondary">
                    {company.category}
                  </span>
                </div>
              </div>

              {/* 6-3. 실제 누적 투자 금액 */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <span className="text-xl text-muted-foreground">
                  투자금액
                </span>

                <span className="text-xl font-bold">
                  {formatAmount(company.funding)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default TopStartupsSection;