import { Search, X } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

import { COMPANY_SORT_OPTIONS } from "../../constants/companySortOptions";

function CompanyListToolbar({
  searchInput,
  onSearchInputChange,
  onSearch,
  onClearSearch,
  sort,
  onSortChange,
}) {
  return (
    <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* 1. 페이지 제목 */}
      <h1 className="shrink-0 text-xl font-bold md:text-2xl">
        전체 스타트업 목록
      </h1>

      {/* 2. 검색창 및 정렬 영역 */}
      <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
        {/* 2-1. 기업 검색 폼 */}
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
          className="relative min-w-0 w-full lg:w-100"
        >
          {/* 돋보기 검색 버튼 */}
          <button
            type="submit"
            aria-label="기업 검색"
            title="검색"
            className="absolute left-1 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <Search size={18} aria-hidden="true" />
          </button>

          {/* 검색어 입력창 */}
          <input
            type="text"
            enterKeyHint="search"
            aria-label="기업명 또는 카테고리 검색"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="검색어를 입력해주세요"
            className="h-12 w-full rounded-lg border border-input bg-transparent pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />

          {/* 검색어 초기화 버튼 */}
          {searchInput && (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={onClearSearch}
              className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </form>

        {/* 2-2. 기업 정렬 Select */}
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger
            aria-label="기업 정렬 기준"
            className="data-[size=default]:h-12 w-full shrink-0 bg-transparent dark:bg-transparent sm:w-50"
          >
            <SelectValue placeholder="정렬 기준 선택" />
          </SelectTrigger>

          <SelectContent position="popper" align="end">
            {COMPANY_SORT_OPTIONS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default CompanyListToolbar;
