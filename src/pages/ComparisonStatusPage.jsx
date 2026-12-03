import { Link } from "react-router-dom";

function ComparisonStatusPage() {
  return <section className="mx-auto max-w-6xl px-6 py-16 text-white"><p className="text-sm text-violet-300">COMPARISON STATUS</p><h1 className="mt-3 text-4xl font-bold">비교 현황</h1><p className="mt-4 text-zinc-400">기업 비교 화면에서 기업을 선택하고 비교를 확정해 보세요.</p><Link className="mt-8 inline-flex rounded-lg bg-orange-500 px-5 py-3 font-semibold" to="/compare">기업 비교 시작하기</Link></section>;
}

export default ComparisonStatusPage;
