import { useState } from "react";
import BoardModal from "./BoardModal";
import FormField from "./FormField";
import {
  validateCommentForm,
  hasError,
  getErrorMessage,
} from "@/lib/boardValidation";
import { createComment, updateComment } from "@/api/boards";

const EMPTY = { author: "", content: "", password: "", passwordConfirm: "" };

// 댓글 작성(mode="create", postId 필요) / 수정(mode="edit", comment 필요) 모달
function CommentFormModal({ open, onOpenChange, mode, postId, comment, onDone }) {
  const isEdit = mode === "edit";
  const [values, setValues] = useState(
    isEdit ? { ...EMPTY, author: comment.authorName, content: comment.content } : EMPTY,
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  async function handleSubmit() {
    const nextErrors = validateCommentForm(values, true);
    setErrors(nextErrors);
    if (hasError(nextErrors)) return;

    setSubmitting(true);
    setServerError("");
    try {
      // 명세: 등록은 비밀번호 확인값까지, 수정은 본문/비밀번호만 보냅니다.
      if (isEdit) {
        await updateComment(comment.id, {
          content: values.content.trim(),
          password: values.password,
        });
      } else {
        await createComment(postId, {
          authorName: values.author.trim(),
          content: values.content.trim(),
          password: values.password,
          passwordConfirm: values.passwordConfirm,
        });
      }
      onOpenChange(false);
      onDone();
    } catch (error) {
      setServerError(
        getErrorMessage(
          error,
          isEdit ? "댓글을 수정하지 못했습니다." : "댓글을 등록하지 못했습니다.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BoardModal
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "댓글 수정하기" : "댓글 작성하기"}
      submitLabel={isEdit ? "수정하기" : "등록하기"}
      submitting={submitting}
      serverError={serverError}
      onSubmit={handleSubmit}
    >
      <FormField id="comment-author" name="author" label="작성자" placeholder="작성자 이름을 입력해 주세요" value={values.author} onChange={handleChange} error={errors.author} readOnly={isEdit} />
      <FormField id="comment-content" name="content" label="내용" multiline counterMax={500} placeholder={isEdit ? "수정할 댓글 내용을 입력해 주세요" : "댓글 내용을 입력해 주세요"} value={values.content} onChange={handleChange} error={errors.content} />
      <FormField id="comment-password" name="password" type="password" autoComplete="new-password" label="비밀번호" placeholder="비밀번호를 입력해 주세요" value={values.password} onChange={handleChange} error={errors.password} />
      <FormField id="comment-password-confirm" name="passwordConfirm" type="password" autoComplete="new-password" label="비밀번호 확인" placeholder="비밀번호를 다시 한 번 입력해 주세요" value={values.passwordConfirm} onChange={handleChange} error={errors.passwordConfirm} />
    </BoardModal>
  );
}

export default CommentFormModal;
