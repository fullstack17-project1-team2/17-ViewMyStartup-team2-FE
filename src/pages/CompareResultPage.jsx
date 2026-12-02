import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export default function comparisonResult({ companies }) {
  return (
    <section>
      <div>
        <h2>기업 순위 확인하기</h2>
        <select>
          <option value="">누적 투자 금액 높은 순</option>
          <option value="">누적 투자 금액 낮은순</option>
          <option value="">매출액 높은순</option>
          <option value="">매출액 낮은순</option>
          <option value="">고용 인원 높은순</option>
          <option value="">고용 인원 낮은순</option>
        </select>
      </div>
      <table>
        <thead>
          <tr>
            <th>기업명</th>
            <th>기업 소개</th>
            <th>카테고리</th>
            <th>누적 투자 금액</th>
            <th>매출액</th>
            <th>고용 인원</th>
          </tr>
        </thead>
        <tbody>
          {/* {companies.map((company) => (
          <tr key={company.id}>
          <td>{company.name}</td>
          <td>{company.description}</td>
          <td>{company.category}</td>
          <td>{company.funding}</td>
          <td>{company.revenue}</td>
          <td>{company.employees}</td>
          </tr>
          ))} */}
        </tbody>
      </table>
      <DialogTrigger className="rounded-lg bg-orange-500">
        나의 기업에 투자하기
      </DialogTrigger>
    </section>
  );
}
