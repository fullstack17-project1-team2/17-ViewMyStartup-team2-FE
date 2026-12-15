import { useState } from "react";
import BoardModal from "./BoardModal";
import FormField from "./FormField";
import { validateDeleteForm, hasError, getErrorMessage } from "@/lib/boardValidation";

// 게시글 삭제 / 댓글 삭제 확인 모달 (비밀번호 + 비밀번호 확인)
//  - title:   "게시글 삭제하기" | "댓글 삭제하기"
//  - kind:    "게시글" | "댓글"  (안내 문구에 들어감)
//  - infoRows: 위쪽 정보 박스 [{ label: "작성자", value: "홍길동" }, ...]
//  - onDelete(password): 삭제 API 호출 함수
function DeleteConfirmModal({ open, onOpenChange, title, kind, infoRows, onDelete, onDone }) {
  const [values, setValues] = useState({ password: "", passwordConfirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  async function handleSubmit() {
    const nextErrors = validateDeleteForm(values);
    setErrors(nextErrors);
    if (hasError(nextErrors)) return;

    setSubmitting(true);
    setServerError("");
    try {
      await onDelete(values.password);
      onOpenChange(false);
      onDone();
    } catch (err) {
      setServerError(getErrorMessage(err, "삭제하지 못했습니다."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BoardModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      submitLabel="삭제하기"
      submitting={submitting}
      serverError={serverError}
      onSubmit={handleSubmit}
    >
      {/* 무엇을 지우는지 보여주는 정보 박스 */}
      <dl className="space-y-2 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        {infoRows.map(({ label, value }) => (
          <div key={label} className="flex gap-3">
            <dt className="w-12 shrink-0 font-semibold">{label}</dt>
            <dd className="min-w-0 flex-1 break-words border-l border-border pl-3 text-text-secondary">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="py-2 text-center">
        <p className="text-base font-semibold sm:text-lg">
          정말로 이 {kind}을 삭제하시겠습니까?
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          삭제된 {kind}은 복구할 수 없습니다.
        </p>
      </div>

      <FormField id="delete-password" name="password" type="password" autoComplete="current-password" label="비밀번호" placeholder="비밀번호를 입력해 주세요" value={values.password} onChange={handleChange} error={errors.password} />
      <FormField id="delete-password-confirm" name="passwordConfirm" type="password" autoComplete="current-password" label="비밀번호 확인" placeholder="비밀번호를 다시 한 번 입력해 주세요" value={values.passwordConfirm} onChange={handleChange} error={errors.passwordConfirm} />
    </BoardModal>
  );
}

export default DeleteConfirmModal;
