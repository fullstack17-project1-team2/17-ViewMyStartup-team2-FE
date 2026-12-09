// 삭제 모달 & 삭제 실패 팝업
// 디자인 시안의 삭제 권한 인증 모달과 비밀번호 불일치 시 뜨는 삭제 실패 팝업을 함께 다룸

import { useEffect, useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { deleteInvestment } from "../../api/investment";
import { Button } from "../ui/button";

export default function InvestmentModalDelete({
  isOpen,
  investment,
  onClose,
  onSuccess,
}) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failPopupMessage, setFailPopupMessage] = useState("");

  useEffect(() => {
    if (isOpen) {
      setPassword("");
      setShowPassword(false);
      setFailPopupMessage("");
      setIsSubmitting(false);
    }
  }, [isOpen, investment]);

  if (!isOpen || !investment) return null;

  async function handleDelete(e) {
    e.preventDefault();

    if (!password) {
      setFailPopupMessage("비밀번호를 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      await deleteInvestment(investment.id, password);
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;

      if (status === 400) {
        setFailPopupMessage(
          message || "잘못된 요청입니다. 입력 정보를 확인해주세요.",
        );
      } else if (status === 403) {
        setFailPopupMessage("잘못된 비밀번호로 삭제에 실패하셨습니다.");
      } else if (status === 404) {
        setFailPopupMessage("이미 삭제되었거나 존재하지 않는 투자 내역입니다.");
      } else {
        setFailPopupMessage(message || "삭제 처리 중 오류가 발생했습니다.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // 3. 투자 현황 - 기업 삭제 실패 팝업
  if (failPopupMessage) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
        role="alertdialog"
        aria-modal="true"
      >
        <div className="w-full max-w-[380px] rounded-2xl border border-zinc-800 bg-[#18181b] p-6 text-center text-white shadow-2xl">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setFailPopupMessage("");
                setPassword("");
              }}
              aria-label="실패 팝업 닫기"
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-sm font-medium text-zinc-100">
            {failPopupMessage}
          </p>
          <Button
            type="button"
            onClick={() => {
              setFailPopupMessage("");
              setPassword("");
            }}
            className="mt-6 h-10 w-28 rounded-full bg-orange-500 text-white hover:bg-orange-600"
          >
            확인
          </Button>
        </div>
      </div>
    );
  }

  // 3. 투자 현황 - 삭제 권한 인증 모달
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-investment-title"
    >
      <div className="w-full max-w-[420px] rounded-2xl border border-zinc-800 bg-[#18181b] p-6 text-white shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="delete-investment-title" className="text-lg font-bold">
            삭제 권한 인증
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="삭제 모달 닫기"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleDelete} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="delete-investment-password"
              className="text-sm font-medium text-zinc-300"
            >
              비밀번호
            </label>
            <div className="relative">
              <input
                id="delete-investment-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="패스워드를 입력해주세요"
                className="h-11 w-full rounded-xl border border-zinc-700 bg-zinc-900/90 pr-11 pl-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-orange-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 표시"}
                className="absolute inset-y-0 right-2.5 flex items-center text-zinc-400 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="mt-2 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-11 flex-1 rounded-full border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 flex-1 rounded-full bg-orange-500 text-white hover:bg-orange-600"
            >
              {isSubmitting ? "삭제 중..." : "삭제하기"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
