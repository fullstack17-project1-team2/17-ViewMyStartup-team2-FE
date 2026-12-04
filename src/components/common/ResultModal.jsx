import { useEffect, useRef } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

// 등록, 수정, 삭제 같은 작업의 결과를 알려주는 공통 모달입니다.
export default function ResultModal({
  open,
  message,
  onConfirm,
  onOpenChange,
}) {
  // state와 달리 ref는 바로 값이 바뀌어서, 화면이 다시 그려지기 전의 연속 클릭도 막을 수 있습니다.
  const confirmedRef = useRef(false);
  // 모달이 열릴 때 포커스를 줄 확인 버튼입니다.
  const confirmButtonRef = useRef(null);

  // 모달이 새로 열리면 다시 확인할 수 있게 합니다.
  useEffect(() => {
    if (open) confirmedRef.current = false;
  }, [open]);

  function handleConfirm(event) {
    // 이미 확인했거나 닫히는 중이면 onConfirm과 닫기를 다시 실행하지 않습니다.
    if (!open || confirmedRef.current) {
      event.preventDefault();
      return;
    }
    onConfirm();
    confirmedRef.current = true;
  }

  // 기본 동작은 첫 번째 포커스 대상(메시지)을 고르므로, 막고 확인 버튼에 포커스를 줍니다.
  function handleOpenAutoFocus(event) {
    event.preventDefault();
    confirmButtonRef.current?.focus();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[calc(100dvh-2rem)] min-h-[161px] w-[calc(100%-2rem)] max-w-[343px] flex-col items-center gap-[31px] px-4 pt-[54px] pb-4 sm:min-h-[186px] sm:max-w-[496px] sm:pt-[61px] sm:pb-6"
        showCloseButton={false}
        aria-describedby={undefined}
        onOpenAutoFocus={handleOpenAutoFocus}
      >
        {/* 메시지를 제목으로 사용해 스크린리더가 모달을 열 때 읽을 수 있게 합니다. */}
        {/* 긴 메시지를 키보드로 스크롤할 수 있도록 tabIndex를 줍니다. */}
        <DialogTitle
          tabIndex={0}
          className="min-h-0 w-full overflow-y-auto rounded-md text-center text-sm leading-5 break-keep wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[15px] sm:leading-[22px]"
        >
          {message}
        </DialogTitle>

        {/* 모달이 열리면 이 버튼이 포커스를 받습니다. 닫기는 DialogClose가 담당합니다. */}
        <DialogClose asChild>
          <Button
            ref={confirmButtonRef}
            type="button"
            className="h-10 w-[124px] rounded-full text-sm font-semibold sm:h-12 sm:w-[194px] sm:text-base"
            onClick={handleConfirm}
          >
            확인
          </Button>
        </DialogClose>

        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-3 right-3 sm:top-6 sm:right-6"
            aria-label="닫기"
          >
            <XIcon className="size-6 sm:size-8" />
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
