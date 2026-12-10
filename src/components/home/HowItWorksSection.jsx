import { Search, ChartColumn, Coins } from "lucide-react";

// 1. 서비스 이용 단계
const STEPS = [
  {
    id: 1,
    icon: Search,
    title: "기업 탐색",
    description: "관심 있는 스타트업을 찾아보세요.",
  },
  {
    id: 2,
    icon: ChartColumn,
    title: "기업 비교",
    description: "여러 기업의 지표를 한눈에 비교해보세요.",
  },
  {
    id: 3,
    icon: Coins,
    title: "가상 투자",
    description: "성장 가능성이 높은 기업에 투자해보세요.",
  },
];

function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-heading">
      {/* 2. 섹션 제목 */}
      <h2
        id="how-it-works-heading"
        className="mb-6 border-l-4 border-primary pl-3 text-4xl font-bold"
      >
        이렇게 이용해보세요!
      </h2>

      {/* 3. 이용 단계 */}
      <div className="relative">
        {/* PC 연결선 */}
        <div
          aria-hidden="true"
          className="absolute left-[16.67%] right-[16.67%] top-6 hidden h-0.5 bg-primary md:block"
        />

        <ol className="relative grid gap-5 md:grid-cols-3">
          {STEPS.map(({ id, icon: Icon, title, description }) => (
            <li key={id} className="flex flex-col items-center">
              {/* 단계별 아이콘 */}
              <div className="relative z-10 flex size-12 items-center justify-center rounded-full bg-primary text-white">
                <Icon size={24} aria-hidden="true" />
              </div>

              {/* 단계별 설명 카드 */}
              <div className="mt-4 w-full flex-1 rounded-xl border border-border bg-card p-5 text-center">
                <p className="text-2xl font-bold text-primary">
                  STEP {String(id).padStart(2, "0")}
                </p>

                <h3 className="mt-2 text-2xl font-semibold">
                  {title}
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorksSection;