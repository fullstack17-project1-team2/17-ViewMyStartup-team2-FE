import { Building2, Coins, Scale } from "lucide-react";
import formatAmount from "../../utils/formatAmount.js";

function StatisticsSection({ statistics, loading, error }) {
  // 1. 통계 카드 데이터 구성
  const items = [
    {
      id: "companies",
      icon: Building2,
      label: "등록한 스타트업",
      value: statistics
        ? `${statistics.companyCount.toLocaleString("ko-KR")}개`
        : "-",
    },
    {
      id: "investment",
      icon: Coins,
      label: "누적 가상 투자 금액",
      value: statistics
        ? formatAmount(statistics.totalVirtualInvestment)
        : "-",
    },
    {
      id: "comparison",
      icon: Scale,
      label: "기업 비교 횟수",
      value: statistics
        ? `${statistics.totalComparisonCount.toLocaleString("ko-KR")}회`
        : "-",
    },
  ];

  return (
    <section
      aria-label="주요 서비스 통계"
      aria-busy={loading}
    >
      {/* 2. 통계 카드 */}
      <div className="grid gap-4 md:grid-cols-3">
        {items.map(({ id, icon: Icon, label, value }) => (
          <div
            key={id}
            className="flex min-h-30 items-center gap-5 rounded-xl border border-border bg-card px-6 py-7"
          >
            {/* 통계 아이콘 */}
            <Icon
              size={44}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />

            {/* 통계 이름 및 수치 */}
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">
                {label}
              </p>

              <p className="mt-1 wrap-break-words text-2xl font-bold tabular-nums lg:text-3xl">
                {loading ? "조회 중..." : error ? "-" : value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 3. 조회 실패 안내 */}
      {error && (
        <p
          role="alert"
          className="mt-3 text-sm text-muted-foreground"
        >
          통계 데이터를 불러오지 못했습니다.
        </p>
      )}
    </section>
  );
}

export default StatisticsSection;