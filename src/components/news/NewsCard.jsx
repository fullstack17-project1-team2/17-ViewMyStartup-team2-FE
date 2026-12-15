import { useState } from "react";

// 1. 뉴스 발행일 변환
function formatPublishedAt(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

// 2. 뉴스 링크 검증
function getSafeUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

// 3. 개별 뉴스 카드
export default function NewsCard({
  article,
  category,
  isMock,
}) {
  const [imageError, setImageError] = useState(false);

  const articleUrl = isMock
    ? null
    : getSafeUrl(article.originalLink) ||
      getSafeUrl(article.link);

  const publishedAt = formatPublishedAt(
    article.publishedAt,
  );

  const content = (
    <>
      {/* 3-1. 카테고리 대표 이미지 */}
      <div className="relative aspect-video overflow-hidden bg-neutral-800">
        {!imageError && category.image ? (
          <img
            src={category.image}
            alt=""
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            View My Startup
          </div>
        )}

        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
          대표 이미지
        </span>
      </div>

      {/* 3-2. 뉴스 내용 */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="text-xs font-semibold text-orange-400">
          {category.label}
        </span>

        <h3 className="line-clamp-2 min-h-12 text-base font-bold leading-6 text-white">
          {isMock
            ? article.title.replace(/^\[예시\]\s*/, "")
            : article.title}
        </h3>

        <p className="line-clamp-3 text-sm leading-relaxed text-neutral-400">
          {article.description}
        </p>

        {/* 3-3. 발행일 및 링크 */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-neutral-800 pt-4">
          <span className="text-xs text-neutral-400">
            {isMock
              ? "예시 콘텐츠"
              : publishedAt || "발행일 미제공"}
          </span>

          {articleUrl && (
            <span className="text-xs font-medium text-orange-400">
              기사 보기 ↗
            </span>
          )}
        </div>
      </div>
    </>
  );

  const cardClassName =
    "group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 transition-colors";

  // 4. 실제 뉴스 카드
  if (articleUrl) {
    return (
      <a
        href={articleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${cardClassName} hover:border-orange-500`}
      >
        {content}
      </a>
    );
  }

  // 5. 예시 뉴스 또는 링크가 없는 뉴스
  return (
    <article className={cardClassName}>
      {content}
    </article>
  );
}