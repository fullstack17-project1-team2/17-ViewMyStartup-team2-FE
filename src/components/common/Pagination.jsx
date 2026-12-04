import { ChevronLeft, ChevronRight } from "lucide-react";

const MAX_VISIBLE_PAGES = 5;

function Pagination({ page, pageSize, totalCount, onPageChange }) {
  const totalPages = Math.ceil(totalCount / pageSize);

  if (totalPages <= 1) {
    return null;
  }

  // 현재 페이지가 포함된 페이지 그룹
  const startPage =
    Math.floor((page - 1) / MAX_VISIBLE_PAGES) * MAX_VISIBLE_PAGES + 1;

  const endPage = Math.min(startPage + MAX_VISIBLE_PAGES - 1, totalPages);

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );

  const buttonClass =
    "flex size-9 shrink-0 items-center justify-center rounded-lg text-sm transition-colors md:size-11";

  return (
    <nav
      aria-label="목록 페이지네이션"
      className="mt-10 flex flex-wrap items-center justify-center gap-1.5"
    >
      {/* 1. 이전 페이지 */}
      <button
        type="button"
        aria-label="이전 페이지"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={`${buttonClass} bg-secondary text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <ChevronLeft size={20} />
      </button>

      {/* 2. 페이지 번호 */}
      {pages.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          aria-label={`${pageNumber}페이지`}
          aria-current={page === pageNumber ? "page" : undefined}
          onClick={() => onPageChange(pageNumber)}
          className={`${buttonClass} ${
            page === pageNumber
              ? "bg-primary font-semibold text-white hover:bg-primary-hover"
              : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          {pageNumber}
        </button>
      ))}

      {/* 3. 다음 페이지 */}
      <button
        type="button"
        aria-label="다음 페이지"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className={`${buttonClass} bg-secondary text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <ChevronRight size={20} />
      </button>
    </nav>
  );
}

export default Pagination;
