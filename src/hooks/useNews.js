import { useEffect, useState } from "react";

import { getNews } from "../api/news.js";
import { DEFAULT_NEWS_CATEGORY } from "../constants/newsCategories.js";

// 1. 뉴스 조회 커스텀 Hook
export function useNews() {
  // 1-1. 상태 관리
  const [category, setCategory] = useState(
    DEFAULT_NEWS_CATEGORY,
  );

  const [news, setNews] = useState([]);
  const [isMock, setIsMock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 카테고리 변경 시 뉴스 조회
  useEffect(() => {
    const controller = new AbortController();

    async function fetchNews() {
      setLoading(true);
      setError(null);
      setNews([]);
      setIsMock(false);

      try {
        const data = await getNews(
          category,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setNews(data.list);
        setIsMock(data.isMock);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error.response?.data?.message ||
            "뉴스를 불러오지 못했습니다.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchNews();

    // 3. 이전 요청 취소
    return () => {
      controller.abort();
    };
  }, [category]);

  // 4. 컴포넌트에서 사용할 상태 및 함수 반환
  return {
    category,
    setCategory,
    news,
    isMock,
    loading,
    error,
  };
}