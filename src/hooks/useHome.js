import { useEffect, useState } from "react";
import { getHomeSummary } from "../api/home.js";

export function useHome() {
  // 1. 데이터 및 화면 상태 관리
  const [statistics, setStatistics] = useState(null);
  const [topStartups, setTopStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 랜딩페이지 데이터 조회
  useEffect(() => {
    const controller = new AbortController();

    async function fetchHomeSummary() {
      setLoading(true);
      setError(null);

      try {
        const data = await getHomeSummary(
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        // 3. 정상 응답 저장
        setStatistics(data.statistics);
        setTopStartups(data.topStartups);
      } catch (err) {
        // 4. 취소된 요청 제외
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err.response?.data?.message ||
            "랜딩페이지 데이터를 불러오지 못했습니다.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchHomeSummary();

    // 5. 컴포넌트 종료 시 요청 취소
    return () => {
      controller.abort();
    };
  }, []);

  // 6. 조회 결과 반환
  return {
    statistics,
    topStartups,
    loading,
    error,
  };
}