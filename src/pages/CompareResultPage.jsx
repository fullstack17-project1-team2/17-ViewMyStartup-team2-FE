import { useEffect, useState } from "react";
import { getComparisonResult } from "@/api/comparisonResult";
import ResultModal from "@/components/common/ResultModal";
import CompanyRanking from "@/components/layout/CompanyRanking";
import ComparisonResult from "@/components/layout/ComparisonResult";
import InvestmentModal from "@/components/layout/InvestmentModal";
import SelectedCompany from "@/components/layout/SelectedCompany";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useLocation, useNavigate, Navigate } from "react-router-dom";

// 렌더링할 때마다 새 배열이 만들어지지 않도록 컴포넌트 밖에 둡니다.
const EMPTY_IDS = [];

export default function CompareResultPage() {
  const location = useLocation();

  const myCompanyId = location.state?.myCompanyId ?? null;
  const targetCompanyIds = location.state?.targetCompanyIds ?? EMPTY_IDS;

  const [comparisonResult, setComparisonResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // 투자 모달과 결과 모달은 형제라서, 열림 상태를 이 페이지에서 관리합니다.
  const navigate = useNavigate();
  const [isInvestOpen, setIsInvestOpen] = useState(false);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [investedCompanyId, setInvestedCompanyId] = useState(null);

  function handleInvestSuccess(companyId) {
    setIsInvestOpen(false);
    setInvestedCompanyId(companyId);
    setIsResultOpen(true);
  }

  // 확인 버튼을 눌렀을 때만 이동합니다. replace라서 지금 페이지 기록을 상세 페이지로 바꿉니다.
  function handleResultConfirm() {
    setIsResultOpen(false);
    navigate(`/companies/${investedCompanyId}`, { replace: true });
  }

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

  const loadedCompany = comparisonResult?.myCompany;
  // 조회가 정상적으로 끝났고, 선택한 기업과 ID가 같을 때만 투자할 수 있습니다.
  const myCompany =
    !isLoading && !errorMessage && loadedCompany?.id === myCompanyId
      ? loadedCompany
      : null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <SelectedCompany
        company={comparisonResult?.myCompany}
        targets={comparisonResult?.targets}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />

      <ComparisonResult
        result={comparisonResult}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />

      <CompanyRanking myCompanyId={myCompanyId} />

      <Dialog open={isInvestOpen} onOpenChange={setIsInvestOpen}>
        <div className="mt-8 flex justify-center min-[745px]:mt-10">
          <DialogTrigger asChild>
            <Button
              disabled={!myCompany}
              className="h-12 w-full rounded-full px-8 font-semibold min-[376px]:w-auto min-[376px]:min-w-48"
            >
              나의 기업에 투자하기
            </Button>
          </DialogTrigger>
        </div>
        {myCompany && (
          <InvestmentModal company={myCompany} onSuccess={handleInvestSuccess} />
        )}
      </Dialog>

      <ResultModal
        open={isResultOpen}
        message="투자가 완료되었어요!"
        onConfirm={handleResultConfirm}
        onOpenChange={setIsResultOpen}
      />
    </section>
  );
}
