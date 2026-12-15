import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

// 게시판 모달 공통 틀: 제목 + 내용 + [취소] [확인] 버튼
function BoardModal({
  open,
  onOpenChange,
  title,
  submitLabel,
  submitting = false,
  serverError = "",
  onSubmit,
  children,
}) {
  function handleSubmit(event) {
    event.preventDefault();
    if (!submitting) onSubmit();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[343px] gap-0 overflow-y-auto rounded-2xl border border-zinc-500 bg-background p-5 sm:max-w-[560px] sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between">
          <DialogTitle className="text-xl font-bold sm:text-2xl">{title}</DialogTitle>

          <DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="닫기">
              <XIcon className="size-6" />
            </Button>
          </DialogClose>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {children}

          {serverError && (
            <p role="alert" className="text-sm text-destructive sm:pl-32">
              {serverError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-4 sm:px-6">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="h-12 rounded-lg border-zinc-500 text-base font-semibold"
              >
                취소
              </Button>
            </DialogClose>

            <Button
              type="submit"
              disabled={submitting}
              className="h-12 rounded-lg text-base font-semibold"
            >
              {submitting ? "처리 중..." : submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default BoardModal;
