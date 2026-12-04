import CompanyRanking from "@/components/layout/CompanyRanking";
import InvestmentModal from "@/components/layout/InvestmentModal";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useLocation, Navigate } from "react-router-dom";

export default function CompareResultPage() {
  const location = useLocation();

  const myCompanyId = location.state?.myCompanyId ?? null;
  const targetCompanyIds = location.state?.targetCompanyIds ?? [];

  console.log(myCompanyId);
  console.log(targetCompanyIds);

  if (!myCompanyId || targetCompanyIds.length === 0) {
    return <Navigate to="/compare" replace />;
  }

  // TODO: 비교 결과 조회 API 연동 시 내 기업 데이터로 교체
  const myCompany = null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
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
