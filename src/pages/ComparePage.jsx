import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, Search, X } from "lucide-react";

import { confirmComparison, getCompanies } from "../api/comparison";

const MAX_TARGETS = 5;
const PAGE_SIZE = 5;
const COMPANY_PAGE_SIZE = 100;
const STORAGE_KEY = "vms:comparison-selection:v1";
const RECENT_STORAGE_KEY = "vms:recently-selected-companies:v1";

function getSavedSelection() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const savedMyCompanyId = Number(saved.myCompanyId);
    const myCompanyId = Number.isSafeInteger(savedMyCompanyId) && savedMyCompanyId > 0
      ? savedMyCompanyId
      : null;
    const targetCompanyIds = Array.isArray(saved.targetCompanyIds)
      ? [...new Set(saved.targetCompanyIds.map(Number))]
        .filter((id) => Number.isSafeInteger(id) && id > 0 && id !== myCompanyId)
        .slice(0, MAX_TARGETS)
      : [];

    return {
      myCompanyId,
      targetCompanyIds,
    };
  } catch {
    return { myCompanyId: null, targetCompanyIds: [] };
  }
}

function getSavedRecentCompanyIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];

    return [...new Set(saved.map(Number))]
      .filter((id) => Number.isSafeInteger(id) && id > 0)
      .slice(0, MAX_TARGETS);
  } catch {
    return [];
  }
}

async function getAllCompanies() {
  const params = { size: COMPANY_PAGE_SIZE, sortBy: "funding", order: "desc" };
  const firstPage = await getCompanies({ ...params, page: 1 });
  const firstPageList = Array.isArray(firstPage?.list) ? firstPage.list : [];
  const totalCount = Number(firstPage?.totalCount);
  const pageCount = Number.isFinite(totalCount)
    ? Math.ceil(totalCount / COMPANY_PAGE_SIZE)
    : 1;

  if (pageCount <= 1) return firstPageList;

  const remainingPages = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      getCompanies({ ...params, page: index + 2 }),
    ),
  );

  return [
    ...firstPageList,
    ...remainingPages.flatMap((page) => (Array.isArray(page?.list) ? page.list : [])),
  ];
}

function CompanyAvatar({ company, size = "md" }) {
  const [failed, setFailed] = useState(false);
  const sizeClass = size === "card" ? "h-20 w-20 text-3xl min-[376px]:h-[clamp(40px,10.75vw,80px)] min-[376px]:w-[clamp(40px,10.75vw,80px)] min-[376px]:text-[clamp(18px,4vw,30px)]" : size === "lg" ? "h-16 w-16 text-2xl" : size === "sm" ? "h-9 w-9 text-sm" : "h-12 w-12 text-lg";
  const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
  const logoUrl = company.logoUrl?.startsWith("http") ? company.logoUrl : `${apiBaseUrl}${company.logoUrl || ""}`;

  if (company.logoUrl && !failed) {
    return <img src={logoUrl} alt="" onError={() => setFailed(true)} className={`${sizeClass} rounded-full bg-white object-contain`} />;
  }

  return <span className={`flex ${sizeClass} items-center justify-center rounded-full bg-violet-600 font-bold text-white`} aria-hidden="true">{company.name?.slice(0, 1) || "?"}</span>;
}

function ComparePage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [selection, setSelection] = useState(getSavedSelection);
  const [recentCompanyIds, setRecentCompanyIds] = useState(getSavedRecentCompanyIds);
  const [modalRole, setModalRole] = useState(null);
  const [search, setSearch] = useState("");
  const [modalPage, setModalPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    getAllCompanies()
      .then((list) => { if (mounted) setCompanies(list); })
      .catch((requestError) => {
        if (mounted) setError(requestError.response?.data?.message || "기업 목록을 불러오지 못했습니다. 백엔드와 데이터베이스 실행 상태를 확인해 주세요.");
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
  }, [selection]);

  useEffect(() => {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentCompanyIds));
  }, [recentCompanyIds]);

  const companiesById = useMemo(() => new Map(companies.map((company) => [company.id, company])), [companies]);
  const myCompany = companiesById.get(selection.myCompanyId);
  const targets = selection.targetCompanyIds.map((id) => companiesById.get(id)).filter(Boolean);
  const recentCompanies = recentCompanyIds.map((id) => companiesById.get(id)).filter(Boolean);
  const filteredCompanies = companies.filter((company) =>
    `${company.name} ${company.category || ""}`.toLocaleLowerCase("ko-KR").includes(search.trim().toLocaleLowerCase("ko-KR")),
  );
  const pageCount = Math.max(1, Math.ceil(filteredCompanies.length / PAGE_SIZE));
  const pageCompanies = filteredCompanies.slice((modalPage - 1) * PAGE_SIZE, modalPage * PAGE_SIZE);
  const firstVisiblePage = Math.floor((modalPage - 1) / 5) * 5 + 1;
  const visiblePages = Array.from({ length: Math.min(5, pageCount - firstVisiblePage + 1) }, (_, index) => firstVisiblePage + index);
  const selectedInModal = modalRole === "my"
    ? [myCompany].filter(Boolean)
    : targets;

  function openPicker(role) {
    setModalRole(role);
    setSearch("");
    setModalPage(1);
    setNotice("");
  }

  function closePicker() {
    setModalRole(null);
    setSearch("");
    setModalPage(1);
  }

  function rememberRecentCompany(companyId) {
    setRecentCompanyIds((current) => [
      companyId,
      ...current.filter((id) => id !== companyId),
    ].slice(0, MAX_TARGETS));
  }

  function toggleCompany(company) {
    if (modalRole === "my") {
      rememberRecentCompany(company.id);
      setSelection((current) => ({
        ...current,
        myCompanyId: company.id,
        targetCompanyIds: current.targetCompanyIds.filter((id) => id !== company.id),
      }));
      closePicker();
      return;
    }

    if (selection.targetCompanyIds.includes(company.id)) {
      setSelection((current) => ({
        ...current,
        targetCompanyIds: current.targetCompanyIds.filter((id) => id !== company.id),
      }));
      setNotice("");
      return;
    }

    if (company.id === selection.myCompanyId) {
      setNotice("내 기업은 비교 대상으로 추가할 수 없습니다.");
      return;
    }
    if (selection.targetCompanyIds.length >= MAX_TARGETS) {
      setNotice(`비교 기업은 최대 ${MAX_TARGETS}개까지 선택할 수 있습니다.`);
      return;
    }

    rememberRecentCompany(company.id);
    setSelection((current) => ({ ...current, targetCompanyIds: [...current.targetCompanyIds, company.id] }));
    setNotice("");
  }

  function removeTarget(companyId) {
    setSelection((current) => ({
      ...current,
      targetCompanyIds: current.targetCompanyIds.filter((id) => id !== companyId),
    }));
  }

  function clearSelection() {
    setSelection({ myCompanyId: null, targetCompanyIds: [] });
    setRecentCompanyIds([]);
    setNotice("");
  }

  async function compareCompanies() {
    if (!selection.myCompanyId || !selection.targetCompanyIds.length) return;
    setSubmitting(true);
    setError("");
    try {
      await confirmComparison({ myCompanyId: selection.myCompanyId, targetCompanyIds: selection.targetCompanyIds });
      navigate("/compare/result", {
        state: {
          myCompanyId: selection.myCompanyId,
          targetCompanyIds: [...selection.targetCompanyIds],
        },
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "비교 요청에 실패했습니다. 백엔드 실행 상태를 확인해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-60px)] bg-[#111111] px-4 pb-12 pt-6 text-white min-[376px]:px-[22px] min-[376px]:pb-20 min-[376px]:pt-10 min-[745px]:px-8 min-[745px]:pt-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-4 flex items-center justify-between gap-4 min-[745px]:mb-6">
          <h1 className="text-base font-semibold min-[376px]:text-lg min-[745px]:text-xl">나의 기업을 선택해 주세요!</h1>
          {myCompany && (
            <button type="button" onClick={clearSelection} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#ff4b2b] px-3 text-xs font-semibold text-white transition hover:bg-[#ff6044] min-[376px]:h-10 min-[376px]:gap-2 min-[376px]:px-5 min-[376px]:text-sm">
              <RotateCcw size={17} /> 전체 초기화
            </button>
          )}
        </div>

        <div className={`rounded-[4px] ${myCompany ? "bg-[#202020] p-0" : "border border-dashed border-white/[0.08] p-[15px]"}`}>
          {myCompany ? (
            <article className="relative flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-[4px] bg-[#202020] px-5 py-6 text-center min-[376px]:min-h-[240px] min-[376px]:py-8 min-[745px]:min-h-[268px]">
              <button type="button" onClick={clearSelection} className="absolute right-5 top-5 text-sm text-zinc-500 underline underline-offset-4 transition hover:text-white">선택 취소</button>
              <CompanyAvatar company={myCompany} size="lg" />
              <div><h2 className="text-xl font-semibold">{myCompany.name}</h2><p className="mt-1 text-sm text-zinc-400">{myCompany.category}</p></div>
            </article>
          ) : (
            <button type="button" onClick={() => openPicker("my")} className="flex min-h-[180px] w-full flex-col items-center justify-center gap-4 rounded-[4px] bg-[#202020] text-white transition hover:bg-[#272727] focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 min-[376px]:min-h-[240px] min-[745px]:min-h-[268px]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dedede] text-[#111]"><Plus size={30} strokeWidth={2.5} /></span>
              <span className="text-base font-medium">기업 추가</span>
            </button>
          )}
        </div>

        {myCompany && (
          <section className="mt-10 min-[745px]:mt-8" aria-label="비교 대상 기업 선택">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold min-[376px]:text-lg">어떤 기업이 궁금하세요? <span className="ml-1 text-xs font-medium min-[376px]:text-sm">(최대 {MAX_TARGETS}개)</span></h2>
              <button type="button" onClick={() => openPicker("target")} disabled={targets.length >= MAX_TARGETS} className="inline-flex h-8 shrink-0 items-center justify-center rounded-full bg-[#ff4b2b] px-4 text-xs font-medium text-white transition hover:bg-[#ff6044] disabled:cursor-not-allowed disabled:bg-[#333333] disabled:text-[#777777] min-[376px]:h-10 min-[376px]:px-6 min-[376px]:text-sm">
                기업 추가하기
              </button>
            </div>

            <div className="flex min-h-[220px] items-center justify-center rounded-[4px] bg-[#202020] px-2 py-2 min-[376px]:min-h-[240px] min-[376px]:px-0 min-[376px]:py-0 min-[745px]:min-h-[300px] min-[745px]:px-8 min-[745px]:py-8">
              {targets.length ? (
                <div className="flex w-full flex-wrap justify-center gap-2 min-[376px]:flex-nowrap min-[376px]:justify-start min-[376px]:gap-[clamp(4px,2.15vw,16px)] min-[745px]:justify-center">
                  {targets.map((company) => (
                    <article key={company.id} className="relative flex h-[164px] w-[calc((100%-16px)/3)] max-w-[104px] flex-col items-center rounded-lg bg-[#303030] px-1 pb-3 pt-8 text-center min-[376px]:h-[188px] min-[376px]:w-[126px] min-[376px]:max-w-[126px] min-[376px]:min-w-0 min-[376px]:flex-1 min-[376px]:px-2 min-[376px]:pb-4">
                      <button type="button" aria-label={`${company.name} 제거`} onClick={() => removeTarget(company.id)} className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-[4px] bg-[#202020] text-zinc-400 transition hover:bg-[#111111] hover:text-white"><Minus size={13} strokeWidth={2.5} /></button>
                      <CompanyAvatar company={company} size="card" />
                      <h3 className="mt-2 flex h-10 w-full items-center justify-center overflow-hidden break-keep text-sm font-medium leading-5 min-[376px]:text-[clamp(9px,1.9vw,14px)]">{company.name}</h3>
                      <p className="mt-0.5 text-xs text-zinc-500 min-[376px]:text-[clamp(8px,1.6vw,12px)]">{company.category || "분야 미등록"}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="text-center text-sm text-zinc-500">비교할 기업을 추가해 주세요.</div>
              )}
            </div>
          </section>
        )}

        {notice && <p role="status" className="mt-4 text-center text-sm text-amber-300">{notice}</p>}
        {error && <p role="alert" className="mt-4 text-center text-sm text-red-300">{error}</p>}
        {!error && loading && <p className="mt-4 text-center text-sm text-zinc-500">기업 목록을 불러오는 중입니다…</p>}

        <div className="mt-5 flex justify-center min-[376px]:mt-6">
          <button type="button" disabled={!myCompany || !targets.length || submitting} onClick={compareCompanies} className="h-12 min-w-[184px] rounded-full bg-[#ff4b2b] px-8 text-sm font-semibold text-white transition hover:bg-[#ff6044] disabled:cursor-not-allowed disabled:bg-[#333333] disabled:text-[#777777]">
            {submitting ? "비교 중…" : "기업 비교하기"}
          </button>
        </div>

      </div>

      {modalRole && (
        <div className={`fixed inset-0 z-50 flex items-start justify-center px-3 pb-3 min-[376px]:px-4 min-[376px]:pb-4 ${modalRole === "target" ? "pt-0 min-[376px]:pt-[101px] min-[745px]:pt-[75px]" : "pt-[268px] min-[376px]:pt-[402px] min-[745px]:pt-[408px]"}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closePicker(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="company-picker-title" className={`flex w-full max-w-[496px] flex-col overflow-hidden rounded-2xl bg-[#202020] shadow-2xl ${modalRole === "target" ? "max-h-[calc(100dvh-16px)] min-[376px]:max-h-[calc(100dvh-117px)] min-[745px]:max-h-[calc(100dvh-91px)]" : "max-h-[calc(100dvh-284px)] min-[376px]:max-h-[calc(100dvh-418px)] min-[745px]:max-h-[calc(100dvh-424px)]"}`}>
            <header className="flex items-center justify-between px-4 pb-2 pt-4 min-[745px]:px-6 min-[745px]:pt-6">
              <h2 id="company-picker-title" className="text-lg font-bold">{modalRole === "my" ? "나의 기업 선택하기" : "비교할 기업 선택하기"}</h2>
              <button type="button" aria-label="닫기" onClick={closePicker} className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white"><X size={20} /></button>
            </header>

            <label className="relative mx-4 mt-3 block shrink-0 min-[745px]:mx-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white" size={17} />
              <input value={search} onChange={(event) => { setSearch(event.target.value); setModalPage(1); }} placeholder="기업명 검색" className="h-12 w-full rounded-xl border border-[#777] bg-transparent pl-11 pr-3 text-sm outline-none placeholder:text-zinc-500 focus:border-white" />
            </label>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 min-[745px]:px-6">
              <section className="mt-5">
                <h3 className="mb-2 text-base font-semibold">선택한 기업 ({selectedInModal.length})</h3>
                {selectedInModal.length ? (
                  <ul>
                    {selectedInModal.map((company) => (
                      <li key={company.id} className="flex min-h-[60px] items-center gap-3">
                        <CompanyAvatar company={company} size="sm" />
                        <div className="flex min-w-0 flex-1 items-center gap-3"><p className="truncate text-sm font-medium">{company.name}</p><p className="truncate text-xs text-zinc-500">{company.category}</p></div>
                        {modalRole === "target" && <button type="button" onClick={() => toggleCompany(company)} className="h-12 w-[104px] shrink-0 rounded-xl border border-[#777] text-sm text-zinc-400 transition hover:border-white hover:text-white">선택 해제</button>}
                      </li>
                    ))}
                  </ul>
                ) : <p className="py-4 text-sm text-zinc-500">아직 선택한 기업이 없습니다.</p>}
              </section>

              {recentCompanies.length > 0 && (
                <section className="mt-5" aria-label="최근 선택 기업">
                  <h3 className="mb-2 text-base font-semibold">최근 선택 기업 ({recentCompanies.length})</h3>
                  <ul>
                    {recentCompanies.map((company) => {
                      const chosen = modalRole === "my"
                        ? company.id === selection.myCompanyId
                        : selection.targetCompanyIds.includes(company.id);
                      const unavailable = modalRole === "target" && (
                        company.id === selection.myCompanyId
                        || (!chosen && selection.targetCompanyIds.length >= MAX_TARGETS)
                      );

                      return (
                        <li key={company.id} className="flex min-h-[60px] items-center gap-3">
                          <CompanyAvatar company={company} size="sm" />
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <p className="truncate text-sm font-medium">{company.name}</p>
                            <p className="truncate text-xs text-zinc-500">{company.category || "분야 미등록"}</p>
                          </div>
                          <button
                            type="button"
                            disabled={unavailable}
                            onClick={() => toggleCompany(company)}
                            className="h-12 w-[104px] shrink-0 rounded-xl border border-[#ff4b2b] text-sm font-medium text-[#ff4b2b] transition hover:bg-[#ff4b2b]/10 disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            {chosen ? "선택완료" : "선택하기"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              <section className="mt-5">
                <h3 className="mb-2 text-base font-semibold">검색 결과 ({filteredCompanies.length})</h3>
                {loading ? <p className="py-8 text-center text-sm text-zinc-400">기업 목록을 불러오는 중입니다…</p> : error ? <p className="py-8 text-center text-sm text-red-300">{error}</p> : pageCompanies.length ? (
                  <ul>
                    {pageCompanies.map((company) => {
                      const chosen = modalRole === "my" ? company.id === selection.myCompanyId : selection.targetCompanyIds.includes(company.id);
                      const unavailable = modalRole === "target" && (company.id === selection.myCompanyId || (!chosen && selection.targetCompanyIds.length >= MAX_TARGETS));
                      return (
                        <li key={company.id} className="flex min-h-[60px] items-center gap-3">
                          <CompanyAvatar company={company} size="sm" />
                          <div className="flex min-w-0 flex-1 items-center gap-3"><p className="truncate text-sm font-medium">{company.name}</p><p className="truncate text-xs text-zinc-500">{company.category || "분야 미등록"}</p></div>
                          <button type="button" disabled={unavailable} onClick={() => toggleCompany(company)} className={`h-12 w-[104px] shrink-0 rounded-xl border text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${chosen ? "border-[#bbb] text-zinc-200" : "border-[#ff4b2b] text-[#ff4b2b] hover:bg-[#ff4b2b]/10"}`}>
                            {chosen ? <span className="inline-flex items-center gap-1"><Check size={18} />선택완료</span> : "선택하기"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className="py-8 text-center text-sm text-zinc-500">{companies.length ? "검색 결과가 없습니다." : "등록된 기업이 없습니다."}</p>}
              </section>
            </div>

            <footer className="flex shrink-0 justify-center px-4 pb-4 pt-3 min-[745px]:px-6 min-[745px]:pb-6">
              <div className="flex items-center gap-1">
                <button type="button" aria-label="이전 페이지" disabled={modalPage <= 1} onClick={() => setModalPage((page) => Math.max(1, page - 1))} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#303030] text-zinc-400 hover:text-white disabled:opacity-30"><ChevronLeft size={17} /></button>
                {visiblePages.map((page) => (
                  <button key={page} type="button" aria-current={modalPage === page ? "page" : undefined} onClick={() => setModalPage(page)} className={`h-8 min-w-8 rounded-lg px-2 text-sm ${modalPage === page ? "bg-[#ff4b2b] font-semibold text-white" : "bg-[#303030] text-zinc-500 hover:text-white"}`}>{page}</button>
                ))}
                <button type="button" aria-label="다음 페이지" disabled={modalPage >= pageCount} onClick={() => setModalPage((page) => Math.min(pageCount, page + 1))} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#303030] text-zinc-400 hover:text-white disabled:opacity-30"><ChevronRight size={17} /></button>
              </div>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}

export default ComparePage;
