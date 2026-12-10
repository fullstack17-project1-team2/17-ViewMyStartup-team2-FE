import { useState } from "react";
import BoardModal from "./BoardModal";
import FormField from "./FormField";
import {
  validatePostForm,
  hasError,
  getErrorMessage,
} from "@/lib/boardValidation";
import { createPost, updatePost } from "@/api/boards";

const EMPTY = {
  author: "",
  title: "",
  content: "",
  password: "",
  passwordConfirm: "",
};

// 게시글 작성(mode="create") / 수정(mode="edit") 모달
// 부모에서 열 때마다 key를 바꿔 주면 입력값이 깨끗하게 초기화됩니다.
function PostFormModal({ open, onOpenChange, mode, post, onDone }) {
  const isEdit = mode === "edit";
  const [values, setValues] = useState(
    isEdit
      ? { ...EMPTY, author: post.authorName, title: post.title, content: post.content }
      : EMPTY,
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
    const nextErrors = validatePostForm(values, true);
    setErrors(nextErrors);
    if (hasError(nextErrors)) return;

    setSubmitting(true);
    setServerError("");
    try {
      // 명세: 등록은 비밀번호 확인값까지, 수정은 제목/본문/비밀번호만 보냅니다.
      const result = isEdit
        ? await updatePost(post.id, {
            title: values.title.trim(),
            content: values.content.trim(),
            password: values.password,
          })
        : await createPost({
            authorName: values.author.trim(),
            title: values.title.trim(),
            content: values.content.trim(),
            password: values.password,
            passwordConfirm: values.passwordConfirm,
          });
      onOpenChange(false);
      onDone(result);
    } catch (error) {
      setServerError(
        getErrorMessage(
          error,
          isEdit ? "게시글을 수정하지 못했습니다." : "게시글을 등록하지 못했습니다.",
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
      title={isEdit ? "게시글 수정하기" : "게시글 작성하기"}
      submitLabel={isEdit ? "수정하기" : "등록하기"}
      submitting={submitting}
      serverError={serverError}
      onSubmit={handleSubmit}
    >
      {/* 수정할 때 작성자는 바꿀 수 없어서 읽기 전용입니다 */}
      <FormField id="post-author" name="author" label="작성자" placeholder="작성자 이름을 입력해 주세요" value={values.author} onChange={handleChange} error={errors.author} readOnly={isEdit} />
      <FormField id="post-title" name="title" label="제목" placeholder={isEdit ? "수정할 게시글 제목을 입력해 주세요" : "제목을 입력해 주세요"} value={values.title} onChange={handleChange} error={errors.title} />
      <FormField id="post-content" name="content" label="내용" multiline counterMax={1000} placeholder={isEdit ? "수정할 게시글 내용을 입력해 주세요" : "게시글 내용을 입력해 주세요"} value={values.content} onChange={handleChange} error={errors.content} />
      <FormField id="post-password" name="password" type="password" autoComplete="new-password" label="비밀번호" placeholder="비밀번호를 입력해 주세요" value={values.password} onChange={handleChange} error={errors.password} />
      <FormField id="post-password-confirm" name="passwordConfirm" type="password" autoComplete="new-password" label="비밀번호 확인" placeholder="비밀번호를 다시 한 번 입력해 주세요" value={values.passwordConfirm} onChange={handleChange} error={errors.passwordConfirm} />
    </BoardModal>
  );
}

export default PostFormModal;
