# View My Startup (VMS) — Frontend

스타트업의 기업 정보를 조회하고, 주요 지표를 비교하며, 모의 투자를 체험하는 웹 서비스입니다. 랜딩페이지에서 최신 스타트업 뉴스도 제공합니다.

> 현재 상태: React 공통 개발 환경, 스타일링, Axios, 공통 Layout 및 페이지 라우팅 구축 완료. 실제 화면과 기능은 담당 팀원이 구현할 예정입니다. 현재 페이지·Header·Footer는 `return null` 상태입니다.

## 1. 기술 스택

| 구분            | 기술 및 버전                                                      |
| --------------- | ----------------------------------------------------------------- |
| 실행 환경       | Node.js 26.12.0 (사전작업 검증 환경), JavaScript / JSX            |
| UI / 빌드       | React ^19.3.1, React DOM ^19.3.1, Vite ^8.4.0                     |
| 라우팅          | react-router-dom ^7.18.7                                          |
| HTTP            | Axios ^1.21.1                                                     |
| 스타일          | Tailwind CSS ^4.3.5, @tailwindcss/vite ^4.3.5                     |
| UI 컴포넌트     | shadcn ^4.23.1, radix-ui ^1.8.1, Nova 프리셋                      |
| 폰트 / 아이콘   | Pretendard ^1.3.9, lucide-react ^1.85.0                           |
| 스타일 유틸리티 | class-variance-authority ^0.7.1, cn ^0.5.2, tw-animate-css ^1.4.0 |
| 코드 검사       | ESLint ^10.15.0                                                   |
| 협업 / 배포     | Git/GitHub, Render(예정)                                          |

패키지 버전은 package.json 선언 범위이며 실제 설치 버전은 package-lock.json을 기준으로 합니다. 가능하면 팀원 모두 동일한 Node.js 버전과 `npm ci`를 사용합니다.

## 2. 프로젝트 구조

```text
vms-frontend/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── images/                    # 정적 이미지
├── src/
│   ├── api/
│   │   └── axiosInstance.js       # 공통 API 통신 설정
│   ├── assets/                    # 소스에서 import하는 리소스
│   ├── components/
│   │   ├── common/                # 프로젝트 공통 UI
│   │   ├── layout/
│   │   │   ├── Header.jsx         # 공통 상단 영역
│   │   │   └── Footer.jsx         # 공통 하단 영역
│   │   └── ui/
│   │       └── button.jsx         # shadcn 기본 버튼
│   ├── constants/                 # 공통 상수
│   ├── hooks/                     # 커스텀 Hook
│   ├── layouts/
│   │   └── MainLayout.jsx         # Header, Outlet, Footer 배치
│   ├── lib/
│   │   └── utils.js               # shadcn 클래스 유틸리티
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── CompanyListPage.jsx
│   │   ├── CompanyDetailPage.jsx
│   │   ├── ComparePage.jsx
│   │   ├── ComparisonStatusPage.jsx
│   │   ├── InvestmentStatusPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── routes/
│   │   └── AppRoutes.jsx          # URL별 페이지 연결
│   ├── styles/                    # 추가 공통 스타일
│   ├── utils/                     # 금액·날짜 등 공통 함수
│   ├── App.jsx
│   ├── index.css                  # Tailwind, 테마, 공통 폰트
│   └── main.jsx                   # React 및 BrowserRouter 진입점
├── .env.example
├── .gitignore
├── components.json
├── eslint.config.js
├── index.html
├── jsconfig.json
├── vite.config.js
├── package.json
├── package-lock.json
└── README.md
```

빈 폴더에는 Git 공유를 위한 `.gitkeep`이 존재할 수 있습니다. 설치 및 빌드 결과물은 생략했습니다. 실제 기능별 API 함수, Hook 및 UI는 담당자가 추가합니다.

## 3. 로컬 개발 환경 설정

Node.js, npm, Git이 필요합니다. 실제 API 연동 테스트 시 백엔드와 Docker PostgreSQL도 실행해야 합니다.

프론트엔드 저장소를 clone한 후 저장소 루트에서 실행합니다.

```bash
npm ci
cp .env.example .env
```

Windows PowerShell에서는 `Copy-Item .env.example .env`를 사용합니다. 기존 `.env`가 있으면 덮어쓰지 않습니다.

```dotenv
VITE_API_URL=http://localhost:3000
```

```bash
npm run dev
```

| 대상         | 주소                            |
| ------------ | ------------------------------- |
| 프론트엔드   | http://localhost:5173           |
| 백엔드 상태  | http://localhost:3000/health    |
| DB 연결 상태 | http://localhost:3000/health/db |

Vite가 다른 포트로 실행되면 백엔드 CORS의 CLIENT_URL과 일치하도록 조정합니다. 환경변수를 변경하면 개발 서버를 재시작합니다. 배포 환경에서는 빌드 시 환경변수가 반영되므로 변경 후 재빌드해야 합니다.

## 4. 라우팅 및 공통 Layout

| URL                  | 페이지 파일              | 담당 기능                           |
| -------------------- | ------------------------ | ----------------------------------- |
| `/`                  | HomePage.jsx             | 랜딩페이지 및 뉴스                  |
| `/companies`         | CompanyListPage.jsx      | 기업 목록, 검색, 정렬, 페이지네이션 |
| `/companies/:id`     | CompanyDetailPage.jsx    | 기업 상세 및 모의 투자              |
| `/compare`           | ComparePage.jsx          | 내 기업 선택, 비교 대상 및 결과     |
| `/comparison-status` | ComparisonStatusPage.jsx | 비교 현황                           |
| `/investment-status` | InvestmentStatusPage.jsx | 전체 기업 투자 현황                 |
| `*`                  | NotFoundPage.jsx         | 미등록 페이지                       |

```mermaid
flowchart TD
    A[index.html] --> B[main.jsx / BrowserRouter]
    B --> C[App.jsx]
    C --> D[AppRoutes.jsx]
    D --> E[MainLayout.jsx]
    E --> F[Header.jsx]
    E --> G[main / Outlet]
    E --> H[Footer.jsx]
    G --> I[현재 URL의 Page 컴포넌트]
```

MainLayout은 `flex min-h-screen flex-col`과 `main`의 `flex-1`을 통해 콘텐츠가 적을 때도 하단 영역을 배치할 수 있도록 구성했습니다. 이는 `position: fixed`를 의미하지 않습니다. 실제 Header/Footer 디자인과 고정 여부는 담당자 구현 단계에서 확정합니다.

프론트엔드 페이지 URL과 백엔드 API URL은 서로 독립적입니다.

## 5. Tailwind CSS, shadcn/ui 및 Pretendard

### 5-1. 공통 스타일

Tailwind CSS v4는 Vite 플러그인을 통해 연결합니다. `src/index.css`는 Tailwind, shadcn, 애니메이션 및 Pretendard Variable Dynamic Subset을 불러옵니다. `--font-sans`를 통해 전체 기본 글꼴을 적용합니다.

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
```

기본 Neutral 테마 및 다크 테마 변수를 유지하고 있습니다. 실제 브랜드 색상, 간격, 반응형 디자인 등은 팀 디자인 시안에 맞춰 협의합니다. Geist 폰트는 제거했습니다. 빌드 결과의 여러 `.woff2` 파일은 분할 웹폰트이며 필요 문자에 해당하는 리소스를 불러옵니다.

VS Code에서는 Tailwind CSS IntelliSense 확장 프로그램 사용을 권장합니다. `@theme`, `@apply`, `@custom-variant`에 기본 CSS 검사 경고가 표시될 수 있으므로 정상 Tailwind 지시어를 삭제하지 않습니다. 필요 시 작업 공간의 CSS 언어 모드를 Tailwind CSS로 설정합니다.

### 5-2. shadcn/ui 사용

`components.json`은 `radix-nova`, JavaScript (`tsx: false`), CSS 변수 및 Lucide 설정으로 초기화되어 있습니다. 기존 `src/components/ui/button.jsx`를 공유하며, 필요한 컴포넌트만 추가합니다.

```bash
# 예: 담당 기능에서 Dialog가 필요한 경우
npx shadcn add dialog
```

기존 초기화 작업을 반복할 필요는 없습니다. 추가 시 생성 파일, 공통 CSS 및 의존성 변경을 검토하고 lockfile을 함께 커밋합니다.

```jsx
import { Button } from "@/components/ui/button";

export default function Example() {
  return <Button variant="outline">기업 비교하기</Button>;
}
```

`@/`는 `src/`를 가리킵니다. Vite 및 jsconfig 설정이 되어 있으며 기존 상대 경로는 유지합니다. 팀원은 상대 경로 또는 별칭을 일관되게 사용할 수 있습니다. 자동 생성 컴포넌트에서 ESLint Fast Refresh 규칙 충돌이 발생하면 해당 파일을 검토하고 필요한 범위에서만 해결합니다. 전체 검사 규칙을 무분별하게 비활성화하지 않습니다.

## 6. Axios 및 API 연동

### 6-1. 공통 Instance

`src/api/axiosInstance.js`를 사용합니다.

```js
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

export default axiosInstance;
```

공통 타임아웃은 10초이며 요청/응답 Interceptor는 현재 사용하지 않습니다. API별 요청 함수와 로딩·실패 처리는 담당자가 구현합니다. 기능별 파일에서 새로운 Axios Instance를 중복 생성하지 않습니다.

아래는 구현 예시이며 현재 `companyApi.js`가 생성되어 있다는 의미는 아닙니다.

```js
// src/api/companyApi.js (구현 예시)
import axiosInstance from "./axiosInstance";

export async function getCompanies(params) {
  const response = await axiosInstance.get("/companies", { params });
  return response.data;
}
```

반환값은 응답 본문 전체이며 목록은 `result.data.list`, 건수는 `result.data.totalCount`에서 접근합니다. 백엔드 API 앞에 `/api`를 추가하지 않습니다.

### 6-2. API 목록

기준 문서: **★VMS_API_1.2.1_Revised.pdf (2026-12-01)**. 세부 필드와 상태 코드는 팀 공유 명세서를 참조합니다.

| Method | Endpoint                            | 용도                |
| ------ | ----------------------------------- | ------------------- |
| GET    | `/companies`                        | 기업 목록           |
| GET    | `/companies/:id`                    | 기업 상세           |
| GET    | `/companies/:id/rankings`           | 주변 순위           |
| GET    | `/companies/comparison-status`      | 비교 현황           |
| GET    | `/companies/:companyId/investments` | 투자 내역           |
| POST   | `/companies/:companyId/investments` | 투자 등록           |
| POST   | `/comparisons`                      | 비교 확정           |
| GET    | `/investments`                      | 전체 기업 투자 현황 |
| PATCH  | `/investments/:investmentId`        | 투자 코멘트 수정    |
| DELETE | `/investments/:investmentId`        | 투자 삭제           |
| GET    | `/news`                             | 최신 스타트업 뉴스  |

### 6-3. 공통 응답 및 요청 규칙

```json
{
  "success": true,
  "message": "조회에 성공했습니다.",
  "data": { "list": [], "totalCount": 0 }
}
```

```json
{
  "success": false,
  "message": "잘못된 요청입니다.",
  "error": { "code": "VALIDATION_ERROR" }
}
```

- 기본 page=1, size=5(최대 100). 빈 검색 결과는 HTTP 200 및 빈 list로 처리합니다.
- keyword는 기업명 또는 카테고리 부분 검색, category는 정확 일치입니다. 동시에 전달하면 두 조건을 모두 충족해야 합니다.
- 금액은 원 단위 정수 문자열로 전달합니다. 큰 정수의 정밀도를 잃지 않도록 무조건 Number로 변환하지 않습니다. 화면에서 필요한 단위만 변환합니다.
- 날짜는 ISO 8601 UTC 문자열이며 표시 형식은 UI에서 변환합니다.
- `logoUrl`이 null이면 대체 이미지를 표시합니다. `/images/...` 형태의 상대 경로는 백엔드 주소 기준으로 조합합니다.
- 조회·수정·삭제·비교 성공은 200, 투자 등록 성공은 201입니다. 삭제 성공은 200과 `data: null`입니다.

### 6-4. 비교 기능 구현 기준

기업 선택·해제는 React 상태로 관리하고 비교하기 버튼을 눌렀을 때만 POST `/comparisons`를 요청합니다.

```js
// 요청 예시
await axiosInstance.post("/comparisons", {
  myCompanyId: 1,
  targetCompanyIds: [2, 3],
});
```

비교 대상은 1~5개이며 중복 ID 및 내 기업 ID를 제외합니다. 요청 중 버튼을 비활성화하고 성공 후에만 결과, 선택 ID 및 비교 시각을 localStorage에 저장합니다. 로컬 이력 삭제는 서버의 비교 카운트에 영향을 주지 않습니다. 서버에는 개인 비교 이력 조회/삭제 API가 없습니다. 동일 조합을 재확정하면 새 비교로 집계됩니다.

주변 순위는 revenue(기본) 또는 employees 기준, 최대 5개이며 읽기 전용입니다. 비교 확정 결과의 investmentRank는 funding 내림차순 기준입니다. 투자 현황의 investmentRank는 요청한 정렬 기준에 따릅니다. 서로 다른 순위 의미를 혼동하지 않습니다.

### 6-5. 투자 기능 구현 기준

투자 등록은 investorName, amount, comment, password, passwordConfirm을 Body에 전달합니다. 비밀번호는 4~20자이고 확인값이 일치해야 합니다. 코멘트 수정 시 comment와 password만 전달하며 투자 금액/투자자 이름 수정은 지원하지 않습니다. DELETE Body는 Axios의 config.data로 전달합니다.

```js
await axiosInstance.delete(`/investments/${investmentId}`, {
  data: { password },
});
```

비밀번호를 URL, localStorage, 로그 등에 남기지 않습니다. 해싱 및 최종 검증은 백엔드에서 수행합니다. 프론트엔드 검증은 사용자 편의를 위한 것이며 서버 검증을 대체하지 않습니다.

### 6-6. 뉴스 기능 (보류)

랜딩페이지에서 GET `/news`를 사용하도록 계획되어 있습니다. 최신순 최대 4개, 첫 번째 대표 카드 및 나머지 일반 카드, 공통 썸네일, 네이버 뉴스 검색 출처를 표시합니다. 뉴스는 totalCount가 없으며 로딩·빈 목록·실패 UI는 다른 기능과 독립적으로 처리합니다. `newsApi.js`, `useNews.js`, `NewsSection.jsx` 등 실제 구현 파일은 아직 생성하지 않았습니다. 네이버 인증키를 프론트엔드에 넣지 않습니다.

### 6-7. 오류 처리

| HTTP      | UI 처리 예시                   |
| --------- | ------------------------------ |
| 400       | 입력값 확인                    |
| 403       | 비밀번호 불일치 안내           |
| 404       | 기업 또는 투자 기록 없음       |
| 429       | 요청 빈도 초과 안내            |
| 500       | 서버 오류 안내                 |
| 501       | 개발 중인 기능(현재 예상 응답) |
| 502 / 504 | 뉴스 요청 실패 또는 시간 초과  |

Axios 오류는 `error.response?.data?.error?.code`, `error.response?.data?.message`, `error.response?.status` 등으로 확인하고 응답 자체가 없는 네트워크 오류 및 타임아웃도 구분합니다. 구현 단계에서는 로딩, 성공, 빈 결과, 실패 상태를 모두 처리합니다.

## 7. 개발 및 검증

| 명령어          | 역할                      |
| --------------- | ------------------------- |
| npm ci          | lockfile 기준 패키지 설치 |
| npm run dev     | Vite 개발 서버 실행       |
| npm run lint    | ESLint 검사               |
| npm run build   | 배포용 dist 생성          |
| npm run preview | 빌드 결과 로컬 미리보기   |

사전작업에서 Axios 및 CORS를 통한 `/health/db` 연결, 개발 서버, 페이지 URL 접속 및 ESLint/빌드 검증을 완료했다고 보고되었습니다. 현재 페이지는 `return null`이므로 빈 화면이 정상입니다. 빈 화면 확인은 실행 오류 검사이며 페이지별 실제 기능이나 정확한 렌더링 결과까지 검증한 것은 아닙니다.

팀원은 담당 페이지에서 API 요청, 상태 관리, UI, 오류 처리 및 반응형 레이아웃을 구현하고 백엔드와 함께 테스트합니다. 공통 컴포넌트·스타일·API 계약을 변경할 때는 사전에 협의합니다.

## 8. Git 협업 가이드 (팀 합의안)

프론트엔드와 백엔드 저장소를 분리하며 페이지별 Vertical Slice 방식으로 담당 기능의 FE/BE를 함께 개발합니다. develop 중심 협업은 기본안이며 실제 저장소 설정은 팀 합의 후 확정합니다.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feat/company-list
# 기능 구현 및 테스트 후 필요한 파일만 stage, commit
git push -u origin feat/company-list
```

기능 브랜치에서 develop 대상으로 PR을 생성하고 리뷰 후 병합합니다. 최종 통합 테스트 후 develop을 main에 병합합니다. 공통 파일 변경은 관련 담당자와 사전에 공유합니다. 리뷰 인원 및 브랜치 보호 정책은 팀 규칙으로 확정합니다.

## 9. 파일 공유 및 배포

- 공유: 소스, public, .env.example, components.json, jsconfig.json, Vite 및 ESLint 설정, package.json, package-lock.json.
- 제외: 실제 .env, node_modules, dist, 로그, OS 임시 파일.
- `VITE_` 환경변수는 브라우저에 노출되므로 DB 비밀번호, API Secret 등 민감정보는 포함하지 않습니다.
- Render 정적 사이트 배포를 예정하고 있습니다. `npm ci` 및 `npm run build`로 빌드하고 `dist`를 게시하는 방안을 사용합니다.
- 배포 시 `VITE_API_URL`을 실제 백엔드 URL로 설정하고, 백엔드 CLIENT_URL을 프론트엔드 배포 Origin으로 설정합니다.
- BrowserRouter를 사용하므로 SPA 경로 새로고침이 동작하도록 `/*`에서 `/index.html`로 rewrite하는 설정을 배포 단계에서 검증합니다.

백엔드 저장소 주소 및 실제 배포 URL: 확정 후 추가 예정.
