import { Link, useParams } from "react-router-dom";

function CompanyDetailPage() {
  const { id } = useParams();
  return <section className="mx-auto max-w-6xl px-6 py-16 text-white"><p className="text-sm text-violet-300">COMPANY DETAILS</p><h1 className="mt-3 text-4xl font-bold">기업 상세 정보</h1><p className="mt-4 text-zinc-400">기업 ID: {id}</p><Link className="mt-8 inline-flex rounded-lg border border-zinc-700 px-5 py-3" to="/compare">기업 비교로 돌아가기</Link></section>;
}

export default CompanyDetailPage;
