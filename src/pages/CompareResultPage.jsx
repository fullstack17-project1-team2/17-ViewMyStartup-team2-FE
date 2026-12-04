import { useEffect, useState } from "react";
import { getComparisonResult } from "@/api/comparisonResult";
import CompanyRanking from "@/components/layout/CompanyRanking";
import ComparisonResult from "@/components/layout/ComparisonResult";
import InvestmentModal from "@/components/layout/InvestmentModal";
import SelectedCompany from "@/components/layout/SelectedCompany";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useLocation, Navigate } from "react-router-dom";

// 렌더링할 때마다 새 배열이 만들어지지 않도록 컴포넌트 밖에 둡니다.
const EMPTY_IDS = [];

export default function CompareResultPage() {
  const location = useLocation();

  const myCompanyId = location.state?.myCompanyId ?? null;
  const targetCompanyIds = location.state?.targetCompanyIds ?? EMPTY_IDS;

  const [comparisonResult, setComparisonResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // 렌더링 될 때마다 hook은 같은 순서로 호출 되어야 한다 함
  // 아이디가 없어서 return이 되어버리면 hook이 호출되지 않음
  // 그래서 hook 내부에 넣음
  useEffect(() => {
    if (!myCompanyId || targetCompanyIds.length === 0) return;

    // ignore가 true가 되면 완료되지 못한 이전 요청의 결과를 처리하지 않음.
    let ignore = false;

    async function fetchComparisonResult() {
      setComparisonResult(null);
      setIsLoading(true);
      setErrorMessage("");

      try {
        const data = await getComparisonResult(myCompanyId, targetCompanyIds);

        if (ignore) return;
        setComparisonResult(data);
      } catch (error) {
        if (ignore) return;
        setErrorMessage(
          error?.response?.data?.message ||
            "비교 결과를 불러오는 중 오류가 발생했습니다.",
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchComparisonResult();
    return () => {
      ignore = true;
    };
  }, [myCompanyId, targetCompanyIds]);

  if (!myCompanyId || targetCompanyIds.length === 0) {
    return <Navigate to="/compare" replace />;
  }

  // TODO: 비교 결과 조회 API 연동 시 내 기업 데이터로 교체
  const myCompany = null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <SelectedCompany
        company={comparisonResult?.myCompany}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />

      <ComparisonResult
        result={comparisonResult}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />

      <CompanyRanking myCompanyId={myCompanyId} />

      <Dialog>
        <DialogTrigger
          disabled={!myCompany}
          className="rounded-lg bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          나의 기업에 투자하기
        </DialogTrigger>
        {myCompany && <InvestmentModal company={myCompany} />}
      </Dialog>
    </section>
  );
}
