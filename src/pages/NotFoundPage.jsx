import { Link } from "react-router-dom";

function NotFoundPage() {
  return <section className="mx-auto max-w-6xl px-6 py-16 text-white"><p className="text-sm text-violet-300">404</p><h1 className="mt-3 text-4xl font-bold">페이지를 찾을 수 없습니다.</h1><Link className="mt-8 inline-flex rounded-lg bg-orange-500 px-5 py-3 font-semibold" to="/">메인으로 이동</Link></section>;
}

export default NotFoundPage;
