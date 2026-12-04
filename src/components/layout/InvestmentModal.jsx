import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CompanyLogo from "@/components/common/CompanyLogo";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import useInvestmentValidation from "../../hooks/usePostInvestorValidation";

// 여러 입력창에 똑같이 적용하는 스타일입니다.
const INPUT_CLASS =
  "w-full rounded-xl border border-input bg-transparent px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm";
const ERROR_CLASS = "text-xs text-destructive";

export default function InvestmentModal({ company }) {
  const [investorName, setInvestorName] = useState("");
  const [amount, setAmount] = useState("");
  const [comment, setComment] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const [submitted, setSubmitted] = useState(false);

  // 비밀번호 보기 상태는 입력창마다 따로 관리합니다.
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // 모달을 닫으면 입력창은 사라지지만 state는 남기 때문에 직접 비웁니다.
  function resetForm() {
    setInvestorName("");
    setAmount("");
    setComment("");
    setPassword("");
    setPasswordConfirm("");
    setSubmitted(false);
    setShowPassword(false);
    setShowPasswordConfirm(false);
  }

  const { errors } = useInvestmentValidation(
    investorName,
    amount,
    comment,
    password,
    passwordConfirm,
  );

  const isFilled = [
    investorName,
    amount,
    comment,
    password,
    passwordConfirm,
  ].every((value) => value.trim() !== "");

  return (
    <DialogContent
      className="investment-modal flex max-h-[calc(100dvh-2rem)] flex-col p-4 sm:max-w-[496px] sm:p-5"
      aria-describedby={undefined}
      // 취소, X, ESC 등 어떤 방법으로 닫아도 실행됩니다.
      onCloseAutoFocus={resetForm}
    >
      <form
        className="flex min-h-0 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="investment-modal__header pr-8">
          <DialogTitle className="text-lg font-bold">
            기업에 투자하기
          </DialogTitle>
        </div>

        {/* 화면 높이가 부족하면 이 영역만 스크롤합니다. 제목과 버튼은 계속 보입니다. */}
        <div className="-mx-1 flex min-h-0 flex-col gap-5 overflow-y-auto px-1 py-1">
          <div className="investment-modal__company flex flex-col gap-2">
            <p className="font-semibold">투자 기업 정보</p>
            <div className="flex items-center gap-3">
              <CompanyLogo
                name={company.name}
                logoUrl={company.logoUrl}
                sizeClassName="h-10 w-10"
              />
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                <strong className="text-base wrap-anywhere">
                  {company.name}
                </strong>
                <span className="text-muted-foreground wrap-anywhere">
                  {company.category}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="investor-name" className="font-semibold">
              투자자 이름
            </label>
            <input
              id="investor-name"
              type="text"
              placeholder="투자자 이름을 입력해 주세요"
              className={`${INPUT_CLASS} h-11`}
              onChange={(e) => setInvestorName(e.target.value)}
            />
            {errors.investorName && (
              <p className={ERROR_CLASS}>{errors.investorName}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="investment-amount" className="font-semibold">
              투자 금액
            </label>
            <input
              id="investment-amount"
              type="number"
              placeholder="투자 금액을 입력해 주세요"
              className={`${INPUT_CLASS} h-11`}
              onChange={(e) => setAmount(e.target.value)}
            />
            {errors.amount && <p className={ERROR_CLASS}>{errors.amount}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="investment-comment" className="font-semibold">
              투자 코멘트
            </label>
            <textarea
              id="investment-comment"
              placeholder="투자에 대한 코멘트를 입력해 주세요"
              className={`${INPUT_CLASS} min-h-24 shrink-0 resize-none py-3`}
              onChange={(e) => setComment(e.target.value)}
            ></textarea>
            {errors.comment && <p className={ERROR_CLASS}>{errors.comment}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="font-semibold">
              비밀번호
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="비밀번호를 입력해주세요"
                className={`${INPUT_CLASS} h-11 pr-12`}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="absolute inset-y-0 right-2 flex items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 표시"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            {errors.password && (
              <p className={ERROR_CLASS}>{errors.password}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password-confirm" className="font-semibold">
              비밀번호 확인
            </label>
            <div className="relative">
              <input
                id="password-confirm"
                type={showPasswordConfirm ? "text" : "password"}
                placeholder="비밀번호를 다시 한 번 입력해주세요"
                className={`${INPUT_CLASS} h-11 pr-12`}
                onChange={(e) => setPasswordConfirm(e.target.value)}
              />
              <div className="absolute inset-y-0 right-2 flex items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={
                    showPasswordConfirm
                      ? "비밀번호 확인 숨기기"
                      : "비밀번호 확인 표시"
                  }
                  onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                >
                  {showPasswordConfirm ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            {errors.passwordConfirm && (
              <p className={ERROR_CLASS}>{errors.passwordConfirm}</p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="h-12 flex-1 rounded-full border-primary text-primary hover:text-primary dark:border-primary"
            >
              취소
            </Button>
          </DialogClose>
          {/* 투자 등록 기능을 만들기 전까지 항상 비활성화합니다. */}
          <Button type="submit" disabled className="h-12 flex-1 rounded-full">
            투자하기
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
