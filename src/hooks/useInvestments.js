import { useEffect, useState } from "react";

import { getInvestments } from "../api/investment";

function useInvestments({ page, pageSize, sortBy, order }) {
  // 1. API 응답 상태 관리
  const [investments, setInvestments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. 전체 기업의 가상 투자 존재 여부 (null: 아직 판단하지 않음)
  const [hasInvestments, setHasInvestments] = useState(null);

  // 3. 투자 현황 조회
  useEffect(() => {
    const controller = new AbortController();

    async function fetchInvestments() {
      setLoading(true);
      setError(null);

      try {
        const data = await getInvestments(
          { page, size: pageSize, sortBy, order },
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        // 3-1. 정상 응답 저장
        setInvestments(data.list);
        setTotalCount(data.totalCount);

        // 3-2. 최초 조회는 가상 투자 금액 내림차순이므로 첫 번째 기업의 금액이 가장 큼
        const hasAmount =
          data.list.length > 0 && BigInt(data.list[0].virtualInvestment) > 0n;

        // 최초 판단 결과(true/false)는 이후 조회에서도 유지
        setHasInvestments((prev) => prev ?? hasAmount);
      } catch (err) {
        // 3-3. 취소된 요청은 오류 처리하지 않음
        if (controller.signal.aborted) {
          return;
        }

        setInvestments([]);
        setTotalCount(0);
        setError(err);
      } finally {
        // 3-4. 로딩 상태 종료
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchInvestments();

    // 4. 이전 API 요청 취소
    return () => {
      controller.abort();
    };
  }, [page, pageSize, sortBy, order]);

  // 5. 조회 결과 반환
  return {
    investments,
    totalCount,
    loading,
    error,
    hasInvestments,
  };
}

export default useInvestments;
