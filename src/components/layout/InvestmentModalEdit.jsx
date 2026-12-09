// 투자 코멘트 수정 모달 (투자자와 투자금액은 수정 불가)
// InvestmentModal.jsx와 분리해 별도로 작성
// 투자 코멘트(comment, 공백 제거 후 1~1000자)와 비밀번호(password, 4~20자)를
// 입력받아 PATCH /investments/:investmentId를 호출

import { useEffect, useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { patchInvestment } from "../../api/investment";
import { Button } from "../ui/button";

const INPUT_CLASS =
  "w-full rounded-xl border border-zinc-700 bg-zinc-900/90 px-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-orange-500";

export default function InvestmentModalEdit({
  isOpen,
  company,
  investment,
  onClose,
  onSuccess,
}) {
  const [comment, setComment] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && investment) {
      setComment(investment.comment ?? "");
      setPassword("");
      setShowPassword(false);
      setErrorMsg("");
      setIsSubmitting(false);
    }
  }, [isOpen, investment]);

  if (!isOpen || !investment) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedComment = comment.trim();

    if (!trimmedComment || trimmedComment.length > 1000) {
      setErrorMsg("투자 코멘트는 1자 이상 1000자 이하로 입력해 주세요.");
      return;
    }

    if (password.length < 4 || password.length > 20) {
      setErrorMsg("비밀번호는 4자 이상 20자 이하로 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      await patchInvestment(investment.id, {
        comment: trimmedComment,
        password,
      });
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const status = error?.response?.status;
      if (status === 403) {
        setErrorMsg("비밀번호가 일치하지 않습니다.");
      } else if (status === 404) {
        setErrorMsg("투자 내역을 찾을 수 없습니다.");
      } else {
        setErrorMsg(
          error?.response?.data?.message ||
            "투자 내역 수정에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-investment-title"
    >
      <div className="w-full max-w-[496px] rounded-2xl border border-zinc-800 bg-[#18181b] p-6 text-white shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="edit-investment-title" className="text-lg font-bold">
            투자 내역 수정하기
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="수정 모달 닫기"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
            <p className="text-xs text-zinc-400">투자 기업 정보</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-semibold text-white">{company?.name}</span>
              <span className="text-xs text-zinc-400">{company?.category}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-zinc-200">
              투자자 이름
            </label>
            <input
              type="text"
              value={investment.investorName ?? ""}
              disabled
              readOnly
              className={`${INPUT_CLASS} h-11 cursor-not-allowed opacity-60`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="edit-investment-comment"
              className="text-sm font-semibold text-zinc-200"
            >
              투자 코멘트
            </label>
            <textarea
              id="edit-investment-comment"
              autoFocus
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="투자에 대한 코멘트를 입력해 주세요"
              className={`${INPUT_CLASS} min-h-24 resize-none py-3`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="edit-investment-password"
              className="text-sm font-semibold text-zinc-200"
            >
              비밀번호
            </label>
            <div className="relative">
              <input
                id="edit-investment-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호를 입력해주세요"
                className={`${INPUT_CLASS} h-11 pr-11`}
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

          {errorMsg && (
            <p role="alert" className="text-xs text-red-400">
              {errorMsg}
            </p>
          )}

          <div className="mt-2 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-11 flex-1 rounded-full border-orange-500 text-orange-400 hover:bg-orange-500/10 hover:text-orange-300"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 flex-1 rounded-full bg-orange-500 text-white hover:bg-orange-600"
            >
              {isSubmitting ? "수정 중..." : "수정하기"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
