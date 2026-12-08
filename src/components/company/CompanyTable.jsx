import { Link } from "react-router-dom";

import CompanyLogo from "@/components/common/CompanyLogo";
import formatAmount from "@/utils/formatAmount";

function CompanyTable({ companies, page, pageSize }) {
  return (
    <div
      role="region"
      aria-label="전체 스타트업 목록 표"
      tabIndex={0}
      className="overflow-x-auto"
    >
      <table className="w-full min-w-230 table-fixed border-separate border-spacing-0 text-sm">
        {/* 1. 컬럼 너비 */}
        <colgroup>
          <col className="w-[6%]" />
          <col className="w-[19%]" />
          <col className="w-[27%]" />
          <col className="w-[13%]" />
          <col className="w-[13%]" />
          <col className="w-[12%]" />
          <col className="w-[10%]" />
        </colgroup>

        {/* 2. 테이블 제목 */}
        <thead className="bg-secondary text-foreground">
          <tr className="h-10">
            <th scope="col" className="rounded-l-sm font-medium">
              순위
            </th>
            <th scope="col" className="font-medium">
              기업명
            </th>
            <th scope="col" className="font-medium">
              기업 소개
            </th>
            <th scope="col" className="font-medium">
              카테고리
            </th>
            <th scope="col" className="font-medium">
              누적 투자 금액
            </th>
            <th scope="col" className="font-medium">
              매출액
            </th>
            <th scope="col" className="rounded-r-sm font-medium">
              고용 인원
            </th>
          </tr>
        </thead>

        {/* 3. 기업 목록 */}
        <tbody className="bg-card text-text-secondary">
          <tr aria-hidden="true" className="h-3 bg-background">
            <td colSpan={7} />
          </tr>

          {companies.map((company, index) => (
            <tr
              key={company.id}
              className="h-16 transition-colors hover:bg-secondary [&>td]:border-b [&>td]:border-border"
            >
              {/* 3-1. 순위 */}
              <td className="text-center">
                {(page - 1) * pageSize + index + 1}위
              </td>

              {/* 3-2. 기업 이미지 및 기업명 */}
              <td className="px-3">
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
                <p
                  title={company.description}
                  className="line-clamp-2 leading-relaxed"
                >
                  {company.description}
                </p>
              </td>

              {/* 3-4. 카테고리 */}
              <td className="px-2 text-center">{company.category}</td>

              {/* 3-5. 누적 투자 금액 */}
              <td className="px-2 text-center whitespace-nowrap">
                {formatAmount(company.funding)}
              </td>

              {/* 3-6. 매출액 */}
              <td className="px-2 text-center whitespace-nowrap">
                {formatAmount(company.revenue)}
              </td>

              {/* 3-7. 고용 인원 */}
              <td className="px-2 text-center whitespace-nowrap">
                {company.employees.toLocaleString("ko-KR")}명
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CompanyTable;
