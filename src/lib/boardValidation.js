// 게시판 입력값 검증. 비밀번호 규칙은 투자(usePostInvestorValidation)와 같습니다.
const WHITESPACE = /[\s\u0085]/;

export function validatePassword(password) {
  if (!password) return "비밀번호를 입력해주세요.";
  if (WHITESPACE.test(password)) return "비밀번호에 공백을 포함할 수 없습니다.";
  if (password.length < 4) return "비밀번호를 4자리 이상 입력해주세요.";
  if (password.length > 20) return "비밀번호를 20자리 이하로 입력해주세요.";
  return "";
}

function validatePasswordConfirm(password, confirm) {
  if (!confirm) return "비밀번호 확인을 입력해주세요.";
  if (password !== confirm) return "비밀번호가 일치하지 않습니다.";
  return "";
}

function validateAuthor(author) {
  if (!author.trim()) return "작성자를 입력해주세요.";
  if (author.trim().length > 100) return "작성자는 100글자 이하로 입력해주세요.";
  return "";
}

// 게시글 폼. 내용 글자수는 Figma 시안(0 / 1,000)에 맞췄습니다. (API 명세 v1.2는 5000자라 더 엄격하게 제한)
export function validatePostForm(values, needsConfirm) {
  const errors = {
    // 수정할 때는 작성자를 바꿀 수 없어서 검사하지 않습니다.
    author: needsConfirm ? validateAuthor(values.author) : "",
    title: !values.title.trim()
      ? "제목을 입력해주세요."
      : values.title.trim().length > 50
        ? "제목은 50글자 이하로 입력해주세요."
        : "",
    content: !values.content.trim()
      ? "내용을 입력해주세요."
      : values.content.trim().length > 1000
        ? "내용은 1000글자 이하로 입력해주세요."
        : "",
    password: validatePassword(values.password),
    passwordConfirm: needsConfirm
      ? validatePasswordConfirm(values.password, values.passwordConfirm)
      : "",
  };
  return errors;
}

// 댓글 폼
export function validateCommentForm(values, needsConfirm) {
  return {
    author: needsConfirm ? validateAuthor(values.author) : "",
    content: !values.content.trim()
      ? "댓글 내용을 입력해주세요."
      : values.content.trim().length > 500
        ? "댓글은 500글자 이하로 입력해주세요."
        : "",
    password: validatePassword(values.password),
    passwordConfirm: needsConfirm
      ? validatePasswordConfirm(values.password, values.passwordConfirm)
      : "",
  };
}

export const hasError = (errors) => Object.values(errors).some(Boolean);

// 2026.12.03 14:20
export function formatDateTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// 서버 오류 → 화면에 보여줄 문구 (명세: 403 INVALID_PASSWORD, 404 NOT_FOUND, 400 VALIDATION_ERROR)
export function getErrorMessage(error, fallback) {
  const status = error?.response?.status;
  if (status === 403) return "비밀번호가 일치하지 않습니다.";
  if (status === 404) return "이미 삭제되었거나 존재하지 않습니다.";
  return error?.response?.data?.message || fallback;
}

// 삭제 모달: 비밀번호 + 비밀번호 확인
export function validateDeleteForm(values) {
  return {
    password: validatePassword(values.password),
    passwordConfirm: validatePasswordConfirm(values.password, values.passwordConfirm),
  };
}
