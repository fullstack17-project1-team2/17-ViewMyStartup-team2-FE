import CompanyLogo from "@/components/common/CompanyLogo";

export default function SelectedCompany({ company, isLoading, errorMessage }) {
  // 상태에 따라 카드 안에 보여줄 내용을 고릅니다.
  function renderContent() {
    if (isLoading) {
      return (
        <p className="text-sm text-muted-foreground">
          기업 정보를 불러오는 중입니다...
        </p>
      );
    }

    // 자세한 오류 문구는 아래의 비교 결과 영역에서 보여주므로 여기서는 반복하지 않습니다.
    if (errorMessage) {
      return (
        <p className="text-sm text-muted-foreground">
          기업 정보를 표시할 수 없습니다.
        </p>
      );
    }

    if (!company) {
      return (
        <p className="text-sm text-muted-foreground">
          표시할 기업 정보가 없습니다.
        </p>
      );
    }

    return (
      <>
        <CompanyLogo
          name={company.name}
          logoUrl={company.logoUrl}
          sizeClassName="h-20 w-20"
        />
        <div>
          <p className="break-words text-xl font-semibold text-foreground">
            {company.name}
          </p>
          <p className="text-base text-muted-foreground">{company.category}</p>
        </div>
      </>
    );
  }

  return (
    <section className="mb-12 w-full min-[745px]:mb-16">
      <h2 className="mb-4 text-base font-bold min-[376px]:text-lg min-[745px]:text-xl">
        내가 선택한 기업
      </h2>
      <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-sm bg-card px-5 py-6 text-center min-[376px]:min-h-[240px] min-[745px]:min-h-[300px]">
        {renderContent()}
      </div>
    </section>
  );
}
