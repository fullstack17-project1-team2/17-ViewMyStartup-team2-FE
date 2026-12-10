import { useNews } from "../../hooks/useNews.js";
import {
  DEFAULT_NEWS_CATEGORY,
  NEWS_CATEGORIES,
} from "../../constants/newsCategories.js";

import NewsCard from "./NewsCard.jsx";
import NewsCategoryTabs from "./NewsCategoryTabs.jsx";

// 1. 스타트업 뉴스 섹션
export default function NewsSection() {
  const {
    category,
    setCategory,
    news,
    isMock,
    loading,
    error,
  } = useNews();

  // 2. 현재 카테고리 정보
  const selectedCategory =
    NEWS_CATEGORIES.find(
      (item) => item.value === category,
    ) ||
    NEWS_CATEGORIES.find(
      (item) => item.value === DEFAULT_NEWS_CATEGORY,
    );
  // 2-1. 전체 카테고리 대표 이미지 목록
  const allNewsImages = [
    "/images/news/startup.png",
    "/images/news/venture.png",
    "/images/news/ai.png",
    ];
  // 2-2. 뉴스 개수에 따른 동적 그리드 설정
  const newsGridClass =
    news.length === 1
      ? "md:grid-cols-1"
      : news.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-3";


  return (
    <section
      aria-labelledby="news-heading"
      className="my-10 text-white"
    >
      {/* 3. 섹션 제목 */}
      <div className="mb-5">
        <h2
          id="news-heading"
          className="border-l-4 border-orange-500 pl-3 text-4xl font-bold"
        >
          스타트업 뉴스
        </h2>

        <p className="mt-3 text-sm text-neutral-400">
          스타트업 생태계의 새로운 소식을 만나보세요.
        </p>
      </div>

      {/* 4. 카테고리 선택 */}
      <div className="mb-6">
        <NewsCategoryTabs
          category={category}
          onCategoryChange={setCategory}
        />
      </div>

      {/* 5. 로딩 상태 */}
      {loading && (
        <div
          role="status"
          className="grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          <span className="sr-only">
            뉴스를 불러오는 중입니다.
          </span>

          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900"
            >
              <div className="aspect-video bg-neutral-800" />

              <div className="space-y-4 p-5">
                <div className="h-3 w-20 rounded bg-neutral-800" />
                <div className="h-5 w-full rounded bg-neutral-800" />
                <div className="h-4 w-3/4 rounded bg-neutral-800" />
                <div className="h-4 w-full rounded bg-neutral-800" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. 오류 상태 */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-neutral-800 py-16 text-center text-sm text-neutral-400"
        >
          {error}
        </div>
      )}

      {/* 7. 검색 결과 없음 */}
      {!loading && !error && news.length === 0 && (
        <div className="rounded-xl border border-neutral-800 py-16 text-center text-sm text-neutral-400">
          해당 카테고리의 뉴스가 없습니다.
        </div>
      )}

      {/* 8. 정상 뉴스 데이터 */}
      {!loading && !error && news.length > 0 && (
        <>
          {isMock && (
            <p className="mb-4 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm text-orange-300">
              현재 예시 뉴스 콘텐츠를 제공하고 있습니다.
            </p>
          )}

          <div className={`grid grid-cols-1 gap-5 ${newsGridClass}`}>
            {news.map((article, index) => (
              <NewsCard
                key={`${category}-${article.link || index}-${index}`}
                article={article}
                category={{
                  ...selectedCategory,
                  image:
                    category === "all"
                      ? allNewsImages[index % allNewsImages.length]
                      : selectedCategory.image,
                }}
                isMock={isMock}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}