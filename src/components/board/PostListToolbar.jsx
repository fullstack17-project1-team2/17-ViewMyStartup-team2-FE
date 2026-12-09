import { Search, X } from "lucide-react";

import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

import { POST_SORT_OPTIONS } from "../../constants/postSortOptions";

function PostListToolbar({
  searchInput,
  onSearchInputChange,
  onSearch,
  onClearSearch,
  sort,
  onSortChange,
  showControls,
}) {
  return (
    <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      {/* 1. 페이지 제목 및 설명 */}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold md:text-3xl">자유게시판</h1>

        <p className="mt-2 text-sm text-text-secondary">
          스타트업, 투자, 서비스 등 자유롭게 의견을 나누는 공간입니다.
        </p>
      </div>

      {/* 2. 검색창, 정렬, 작성 버튼 */}
      {showControls && (
        <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
          {/* 2-1. 게시글 검색 폼 */}
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              onSearch();
            }}
            className="relative w-full min-w-0 xl:w-64"
          >
            {/* 돋보기 검색 버튼 */}
            <button
              type="submit"
              aria-label="게시글 검색"
              title="검색"
              className="absolute left-1 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <Search size={18} aria-hidden="true" />
            </button>

            {/* 검색어 입력창 */}
            <input
              type="text"
              enterKeyHint="search"
              aria-label="게시글 제목 또는 본문 검색"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder="검색어 입력"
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

          {/* 2-2. 게시글 정렬 Select */}
          <Select value={sort} onValueChange={onSortChange}>
            <SelectTrigger
              aria-label="게시글 정렬 기준"
              className="data-[size=default]:h-12 w-full shrink-0 bg-transparent dark:bg-transparent sm:w-40"
            >
              <SelectValue placeholder="정렬 기준 선택" />
            </SelectTrigger>

            <SelectContent position="popper" align="end">
              {POST_SORT_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* 2-3. 작성 버튼 (등록 모달 구현 후 연결 예정) */}
          <Button type="button" className="h-12 px-5 text-white">
            게시글 작성하기
          </Button>
        </div>
      )}
    </div>
  );
}

export default PostListToolbar;
