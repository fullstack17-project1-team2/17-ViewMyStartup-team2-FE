import { Link } from "react-router-dom";

function InvestmentStatusPage() {
  return <section className="mx-auto max-w-6xl px-6 py-16 text-white"><p className="text-sm text-violet-300">INVESTMENT STATUS</p><h1 className="mt-3 text-4xl font-bold">투자 현황</h1><p className="mt-4 text-zinc-400">가상 투자 현황 화면을 준비하고 있습니다.</p><Link className="mt-8 inline-flex rounded-lg border border-zinc-700 px-5 py-3" to="/">홈으로 돌아가기</Link></section>;
}

export default InvestmentStatusPage;
