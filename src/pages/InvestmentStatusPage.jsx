import { useRef, useState } from "react";

import Pagination from "@/components/common/Pagination";
import ListState from "@/components/common/ListState";
import InvestmentStatusTable from "@/components/investment/InvestmentStatusTable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import useInvestments from "@/hooks/useInvestments";

const PAGE_SIZE = 10;

// 정렬 옵션 (값 형식: "정렬 기준:정렬 방향")
const SORT_OPTIONS = [
  {
    value: "virtualInvestment:desc",
    label: "View My Startup 투자 금액 높은순",
  },
  {
    value: "virtualInvestment:asc",
    label: "View My Startup 투자 금액 낮은순",
  },
  {
    value: "funding:desc",
    label: "실제 누적 투자 금액 높은순",
  },
  {
    value: "funding:asc",
    label: "실제 누적 투자 금액 낮은순",
  },
];

// 빈 화면과 오류 화면의 문구를 화면 가운데에 배치
const MESSAGE_CLASS =
  "flex min-h-[max(15rem,calc(100vh-18rem))] flex-col items-center justify-center gap-2 text-center text-muted-foreground";

function InvestmentStatusPage() {
  // 1. 페이지 상태 관리
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(SORT_OPTIONS[0].value);
  const sectionRef = useRef(null);

  // 2. 정렬 조건 분리
  const [sortBy, order] = sort.split(":");

  // 3. 투자 현황 API 조회
  const { investments, totalCount, loading, error, hasInvestments } =
    useInvestments({
      page,
      pageSize: PAGE_SIZE,
      sortBy,
      order,
    });

  // 4. 투자 현황 상단으로 이동
  const scrollToTop = () => {
    sectionRef.current?.scrollIntoView();
  };

  // 5. 정렬 기준 변경
  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
    scrollToTop();
  };

  // 6. 페이지 이동
  const handlePageChange = (nextPage) => {
    if (nextPage === page) {
      return;
    }

    setPage(nextPage);
    scrollToTop();
  };

  // 7. 상태별 화면
  const renderContent = () => {
    if (loading) {
      return <ListState type="loading" rows={PAGE_SIZE} />;
    }

    if (error) {
      return (
        <div role="alert" className={MESSAGE_CLASS}>
          <p>투자 현황을 불러오지 못했어요.</p>
          <p className="text-sm">페이지를 새로고침해 주세요.</p>
        </div>
      );
    }

    if (!hasInvestments) {
      return (
        <div role="status" className={MESSAGE_CLASS}>
          <p>아직 투자 현황이 없어요.</p>
        </div>
      );
    }

    return (
      <>
        <InvestmentStatusTable investments={investments} />

        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={totalCount}
          onPageChange={handlePageChange}
        />
      </>
    );
  };

  return (
    <section ref={sectionRef} className="vms-container vms-page">
      {/* 8. 제목 및 정렬 */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="shrink-0 text-xl font-bold md:text-2xl">투자 현황</h1>

        {hasInvestments && !error && (
          <Select value={sort} onValueChange={handleSortChange}>
            <SelectTrigger
              aria-label="투자 현황 정렬 기준"
              className="w-full shrink-0 sm:w-60 border-muted-foreground/60 bg-transparent px-3 data-[size=default]:h-10 md:w-66 md:data-[size=default]:h-12 dark:bg-transparent"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent
              position="popper"
              align="end"
              sideOffset={4}
              className="w-(--radix-select-trigger-width) border border-muted-foreground/60 bg-background ring-0"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <SelectItem
                  key={value}
                  value={value}
                  className="justify-center rounded-none border-b border-muted-foreground/60 px-2 py-2.5 last:border-b-0 [&>span:first-child]:hidden"
                >
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* 9. 투자 현황 목록 */}
      {renderContent()}
    </section>
  );
}

export default InvestmentStatusPage;
