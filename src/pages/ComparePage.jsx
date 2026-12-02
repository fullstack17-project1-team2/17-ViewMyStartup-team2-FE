import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Clock3, RotateCcw, Search, X } from "lucide-react";

import { confirmComparison, getCompanies } from "../api/comparison";

const SELECTION_STORAGE_KEY = "vms:comparison-selection:v1";
const RESULT_STORAGE_KEY = "vms:comparison-result:v1";
const MAX_TARGETS = 5;

function readJson(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function readSelection() {
  const saved = readJson(SELECTION_STORAGE_KEY, {});
  const myCompanyId = Number(saved.myCompanyId) || null;
  const targetCompanyIds = Array.isArray(saved.targetCompanyIds)
    ? [...new Set(saved.targetCompanyIds.map(Number).filter(Number.isInteger))]
        .filter((id) => id !== myCompanyId)
        .slice(0, MAX_TARGETS)
    : [];

  return {
    myCompanyId,
    targetCompanyIds,
    recentCompanyIds: Array.isArray(saved.recentCompanyIds)
      ? [...new Set(saved.recentCompanyIds.map(Number).filter(Number.isInteger))].slice(0, 6)
      : [],
  };
}

function formatWon(value) {
  if (value === null || value === undefined) return "정보 없음";
  try {
    return `₩${new Intl.NumberFormat("ko-KR").format(BigInt(value))}`;
  } catch {
    return "정보 없음";
  }
}

function CompanyMark({ company, small = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const name = company.name || "기업";
  const sizeClass = small ? "h-10 w-10 text-sm" : "h-12 w-12 text-base";
  const logoUrl = company.logoUrl
    ? company.logoUrl.startsWith("/")
      ? `${import.meta.env.VITE_API_URL || "http://localhost:3000"}${company.logoUrl}`
      : company.logoUrl
    : null;

  return (
    <span className={`inline-flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-600 font-semibold text-white`}>
      {logoUrl && !imageFailed ? (
        <img
          src={logoUrl}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  );
}

function ComparePage() {
  const [companies, setCompanies] = useState([]);
  const [selection, setSelection] = useState(readSelection);
  const [result, setResult] = useState(() => readJson(RESULT_STORAGE_KEY, null));
  const [search, setSearch] = useState("");
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    getCompanies({ page: 1, size: 100, sortBy: "funding", order: "desc" })
      .then(async ({ list = [], totalCount = list.length } = {}) => {
        const pageCount = Math.ceil(totalCount / 100);
        const remainingPages = await Promise.all(
          Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
            getCompanies({
              page: index + 2,
              size: 100,
              sortBy: "funding",
              order: "desc",
            }),
          ),
        );
        if (active) setCompanies([...list, ...remainingPages.flatMap((page) => page.list || [])]);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "기업 목록을 불러오지 못했습니다. 백엔드 서버와 데이터베이스 연결을 확인해 주세요.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingCompanies(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      selection.myCompanyId ||
      selection.targetCompanyIds.length ||
      selection.recentCompanyIds.length
    ) {
      localStorage.setItem(SELECTION_STORAGE_KEY, JSON.stringify(selection));
    } else {
      localStorage.removeItem(SELECTION_STORAGE_KEY);
    }
  }, [selection]);

  const companiesById = useMemo(
    () => new Map(companies.map((company) => [company.id, company])),
    [companies],
  );
  const filteredCompanies = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("ko-KR");
    if (!normalizedSearch) return companies;
    return companies.filter((company) =>
      `${company.name} ${company.category}`
        .toLocaleLowerCase("ko-KR")
        .includes(normalizedSearch),
    );
  }, [companies, search]);
  const selectedTargets = selection.targetCompanyIds
    .map((id) => companiesById.get(id))
    .filter(Boolean);
  const myCompany = companiesById.get(selection.myCompanyId);
  const recentCompanies = selection.recentCompanyIds
    .map((id) => companiesById.get(id))
    .filter(Boolean);

  function markRecentlySelected(companyId, recentCompanyIds) {
    return [companyId, ...recentCompanyIds.filter((id) => id !== companyId)].slice(0, 6);
  }

  function clearResult() {
    setResult(null);
    localStorage.removeItem(RESULT_STORAGE_KEY);
  }

  function chooseMyCompany(companyId) {
    setSelection((current) => ({
      ...current,
      myCompanyId: companyId,
      targetCompanyIds: current.targetCompanyIds.filter((id) => id !== companyId),
      recentCompanyIds: markRecentlySelected(companyId, current.recentCompanyIds),
    }));
    clearResult();
    setError("");
    setNotice("");
  }

  function toggleTarget(companyId) {
    setError("");
    setNotice("");

    if (selection.myCompanyId === companyId) {
      setNotice("내 기업은 비교 대상에 추가할 수 없습니다.");
      return;
    }

    const alreadySelected = selection.targetCompanyIds.includes(companyId);
    if (!alreadySelected && selection.targetCompanyIds.length >= MAX_TARGETS) {
      setNotice(`비교 대상은 최대 ${MAX_TARGETS}개까지 선택할 수 있습니다.`);
      return;
    }

    setSelection((current) => ({
      ...current,
      targetCompanyIds: alreadySelected
        ? current.targetCompanyIds.filter((id) => id !== companyId)
        : [...current.targetCompanyIds, companyId],
      recentCompanyIds: markRecentlySelected(companyId, current.recentCompanyIds),
    }));
    clearResult();
  }

  function clearSelections() {
    setSelection({ myCompanyId: null, targetCompanyIds: [], recentCompanyIds: [] });
    clearResult();
    setError("");
    setNotice("");
  }

  async function submitComparison() {
    if (!selection.myCompanyId) {
      setNotice("먼저 내 기업을 선택해 주세요.");
      return;
    }
    if (selection.targetCompanyIds.length === 0) {
      setNotice("비교할 기업을 한 곳 이상 선택해 주세요.");
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const data = await confirmComparison({
        myCompanyId: selection.myCompanyId,
        targetCompanyIds: selection.targetCompanyIds,
      });
      const savedResult = {
        ...data,
        comparedAt: new Date().toISOString(),
      };
      setResult(savedResult);
      localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(savedResult));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "비교를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-9rem)] bg-[#09090b] px-4 py-10 text-white sm:px-8 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 flex flex-col gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.24em] text-violet-400">COMPARE YOUR PICKS</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">관심 기업을 골라 비교해 보세요</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
              내 기업 한 곳과 비교할 기업을 최대 다섯 곳까지 선택할 수 있습니다. 선택은 이 브라우저에 저장되고, 비교를 확정하면 누적 현황에 반영됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={clearSelections}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-white/15 px-4 text-sm text-zinc-300 transition hover:border-white/30 hover:text-white sm:self-auto"
          >
            <RotateCcw size={16} aria-hidden="true" />
            선택 초기화
          </button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
            <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-lg font-semibold">기업 선택</h2>
                <p className="mt-1 text-sm text-zinc-500">기업을 검색하고 내 기업 또는 비교 대상으로 지정하세요.</p>
              </div>
              <label className="relative block w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={17} aria-hidden="true" />
                <span className="sr-only">기업 검색</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="기업명 또는 분야 검색"
                  className="h-10 w-full rounded-lg border border-white/10 bg-black/30 pl-10 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                />
              </label>
            </div>

            {notice && (
              <p role="status" className="mx-5 mt-5 rounded-lg border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-200 sm:mx-6">
                {notice}
              </p>
            )}
            {error && (
              <p role="alert" className="mx-5 mt-5 rounded-lg border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200 sm:mx-6">
                {error}
              </p>
            )}

            {loadingCompanies ? (
              <div className="p-10 text-center text-sm text-zinc-400">기업 목록을 불러오는 중입니다…</div>
            ) : filteredCompanies.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-400">
                {companies.length ? "검색 결과가 없습니다." : "표시할 기업이 없습니다."}
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.07]">
                {filteredCompanies.map((company) => {
                  const isMyCompany = selection.myCompanyId === company.id;
                  const isTarget = selection.targetCompanyIds.includes(company.id);
                  return (
                    <li key={company.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <CompanyMark company={company} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{company.name}</p>
                          <p className="mt-1 truncate text-sm text-zinc-500">{company.category}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 pl-[3.75rem] sm:pl-0">
                        <button
                          type="button"
                          aria-pressed={isMyCompany}
                          onClick={() => chooseMyCompany(company.id)}
                          className={`h-9 rounded-lg border px-3 text-xs font-medium transition ${isMyCompany ? "border-violet-400 bg-violet-500/15 text-violet-200" : "border-white/15 text-zinc-300 hover:border-violet-400/60 hover:text-white"}`}
                        >
                          {isMyCompany ? "내 기업 선택됨" : "내 기업으로"}
                        </button>
                        <button
                          type="button"
                          aria-pressed={isTarget}
                          disabled={isMyCompany}
                          onClick={() => toggleTarget(company.id)}
                          className={`h-9 rounded-lg border px-3 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${isTarget ? "border-orange-400/60 bg-orange-500/10 text-orange-200" : "border-white/15 text-zinc-300 hover:border-orange-400/60 hover:text-white"}`}
                        >
                          {isTarget ? "비교 선택됨" : "비교 대상으로"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <aside className="space-y-5 lg:sticky lg:top-6">
            <section className="rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">비교할 기업</h2>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-zinc-300">
                  {selection.targetCompanyIds.length}/{MAX_TARGETS}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-violet-400/25 bg-violet-500/[0.07] p-4">
                  <p className="mb-3 text-xs font-medium tracking-wide text-violet-300">내 기업</p>
                  {myCompany ? (
                    <div className="flex items-center gap-3">
                      <CompanyMark company={myCompany} small />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{myCompany.name}</p>
                        <p className="mt-1 text-xs text-zinc-500">{myCompany.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelection((current) => ({ ...current, myCompanyId: null }));
                          clearResult();
                        }}
                        aria-label="내 기업 선택 취소"
                        className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-500">목록에서 내 기업을 선택해 주세요.</p>
                  )}
                </div>

                <div>
                  <p className="mb-3 text-xs font-medium tracking-wide text-orange-200">비교 대상</p>
                  {selectedTargets.length ? (
                    <ul className="space-y-2">
                      {selectedTargets.map((company) => (
                        <li key={company.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
                          <CompanyMark company={company} small />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{company.name}</p>
                            <p className="mt-1 text-xs text-zinc-500">{company.category}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleTarget(company.id)}
                            aria-label={`${company.name} 비교 선택 취소`}
                            className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
                          >
                            <X size={16} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-dashed border-white/15 px-4 py-5 text-center text-sm text-zinc-500">
                      비교할 기업을 한 곳 이상 골라 주세요.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={submitComparison}
                  disabled={submitting || loadingCompanies || !selection.myCompanyId || !selection.targetCompanyIds.length}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#ff4b2b] px-4 text-sm font-semibold text-white transition hover:bg-[#ff5d3e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? "비교 중…" : "비교 확정하기"}
                  {!submitting && <ArrowRight size={17} aria-hidden="true" />}
                </button>
                <p className="text-center text-xs leading-5 text-zinc-600">
                  선택 중에는 카운트가 바뀌지 않고, 비교를 확정할 때만 누적됩니다.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Clock3 size={16} className="text-violet-300" aria-hidden="true" />
                <h2 className="text-sm font-semibold">최근 선택 기업</h2>
              </div>
              {recentCompanies.length ? (
                <ul className="mt-4 space-y-2">
                  {recentCompanies.map((company) => {
                    const selected = selection.myCompanyId === company.id || selection.targetCompanyIds.includes(company.id);
                    return (
                      <li key={company.id} className="flex items-center gap-2 text-sm">
                        <CompanyMark company={company} small />
                        <span className="min-w-0 flex-1 truncate text-zinc-300">{company.name}</span>
                        <button
                          type="button"
                          onClick={() => (selection.myCompanyId ? toggleTarget(company.id) : chooseMyCompany(company.id))}
                          disabled={selected && selection.myCompanyId !== company.id}
                          className="rounded-md px-2 py-1 text-xs text-violet-300 hover:bg-violet-400/10 disabled:text-zinc-600"
                        >
                          {selected ? <Check size={15} aria-label="선택됨" /> : "다시 선택"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-zinc-500">기업을 고르면 최근 선택이 이 브라우저에 저장됩니다.</p>
              )}
            </section>
          </aside>
        </div>

        {result && (
          <section aria-live="polite" className="mt-8 rounded-2xl border border-violet-400/25 bg-[#17141f] p-5 sm:p-7">
            <div className="flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-violet-300">COMPARISON COMPLETE</p>
                <h2 className="mt-2 text-xl font-bold">비교 결과</h2>
              </div>
              <p className="text-xs text-zinc-500">
                {new Date(result.comparedAt).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[result.myCompany, ...(result.targets || [])].filter(Boolean).map((company, index) => (
                <article key={company.id} className="rounded-xl border border-white/10 bg-black/20 p-4">
                  <div className="flex items-center gap-3">
                    <CompanyMark company={company} small />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{company.name}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {index === 0 ? "내 기업" : "비교 대상"} · 투자 순위 {company.investmentRank}위
                      </p>
                    </div>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4 text-xs">
                    <div><dt className="text-zinc-500">누적 투자금</dt><dd className="mt-1 font-medium text-zinc-200">{formatWon(company.funding)}</dd></div>
                    <div><dt className="text-zinc-500">매출</dt><dd className="mt-1 font-medium text-zinc-200">{formatWon(company.revenue)}</dd></div>
                    <div><dt className="text-zinc-500">직원 수</dt><dd className="mt-1 font-medium text-zinc-200">{company.employees.toLocaleString("ko-KR")}명</dd></div>
                    <div><dt className="text-zinc-500">비교 횟수</dt><dd className="mt-1 font-medium text-zinc-200">{company.compareCount.toLocaleString("ko-KR")}회</dd></div>
                  </dl>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default ComparePage;
