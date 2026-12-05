import { SearchX, CloudOff, AlertCircle, RefreshCw } from "lucide-react";

// 1. 목록 상태별 안내 정보
const STATE_CONFIG = {
  empty: {
    Icon: SearchX,
    title: "검색 결과가 없습니다.",
    description: "다른 검색어를 입력해 주세요.",
  },

  error: {
    Icon: CloudOff,
    title: "기업 정보를 불러오지 못했습니다.",
    description: "잠시 후 다시 시도해 주세요.",
  },

  invalid: {
    Icon: AlertCircle,
    title: "검색 조건이 올바르지 않습니다.",
    description: "검색 조건을 다시 확인해 주세요.",
  },
};

// 2. 로딩 Skeleton
function ListSkeleton({ rows }) {
  return (
    <div
      role="status"
      aria-label="기업 목록을 불러오는 중입니다."
      className="space-y-1"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex h-16 items-center gap-4 rounded-sm bg-card px-4 motion-safe:animate-pulse"
        >
          <div className="h-3 w-6 rounded bg-secondary" />

          <div className="size-10 shrink-0 rounded-full bg-secondary" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 rounded bg-secondary" />
            <div className="h-3 w-1/2 rounded bg-secondary" />
          </div>

          <div className="hidden flex-2 space-y-2 md:block">
            <div className="h-3 w-full rounded bg-secondary" />
            <div className="h-3 w-3/4 rounded bg-secondary" />
          </div>

          {Array.from({ length: 4 }, (_, column) => (
            <div
              key={column}
              className="hidden h-3 flex-1 rounded bg-secondary lg:block"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// 3. 공통 목록 상태 컴포넌트
function ListState({ type = "empty", rows = 10, onRetry }) {
  // 3-1. 로딩 상태
  if (type === "loading") {
    return <ListSkeleton rows={rows} />;
  }

  // 3-2. 빈 결과 및 오류 상태
  const config = STATE_CONFIG[type];

  if (!config) {
    return null;
  }

  const { Icon, title, description } = config;

  return (
    <div
      role={type === "empty" ? "status" : "alert"}
      className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-md bg-card px-5 text-center"
    >
      <Icon size={48} aria-hidden="true" className="text-muted-foreground" />

      <h2 className="text-lg font-semibold">{title}</h2>

      <p className="text-sm text-muted-foreground">{description}</p>

      {type === "error" && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <RefreshCw size={16} aria-hidden="true" />
          다시 시도
        </button>
      )}
    </div>
  );
}

export default ListState;
