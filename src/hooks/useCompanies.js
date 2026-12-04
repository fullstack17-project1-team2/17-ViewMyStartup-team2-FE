import { useEffect, useState } from "react";

import { getCompanies } from "../api/comparison";

function useCompanies({ page, pageSize, keyword, sortBy, order }) {
  // 1. API 응답 상태 관리
  const [companies, setCompanies] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. API 재요청 상태
  const [retryCount, setRetryCount] = useState(0);

  // 3. 기업 목록 조회
  useEffect(() => {
    const controller = new AbortController();

    async function fetchCompanies() {
      setLoading(true);
      setError(null);

      try {
        // 3-1. API 요청 조건
        const params = {
          page,
          size: pageSize,
          sortBy,
          order,
        };

        if (keyword.trim()) {
          params.keyword = keyword.trim();
        }

        // 3-2. API 요청
        const data = await getCompanies(params, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        // 3-3. 정상 응답 저장
        setCompanies(data.list);
        setTotalCount(data.totalCount);
      } catch (err) {
        // 3-4. 취소된 요청은 오류 처리하지 않음
        if (controller.signal.aborted) {
          return;
        }

        setCompanies([]);
        setTotalCount(0);
        setError(err);
      } finally {
        // 3-5. 로딩 상태 종료
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCompanies();

    // 4. 이전 API 요청 취소
    return () => {
      controller.abort();
    };
  }, [page, pageSize, keyword, sortBy, order, retryCount]);

  // 5. API 재요청
  const retry = () => {
    setRetryCount((prev) => prev + 1);
  };

  // 6. 조회 결과 및 함수 반환
  return {
    companies,
    totalCount,
    loading,
    error,
    retry,
  };
}

export default useCompanies;
