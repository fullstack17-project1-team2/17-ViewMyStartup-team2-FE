import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { postInvestment } from "@/api/investment";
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
  "w-full rounded-xl border border-input bg-transparent px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/40 sm:text-sm";
const ERROR_CLASS = "text-xs text-destructive";
const SUBMIT_FAILED_MESSAGE =
  "투자 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.";
const SUBMIT_UNKNOWN_MESSAGE =
  "투자 등록 결과를 확인하지 못했습니다. 투자 내역을 확인해 주세요.";

// 1,000 단위 쉼표가 정확하게 찍힌 형식입니다.
const COMMA_AMOUNT_PATTERN = /^[0-9]{1,3}(,[0-9]{3})+$/;

function isDigits(value) {
  return /^[0-9]+$/.test(value);
}

function removeCommas(value) {
  return value.replaceAll(",", "");
}

// 숫자만 있는 값에만 화면 표시용 쉼표를 붙입니다. 큰 금액도 정확하도록 문자열로 처리합니다.
function formatAmount(value) {
  if (!isDigits(value)) return value;
  return value.replace(/\B(?=([0-9]{3})+$)/g, ",");
}

// 화면의 금액을 검증에 쓸 값(raw)으로 바꿉니다.
// 자동으로 붙인 쉼표만 제거하고, 사용자가 입력한 문자는 그대로 둡니다.
// rawBeforeCaret은 커서 위치를 다시 잡기 위해 커서 앞부분을 담습니다.
function readAmountInput({
  value,
  caret,
  inputType,
  data,
  previous,
  pasteStart,
}) {
  const isPaste = inputType === "insertFromPaste";

  // 칸 전체를 올바른 쉼표 형식으로 붙여넣은 경우만 쉼표를 제거합니다.
  if (
    isPaste &&
    pasteStart === 0 &&
    caret === value.length &&
    COMMA_AMOUNT_PATTERN.test(value)
  ) {
    const raw = removeCommas(value);
    return { raw, rawBeforeCaret: raw };
  }

  const asTyped = { raw: value, rawBeforeCaret: value.slice(0, caret) };

  // 이전 값에 자동 쉼표가 없었다면 화면의 값이 사용자가 입력한 값입니다.
  if (!isDigits(previous)) return asTyped;

  // 지우기만 했다면 화면에 남은 쉼표는 모두 자동 쉼표입니다.
  if (inputType.startsWith("delete")) {
    return {
      raw: removeCommas(value),
      rawBeforeCaret: removeCommas(value.slice(0, caret)),
    };
  }

  // 새로 넣은 부분이 어디부터인지 찾습니다.
  let start = null;
  if (isPaste) start = pasteStart;
  else if (typeof data === "string") start = caret - data.length;
  if (start === null) return asTyped;

  const rawBeforeCaret =
    removeCommas(value.slice(0, start)) + value.slice(start, caret);

  return {
    raw: rawBeforeCaret + removeCommas(value.slice(caret)),
    rawBeforeCaret,
  };
}

export default function InvestmentModal({ company }) {
  const [investorName, setInvestorName] = useState("");
  const [amount, setAmount] = useState("");
  const [comment, setComment] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // 값을 한 번이라도 바꾼 입력창을 기억합니다.
  const [touched, setTouched] = useState({});

  // 붙여넣기가 시작된 위치를 잠시 기억합니다.
  const pasteStartRef = useRef(null);
  // 한글 조합을 시작하기 전의 금액을 잠시 기억합니다.
  const beforeCompositionRef = useRef("");

  // 비밀번호 보기 상태는 입력창마다 따로 관리합니다.
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // 등록 요청의 오류는 입력창별 오류와 따로 관리합니다.
  const [submitError, setSubmitError] = useState("");
  // 등록에 성공하면 취소 버튼을 눌러준 것처럼 모달을 닫습니다.
  const cancelButtonRef = useRef(null);

  // 모달을 닫으면 입력창은 사라지지만 state는 남기 때문에 직접 비웁니다.
  function resetForm() {
    setInvestorName("");
    setAmount("");
    setComment("");
    setPassword("");
    setPasswordConfirm("");
    setTouched({});
    setShowPassword(false);
    setShowPasswordConfirm(false);
    setSubmitError("");
  }

  const { errors, validate } = useInvestmentValidation(
    investorName,
    amount,
    comment,
    password,
    passwordConfirm,
  );

  // 값을 입력창에 저장하면서 '바꾼 적 있음'도 함께 표시합니다.
  function changeValue(name, setValue, value) {
    setValue(value);
    setTouched((prev) => ({ ...prev, [name]: true }));
  }

  // 바꾼 적 있는 입력창의 오류만 보여줍니다.
  function getShownError(name) {
    return touched[name] ? errors[name] : "";
  }

  function updateAmount({ input, inputType, data, previous }) {
    const { raw, rawBeforeCaret } = readAmountInput({
      value: input.value,
      caret: input.selectionStart,
      inputType,
      data,
      previous,
      pasteStart: pasteStartRef.current,
    });

    const display = formatAmount(raw);

    // 쉼표가 늘거나 줄어도 커서가 같은 숫자 뒤에 남도록 위치를 계산합니다.
    let caret = rawBeforeCaret.length;
    if (isDigits(raw)) {
      caret = 0;
      for (let count = 0; count < rawBeforeCaret.length; caret++) {
        if (display[caret] !== ",") count++;
      }
      // Delete 키로 쉼표를 지우려 하면 쉼표 뒤로 넘어가 다음 숫자를 지울 수 있게 합니다.
      if (inputType.endsWith("Forward") && display[caret] === ",") caret++;
    }

    input.value = display;
    input.setSelectionRange(caret, caret);
    changeValue("amount", setAmount, raw);
  }

  function handleAmountChange(e) {
    // 한글을 조합하는 중에 값을 고치면 글자가 중복되므로, 조합이 끝난 뒤에 정리합니다.
    if (e.nativeEvent.isComposing) {
      changeValue("amount", setAmount, e.target.value);
      return;
    }

    const { inputType = "", data } = e.nativeEvent;
    updateAmount({ input: e.target, inputType, data, previous: amount });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    setSubmitError("");

    try {
      const result = await postInvestment(company.id, {
        investorName: investorName.trim(),
        amount,
        comment: comment.trim(),
        password,
        passwordConfirm,
      });

      // 201 응답에 생성된 투자 기록의 id까지 있어야 성공으로 봅니다.
      const investmentId = result.data?.id;
      const isCreated =
        result.status === 201 &&
        result.success === true &&
        Number.isInteger(investmentId) &&
        investmentId >= 1;

      if (!isCreated) {
        setSubmitError(SUBMIT_UNKNOWN_MESSAGE);
        return;
      }

      // 모달이 닫히면서 resetForm이 실행됩니다.
      cancelButtonRef.current?.click();
    } catch (error) {
      // 응답이 없거나 서버 오류(5xx)면 저장됐는지 알 수 없습니다.
      const status = error?.response?.status;
      setSubmitError(
        !status || status >= 500
          ? SUBMIT_UNKNOWN_MESSAGE
          : SUBMIT_FAILED_MESSAGE,
      );
    }
  }

  return (
    <DialogContent
      className="investment-modal flex max-h-[calc(100dvh-2rem)] flex-col p-4 sm:max-w-[496px] sm:p-5"
      aria-describedby={undefined}
      // 취소, X, ESC 등 어떤 방법으로 닫아도 실행됩니다.
      onCloseAutoFocus={resetForm}
    >
      <form className="flex min-h-0 flex-col gap-4" onSubmit={handleSubmit}>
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
              value={investorName}
              aria-invalid={Boolean(getShownError("investorName"))}
              onChange={(e) =>
                changeValue("investorName", setInvestorName, e.target.value)
              }
            />
            {getShownError("investorName") && (
              <p className={ERROR_CLASS}>{getShownError("investorName")}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="investment-amount" className="font-semibold">
              투자 금액
            </label>
            <input
              id="investment-amount"
              type="text"
              inputMode="numeric"
              placeholder="투자 금액을 입력해 주세요"
              className={`${INPUT_CLASS} h-11`}
              value={formatAmount(amount)}
              aria-invalid={Boolean(getShownError("amount"))}
              onPaste={(e) => {
                pasteStartRef.current = e.currentTarget.selectionStart;
              }}
              onChange={handleAmountChange}
              onCompositionStart={() => {
                beforeCompositionRef.current = amount;
              }}
              onCompositionEnd={(e) =>
                updateAmount({
                  input: e.currentTarget,
                  inputType: "insertCompositionText",
                  data: e.data,
                  previous: beforeCompositionRef.current,
                })
              }
            />
            {getShownError("amount") && (
              <p className={ERROR_CLASS}>{getShownError("amount")}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="investment-comment" className="font-semibold">
              투자 코멘트
            </label>
            <textarea
              id="investment-comment"
              placeholder="투자에 대한 코멘트를 입력해 주세요"
              className={`${INPUT_CLASS} min-h-24 shrink-0 resize-none py-3`}
              value={comment}
              aria-invalid={Boolean(getShownError("comment"))}
              onChange={(e) =>
                changeValue("comment", setComment, e.target.value)
              }
            ></textarea>
            {getShownError("comment") && (
              <p className={ERROR_CLASS}>{getShownError("comment")}</p>
            )}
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
                value={password}
                aria-invalid={Boolean(getShownError("password"))}
                onChange={(e) =>
                  changeValue("password", setPassword, e.target.value)
                }
              />
              <div className="absolute inset-y-0 right-2 flex items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={
                    showPassword ? "비밀번호 숨기기" : "비밀번호 표시"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            {getShownError("password") && (
              <p className={ERROR_CLASS}>{getShownError("password")}</p>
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
                value={passwordConfirm}
                aria-invalid={Boolean(getShownError("passwordConfirm"))}
                onChange={(e) =>
                  changeValue(
                    "passwordConfirm",
                    setPasswordConfirm,
                    e.target.value,
                  )
                }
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
            {getShownError("passwordConfirm") && (
              <p className={ERROR_CLASS}>{getShownError("passwordConfirm")}</p>
            )}
          </div>
        </div>

        {submitError && (
          <p role="alert" className={`${ERROR_CLASS} text-center`}>
            {submitError}
          </p>
        )}

        <div className="flex gap-3">
          <DialogClose asChild>
            <Button
              ref={cancelButtonRef}
              type="button"
              variant="outline"
              className="h-12 flex-1 rounded-full border-primary text-primary hover:text-primary dark:border-primary"
            >
              취소
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={!validate()}
            className="h-12 flex-1 rounded-full"
          >
            투자하기
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
