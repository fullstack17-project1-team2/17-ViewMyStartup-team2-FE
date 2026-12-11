import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Rectangle,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import formatAmount from "@/utils/formatAmount";

// 내 기업은 공통 primary 색, 비교 기업은 그래프 전용 회색을 씁니다.
// 전역 CSS를 바꾸지 않으려고 비교 기업 색은 이 파일 안에서만 관리합니다.
const MY_COMPANY_COLOR = "var(--primary)";
const OTHER_COMPANY_COLOR = "#686870";
const NEUTRAL_TEXT_COLOR = "var(--muted-foreground)";

// 탭에 보여줄 지표 목록입니다. key는 API 응답의 필드명과 같습니다.
// 금액 지표의 단위는 데이터 크기에 따라 정하므로 여기에는 직원 수 단위만 둡니다.
const METRICS = [
  { key: "funding", label: "누적 투자액", type: "amount" },
  { key: "revenue", label: "매출액", type: "amount" },
  { key: "employees", label: "직원 수", unit: "명", type: "count" },
];

// 금액 그래프의 표시 단위입니다. 큰 단위부터 순서대로 둡니다.
// size: 1단위가 몇 원인지 / decimals: 막대 라벨에 보여줄 소수 자릿수
// 어느 단위든 라벨의 가장 작은 자리는 천 원 이상이라, 천 원 미만은 항상 버려집니다.
const AMOUNT_UNITS = [
  { label: "억 원", size: 100000000n, decimals: 2 }, // 0.01억 = 100만 원
  { label: "만 원", size: 10000n, decimals: 1 }, // 0.1만 = 1천 원
  { label: "천 원", size: 1000n, decimals: 0 }, // 1천 원
];

const chartConfig = {
  value: { label: "지표" },
  mine: { label: "내 기업", color: MY_COMPANY_COLOR },
  other: { label: "비교 기업", color: OTHER_COMPANY_COLOR },
};

// 숫자 문자열에 3자리마다 콤마를 넣습니다. 예) "1234567" -> "1,234,567"
function addCommas(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// 금액 원본 값을 BigInt로 읽습니다.
// 0, 데이터 없음(null/undefined), 잘못된 형식을 서로 구분합니다.
function readAmount(raw) {
  if (raw === null || raw === undefined) return { status: "missing" };
  if (typeof raw === "string" && /^\d+$/.test(raw)) {
    return { status: "ok", amount: BigInt(raw) };
  }
  return { status: "invalid" };
}

// 직원 수는 정수로 옵니다. 금액과 같은 방식으로 상태를 구분합니다.
function readCount(raw) {
  if (raw === null || raw === undefined) return { status: "missing" };
  if (typeof raw === "number" && Number.isSafeInteger(raw) && raw >= 0) {
    return { status: "ok", count: raw };
  }
  return { status: "invalid" };
}

// 가장 큰 금액을 기준으로 그래프 전체에 쓸 단위 하나를 고릅니다.
// 가장 큰 막대가 그 단위로 1 이상이 되어, Y축 눈금이 같은 숫자로 겹치지 않습니다.
// 모두 0이거나 금액이 없으면 기본 단위(억 원)를 씁니다.
function pickAmountUnit(maxAmount) {
  if (maxAmount === 0n) return AMOUNT_UNITS[0];
  return (
    AMOUNT_UNITS.find((unit) => maxAmount >= unit.size) ||
    AMOUNT_UNITS[AMOUNT_UNITS.length - 1]
  );
}

// 원 단위 BigInt를 고른 단위의 숫자 문자열로 바꿉니다. 예) 억 원: 21550000000 -> "215.5"
// 표시할 자리 아래는 반올림하지 않고 버립니다(BigInt 나눗셈은 소수점 아래를 버립니다).
// 0보다 큰데 버린 결과가 0이면 "0.01 미만"처럼 표시해서 0과 구분합니다.
function formatInUnit(amount, unit) {
  const scale = 10n ** BigInt(unit.decimals);
  const step = unit.size / scale; // 라벨의 가장 작은 자리 1이 몇 원인지
  const steps = amount / step;

  if (amount > 0n && steps === 0n) {
    const minText = unit.decimals > 0 ? `0.${"1".padStart(unit.decimals, "0")}` : "1";
    return `${minText} 미만`;
  }

  const integerPart = addCommas((steps / scale).toString());
  if (unit.decimals === 0) return integerPart;
  // 소수 부분은 자릿수를 맞춘 뒤 끝의 0을 지웁니다. 예) 50 -> "5", 0 -> ""
  const fractionPart = (steps % scale)
    .toString()
    .padStart(unit.decimals, "0")
    .replace(/0+$/, "");

  return fractionPart ? `${integerPart}.${fractionPart}` : integerPart;
}

// 요약·툴팁 보조 문구는 공통 formatAmount를 씁니다. 천 원 미만은 먼저 버립니다.
function formatAmountText(amount) {
  const truncated = (amount / 1000n) * 1000n;
  if (amount > 0n && truncated === 0n) return "1천 원 미만";
  return formatAmount(truncated.toString());
}

// 그래프 한 칸(기업 1개)에 필요한 값만 따로 만듭니다.
// 원본 응답 객체는 바꾸지 않고 새 객체를 돌려줍니다.
function toChartPoint(company, metric, isMine, amountUnit) {
  const point = {
    id: company.id,
    name: company.name ?? "",
    isMine,
    fill: isMine ? MY_COMPANY_COLOR : OTHER_COMPANY_COLOR,
    value: null, // 실제 지표 값(숫자). 데이터가 없거나 형식이 잘못되면 null입니다.
    labelText: "-", // 막대 위 수치
    summaryText: "데이터 없음", // 오른쪽 위 요약
    tooltipText: "데이터 없음", // 툴팁의 정확한 수치
    tooltipSubText: "", // 툴팁 보조 설명
  };

  const raw = company[metric.key];

  if (metric.type === "count") {
    const result = readCount(raw);
    if (result.status === "invalid") {
      point.summaryText = "올바르지 않은 데이터";
      point.tooltipText = "올바르지 않은 데이터";
    }
    if (result.status !== "ok") return point;

    const text = result.count.toLocaleString("ko-KR");
    point.value = result.count;
    point.labelText = text;
    point.summaryText = `${text}${metric.unit}`;
    point.tooltipText = `${text}${metric.unit}`;
    return point;
  }

  const result = readAmount(raw);
  if (result.status === "invalid") {
    point.summaryText = "올바르지 않은 데이터";
    point.tooltipText = "올바르지 않은 데이터";
  }
  if (result.status !== "ok") return point;

  // 막대 높이는 그림을 그리기 위한 값이라 Number로 바꿔도 됩니다.
  // 버리기 전의 원본 금액으로 계산하고, 정확한 금액은 tooltipText에서 보여줍니다.
  point.value = Number(result.amount) / Number(amountUnit.size);
  point.labelText = formatInUnit(result.amount, amountUnit);
  point.summaryText = formatAmountText(result.amount);
  point.tooltipText = `${addCommas(result.amount.toString())}원`;
  point.tooltipSubText =
    result.amount === 0n ? "" : formatAmountText(result.amount);
  return point;
}

// 정상 금액 중 가장 큰 값을 찾습니다. 정상 금액이 없으면 0n입니다.
function findMaxAmount(companies, key) {
  return companies.reduce((max, company) => {
    const result = readAmount(company[key]);
    return result.status === "ok" && result.amount > max ? result.amount : max;
  }, 0n);
}

// 내 기업을 항상 첫 번째에 두고, 비교 기업은 받은 순서를 그대로 유지합니다.
function buildChartData(myCompany, targets, metric) {
  const targetList = Array.isArray(targets) ? targets.filter(Boolean) : [];
  const companies = [myCompany, ...targetList];

  // 금액 지표는 그래프 전체에 공통 단위 하나를 씁니다.
  const amountUnit =
    metric.type === "amount"
      ? pickAmountUnit(findMaxAmount(companies, metric.key))
      : null;

  const points = companies.map((company, index) =>
    toChartPoint(company, metric, index === 0, amountUnit),
  );

  // barValue는 막대를 그리는 데만 쓰는 값입니다.
  // 데이터가 없는 기업도 자리(높이 0)를 만들어야 "-" 표시와 툴팁("데이터 없음")이 나옵니다.
  // 화면의 수치·요약·툴팁은 value가 아닌 labelText 등을 쓰므로 0으로 보이지 않습니다.
  const chartData = points.map((point) => ({
    ...point,
    barValue: point.value ?? 0,
  }));

  return { chartData, unitLabel: amountUnit ? amountUnit.label : metric.unit };
}

// 한 칸에 들어갈 수 있는 글자 수만큼 기업명을 줄입니다. 전체 이름은 툴팁에서 보여줍니다.
function shortenName(name, maxLength) {
  if (name.length <= maxLength) return name;
  return `${name.slice(0, Math.max(1, maxLength - 1))}…`;
}

// 사용자가 운영체제에서 '동작 줄이기'를 켰는지 확인합니다.
function getPrefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function formatAxisNumber(value) {
  return value.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
}

export default function CompanyComparisonChart({ myCompany, targets }) {
  const [metricKey, setMetricKey] = useState(METRICS[0].key);
  const [reduceMotion] = useState(getPrefersReducedMotion);

  // 내 기업 정보가 없으면 그래프를 그리지 않습니다. 로딩/오류 문구는 부모가 보여줍니다.
  if (!myCompany) return null;

  const metric =
    METRICS.find((item) => item.key === metricKey) || METRICS[0];

  // 탭이 바뀌면 이미 받은 데이터로 다시 계산만 합니다. API는 다시 부르지 않습니다.
  const { chartData, unitLabel } = buildChartData(myCompany, targets, metric);
  const myPoint = chartData[0];

  // 가장 큰 값이 1보다 작으면(모두 0, 데이터 없음, 1천 원 미만만 있는 경우)
  // 눈금이 0.001처럼 너무 촘촘해지므로 Y축 범위를 0~1로 고정합니다.
  const maxValue = Math.max(0, ...chartData.map((point) => point.value ?? 0));
  const yDomain = maxValue >= 1 ? [0, "auto"] : [0, 1];

  // X축 기업명. 내 기업은 주황색, 나머지는 중립 색으로 표시합니다.
  function renderXAxisTick({ x, y, payload, width }) {
    const point = chartData[payload?.index];
    if (!point) return null;

    // 축 너비를 기업 수로 나눠 한 칸의 너비를 구하고, 글자 수를 정합니다.
    const bandWidth =
      Number.isFinite(width) && width > 0 ? width / chartData.length : 72;
    const maxLength = Math.max(2, Math.floor(bandWidth / 12));

    return (
      <g transform={`translate(${x},${y})`}>
        <title>{point.name}</title>
        <text
          x={0}
          y={0}
          dy={14}
          textAnchor="middle"
          fontSize={12}
          // 차트 기본 스타일(class)이 글자색을 덮어쓰지 않도록 style로 지정합니다.
          style={{
            fill: point.isMine ? MY_COMPANY_COLOR : NEUTRAL_TEXT_COLOR,
          }}
        >
          {shortenName(point.name, maxLength)}
        </text>
      </g>
    );
  }

  // 막대 위 수치. value는 그 막대의 labelText, fill은 그 막대의 색입니다.
  // index는 그려진 막대 순서라 데이터 순서와 다를 수 있으므로 쓰지 않습니다.
  function renderValueLabel({ x, y, width, value, fill }) {
    if (![x, y, width].every(Number.isFinite)) return null;

    return (
      <text
        x={x + width / 2}
        y={y - 8}
        textAnchor="middle"
        fontSize={12}
        style={{
          fill: fill === MY_COMPANY_COLOR ? MY_COMPANY_COLOR : NEUTRAL_TEXT_COLOR,
        }}
      >
        {value}
      </text>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col">
      <Tabs value={metric.key} onValueChange={setMetricKey}>
        <TabsList
          variant="line"
          aria-label="비교 지표 선택"
          className="self-center min-[745px]:self-start"
        >
          {METRICS.map((item) => (
            <TabsTrigger
              key={item.key}
              value={item.key}
              className="px-3 text-sm data-active:font-bold min-[745px]:text-base"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={metric.key} className="flex min-w-0 flex-col gap-2 pt-2">
          <div className="flex items-center justify-between gap-3 text-xs min-[745px]:text-sm">
            <span className="shrink-0 text-text-secondary">
              단위: {unitLabel}
            </span>
            {/* 기업명이 길면 이름만 줄이고, 수치는 항상 보이게 합니다. */}
            <span
              className="flex min-w-0 text-primary"
              title={`${myPoint.name} · ${myPoint.summaryText}`}
            >
              <span className="truncate">{myPoint.name}</span>
              <span className="shrink-0 whitespace-pre">
                {` · ${myPoint.summaryText}`}
              </span>
            </span>
          </div>

          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-60 w-full min-[745px]:h-70"
          >
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 24, right: 4, bottom: 4, left: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                interval={0}
                tick={renderXAxisTick}
              />
              <YAxis
                // 금액이 매우 커도 눈금 숫자가 잘리지 않도록 너비를 자동으로 맞춥니다.
                width="auto"
                axisLine={false}
                tickLine={false}
                domain={yDomain}
                allowDecimals={metric.type !== "count"}
                tickFormatter={formatAxisNumber}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    className="max-w-60"
                    labelClassName="break-all"
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.name}
                    formatter={(_, __, item) => (
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {metric.label}
                          </span>
                          <span className="font-medium tabular-nums text-foreground">
                            {item.payload.tooltipText}
                          </span>
                        </div>
                        {item.payload.tooltipSubText && (
                          <span className="text-right text-muted-foreground">
                            {item.payload.tooltipSubText}
                          </span>
                        )}
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="barValue"
                name={metric.label}
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
                isAnimationActive={!reduceMotion}
                animationDuration={500}
                // 막대 색은 chartData의 fill 값(내 기업 주황, 비교 기업 회색)을 씁니다.
                // shape를 직접 지정하면 값이 0인 막대도 빠지지 않아서 "0" 수치가 표시됩니다.
                shape={(props) => <Rectangle {...props} />}
              >
                <LabelList dataKey="labelText" content={renderValueLabel} />
              </Bar>
            </BarChart>
          </ChartContainer>

          {/* 범례는 막대 하나(Bar)에 두 가지 색을 쓰므로 직접 그립니다. */}
          <ul
            className="flex items-center justify-center gap-5 pt-1 text-xs text-text-secondary min-[745px]:text-sm"
            aria-label="그래프 범례"
          >
            <li className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: MY_COMPANY_COLOR }}
              />
              {chartConfig.mine.label}
            </li>
            <li className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: OTHER_COMPANY_COLOR }}
              />
              {chartConfig.other.label}
            </li>
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}
