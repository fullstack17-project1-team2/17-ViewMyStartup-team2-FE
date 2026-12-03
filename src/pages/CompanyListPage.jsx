import { Link } from "react-router-dom";

function CompanyListPage() {
  return <section className="mx-auto max-w-6xl px-6 py-16 text-white"><p className="text-sm text-violet-300">STARTUP DIRECTORY</p><h1 className="mt-3 text-4xl font-bold">스타트업 목록</h1><p className="mt-4 text-zinc-400">기업 비교 화면에서 비교할 기업을 선택할 수 있습니다.</p><Link className="mt-8 inline-flex rounded-lg bg-orange-500 px-5 py-3 font-semibold" to="/compare">기업 비교하러 가기</Link></section>;
}

export default CompanyListPage;
