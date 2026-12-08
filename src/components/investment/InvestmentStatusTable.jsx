import { Link } from "react-router-dom";

import CompanyLogo from "@/components/common/CompanyLogo";
import formatAmount from "@/utils/formatAmount";

function InvestmentStatusTable({ investments }) {
  return (
    <div
      role="region"
      aria-label="전체 기업 투자 현황 표"
      tabIndex={0}
      className="overflow-x-auto"
    >
      <table className="w-full min-w-174 table-fixed border-separate border-spacing-0 text-sm">
        {/* 1. 컬럼 너비 */}
        <colgroup>
          <col className="w-[7%]" />
          <col className="w-[21%]" />
          <col className="w-[24%]" />
          <col className="w-[12%]" />
          <col className="w-[18%]" />
          <col className="w-[18%]" />
        </colgroup>

        {/* 2. 테이블 제목 */}
        <thead className="bg-secondary text-foreground">
          <tr className="h-10">
            <th scope="col" className="rounded-l-sm font-medium">
              순위
            </th>
            <th scope="col" className="font-medium">
              기업 명
            </th>
            <th scope="col" className="font-medium">
              기업 소개
            </th>
            <th scope="col" className="font-medium">
              카테고리
            </th>
            <th scope="col" className="px-1 font-medium">
              View My Startup 투자 금액
            </th>
            <th scope="col" className="rounded-r-sm px-1 font-medium">
              실제 누적 투자 금액
            </th>
          </tr>
        </thead>

        {/* 3. 기업별 투자 현황 */}
        <tbody className="bg-card text-text-secondary">
          <tr aria-hidden="true" className="h-3 bg-background">
            <td colSpan={6} />
          </tr>

          {investments.map((company) => (
            <tr
              key={company.id}
              className="h-16 transition-colors hover:bg-secondary [&>td]:border-b [&>td]:border-border"
            >
              {/* 3-1. 순위 (서버 응답값) */}
              <td className="text-center">{company.investmentRank}위</td>

              {/* 3-2. 기업 이미지 및 기업명 */}
              <td className="px-2">
                <Link
                  to={`/companies/${company.id}`}
                  title={company.name}
                  className="flex items-center gap-3 text-foreground hover:underline"
                >
                  <CompanyLogo logoUrl={company.logoUrl} name={company.name} />

                  <span className="min-w-0 truncate">{company.name}</span>
                </Link>
              </td>

              {/* 3-3. 기업 소개 */}
              <td className="px-3">
                <Link
                  to={`/companies/${company.id}`}
                  title={company.description}
                  className="line-clamp-2 leading-relaxed"
                >
                  {company.description}
                </Link>
              </td>

              {/* 3-4. 카테고리 */}
              <td className="px-2 text-center">{company.category}</td>

              {/* 3-5. 가상 투자 금액 */}
              <td className="px-1 text-center whitespace-nowrap">
                {formatAmount(company.virtualInvestment)}
              </td>

              {/* 3-6. 실제 누적 투자 금액 */}
              <td className="px-1 text-center whitespace-nowrap">
                {formatAmount(company.funding)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default InvestmentStatusTable;
