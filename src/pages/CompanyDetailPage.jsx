// 기업 상세 페이지
// 1.기업 요약 정보 (누적 투자 금액, 매출액, 고용 인원)
// 2.기업 소개
// 3.가상 투자 내역 목록 (투자자명, 순위, 투자 금액, 투자 코멘트)
// 4.페이지네이션, 수정/삭제 버튼, 투자 내역 없음 빈 화면

import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCompanyDetail, getCompanyInvestments } from "../api/investment";
import InvestmentModalEdit from "../components/layout/InvestmentModalEdit";
import InvestmentModalDelete from "../components/layout/InvestmentModalDelete";
import { Button } from "../components/ui/button";
import InvestmentModal from "../components/layout/InvestmentModal";
import { Dialog, DialogTrigger } from "../components/ui/dialog";

const PAGE_SIZE = 5;

function formatWonAmount(rawAmount) {
  const num = Number(rawAmount ?? 0);
  if (!Number.isFinite(num)) return "0원";
  if (num >= 100_000_000) {
    const eok = num / 100_000_000;
    return `${Number.isInteger(eok) ? eok : eok.toFixed(1)}억 원`;
  }
  return `${num.toLocaleString()}원`;
}

export default function CompanyDetailPage() {
  const { id } = useParams();
  const companyId = Number(id);

  const [company, setCompany] = useState(null);
  const [investments, setInvestments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalVirtualInvestment, setTotalVirtualInvestment] = useState("0");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [editingTarget, setEditingTarget] = useState(null);
  const [deletingTarget, setDeletingTarget] = useState(null);
  const [isInvestOpen, setIsInvestOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const loadDetailAndInvestments = useCallback(async () => {
    if (!Number.isInteger(companyId) || companyId < 1) {
      setErrorMsg("유효하지 않은 기업 ID입니다.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const [detailData, investmentData] = await Promise.all([
        getCompanyDetail(companyId),
        getCompanyInvestments(companyId, { page, size: PAGE_SIZE }),
      ]);

      const newTotalCount = Number(investmentData?.totalCount ?? 0);
      const newTotalPages = Math.max(1, Math.ceil(newTotalCount / PAGE_SIZE));

      setCompany(detailData);
      setTotalCount(newTotalCount);
      setTotalVirtualInvestment(investmentData?.totalVirtualInvestment ?? "0");

      // 현재 페이지가 전체 페이지 수를 초과하는 경우
      if (page > newTotalPages) {
        setPage(newTotalPages);
        return;
      }

      setInvestments(
        Array.isArray(investmentData?.list) ? investmentData.list : [],
      );
    } catch (error) {
      setErrorMsg(
        error?.response?.data?.message ||
          "기업 상세 정보를 불러오는 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  }, [companyId, page]);

  useEffect(() => {
    loadDetailAndInvestments();
  }, [loadDetailAndInvestments]);

  function handleInvestSuccess() {
    setIsInvestOpen(false);

    if (page === 1) {
      loadDetailAndInvestments();
    } else {
      setPage(1);
    }
  }

  function CompanyBadge({ name, logoUrl, className = "h-7 w-7 text-xs" }) {
    const [imgError, setImgError] = useState(false);

    if (logoUrl && !imgError) {
      return (
        <img
          src={logoUrl}
          alt={`${name} 로고`}
          onError={() => setImgError(true)}
          className={`shrink-0 rounded-full border border-zinc-700 bg-zinc-900 object-cover ${className}`}
        />
      );
    }

    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/15 font-bold text-violet-300 ${className}`}
      >
        {name?.slice(0, 1) || "?"}
      </span>
    );
  }

  return (
    <div className="min-h-screen w-full bg-black text-white">
      <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        {loading && !company ? (
          <div className="py-20 text-center text-zinc-400">
            기업 상세 정보를 불러오는 중입니다...
          </div>
        ) : errorMsg ? (
          <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-6 text-center text-red-300">
            {errorMsg}
          </div>
        ) : (
          <>
            {/* 상단 기업 헤더 */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
              <div className="flex items-center gap-3.5">
                <CompanyBadge
                  name={company?.name}
                  logoUrl={company?.logoUrl}
                  className="h-12 w-12 rounded-xl text-base text-orange-400"
                />
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {company?.name}
                  </h1>
                  <p className="text-sm text-zinc-400">{company?.category}</p>
                </div>
              </div>
            </div>

            {/* 주요 지표 카드 */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-sm  bg-[#2E2E2E] p-4">
                <p className="text-xs text-zinc-400">누적 투자 금액</p>
                <p className="text-xs font-bold text-white">
                  {formatWonAmount(company?.funding)}
                </p>
              </div>
              <div className="flex items-center justify-between rounded-sm  bg-[#2E2E2E] p-4">
                <p className="text-xs text-zinc-400">매출액</p>
                <p className="text-xs font-bold text-white">
                  {formatWonAmount(company?.revenue)}
                </p>
              </div>
              <div className="flex items-center justify-between rounded-sm  bg-[#2E2E2E] p-4">
                <p className="text-xs text-zinc-400">고용 인원</p>
                <p className="text-xs font-bold text-white">
                  {Number(company?.employees ?? 0).toLocaleString()}명
                </p>
              </div>
            </div>

            {/* 기업 소개 */}
            <div className="mt-6 rounded-sm  bg-[#2E2E2E] p-8">
              <p className="text-xs font-bold text-white">기업 소개</p>
              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-zinc-300">
                {company?.description}
              </p>
            </div>

            {/* View My Startup에서 받은 투자 내역 */}
            <div className="w-full mt-8 rounded-lg">
              <div className="mb-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-white">
                    View My Startup에서 받은 투자
                  </h2>

                  <Dialog open={isInvestOpen} onOpenChange={setIsInvestOpen}>
                    <DialogTrigger asChild>
                      <Button
                        disabled={!company}
                        className="h-9 rounded-full bg-[#FF6238] px-5
                     text-xs font-semibold text-white
                     hover:bg-orange-600"
                      >
                        기업 투자하기
                      </Button>
                    </DialogTrigger>

                    {company && (
                      <InvestmentModal
                        company={company}
                        onSuccess={handleInvestSuccess}
                      />
                    )}
                  </Dialog>
                </div>

                <hr className="my-2.5 border-zinc-800" />

                {totalCount > 0 && (
                  <p className="text-xs font-bold text-zinc-400">
                    총 {formatWonAmount(totalVirtualInvestment)} ({totalCount}{" "}
                    건)
                  </p>
                )}
              </div>

              {investments.length === 0 ? (
                /* 3. 투자 현황 - 투자 내역이 없는 경우 */
                <div className="w-full rounded-lg border border-dashed border-zinc-800 bg-zinc-950/60 px-6 py-14 text-center">
                  <p className="text-sm font-medium text-zinc-300">
                    아직 투자한 기업이 없어요.
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    버튼을 눌러 기업에 투자해보세요!
                  </p>
                </div>
              ) : (
                <>
                  <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-sm">
                      <thead>
                        <tr className="bg-[#2E2E2E] text-xs font-semibold text-zinc-400">
                          <th className="rounded-l-sm px-3 py-3 text-center">
                            투자자 이름
                          </th>
                          <th className="px-3 py-3 text-left">순위</th>
                          <th className="px-3 py-3 text-right">투자 금액</th>
                          <th className="px-3 py-3 text-center">투자 코멘트</th>
                          <th className="rounded-r-sm px-3 py-3 text-right"></th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-zinc-800/70  bg-[#2E2E2E] ">
                        {" "}
                        <tr aria-hidden="true">
                          <td colSpan={5} className="h-3 bg-black p-0" />
                        </tr>
                        {investments.map((item, idx) => {
                          const rank = (page - 1) * PAGE_SIZE + idx + 1;

                          return (
                            <tr
                              key={item.id}
                              className="border-b border-[#383838] hover:bg-[#292929]"
                            >
                              <td className="px-3 py-3.5 text-xs text-center font-medium text-white">
                                {item.investorName}
                              </td>

                              <td className="px-3 py-3.5 text-xs  text-zinc-400">
                                {rank}위
                              </td>
                              <td className="px-3 py-3.5 text-xs text-right tabular-nums text-white">
                                {formatWonAmount(item.amount)}
                              </td>
                              <td className="max-w-xs px-3 py-3.5 text-xs  text-zinc-300">
                                <p className="line-clamp-2">{item.comment}</p>
                              </td>
                              <td className="px-3 py-3.5 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingTarget(item)}
                                    className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
                                  >
                                    수정하기
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeletingTarget(item)}
                                    className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 transition hover:border-red-500/60 hover:bg-red-950/40 hover:text-red-300"
                                  >
                                    삭제하기
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {totalCount > PAGE_SIZE && (
                    <div className="mt-5 flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900 text-xs disabled:opacity-40"
                      >
                        &lt;
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setPage(num)}
                            className={`h-8 min-w-8 rounded-lg px-2 text-xs font-medium ${
                              page === num
                                ? "bg-orange-500 text-white"
                                : "border border-zinc-800 bg-zinc-900 text-zinc-300"
                            }`}
                          >
                            {num}
                          </button>
                        ),
                      )}
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900 text-xs disabled:opacity-40"
                      >
                        &gt;
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </section>

      <InvestmentModalEdit
        isOpen={Boolean(editingTarget)}
        company={company}
        investment={editingTarget}
        onClose={() => setEditingTarget(null)}
        onSuccess={loadDetailAndInvestments}
      />

      <InvestmentModalDelete
        isOpen={Boolean(deletingTarget)}
        investment={deletingTarget}
        onClose={() => setDeletingTarget(null)}
        onSuccess={loadDetailAndInvestments}
      />
    </div>
  );
}
