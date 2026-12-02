const getErrors = (
  investorName,
  amount,
  comment,
  password,
  passwordConfirm,
) => {
  const newErrors = {
    investorName: "",
    amount: "",
    comment: "",
    password: "",
    passwordConfirm: "",
  };

  // 1. 투자자 이름 검증
  if (!investorName.trim()) {
    newErrors.investorName = "투자자 이름은 필수 입력 항목입니다.";
  } else if (investorName.length > 100) {
    newErrors.investorName = "투자자 이름은 100글자 이하로 입력해주세요.";
  }
  // 2. 투자 금액 검증
  if (!amount.trim()) {
    newErrors.amount = "투자 금액은 필수 입력 항목입니다.";
  } else if (!/^[0-9]+$/.test(amount)) {
    newErrors.amount = "투자 금액을 정수로 입력해주세요.";
  } else if (BigInt(amount) < 1000n) {
    newErrors.amount = "최소 투자 가능 금액은 1,000원 이상입니다.";
  }
  // 3. 투자 코멘트 검증
  if (!comment.trim()) {
    newErrors.comment = "투자에 대한 코멘트를 입력해주세요.";
  }
  // 4.비밀번호 번호 검증
  if (!password.trim()) {
    newErrors.password = "비밀번호를 입력해주세요.";
  } else if (password.length < 4) {
    newErrors.password = "비밀번호를 4자리 이상 입력해주세요.";
  } else if (password.length > 20) {
    newErrors.password = "비밀번호를 20자리 이하로 입력해주세요.";
  }
  // 5. 비밀번호 일치 여부 검증
  if (!passwordConfirm.trim()) {
    newErrors.passwordConfirm = "확인 비밀번호를 입력해주세요.";
  } else if (passwordConfirm !== password) {
    newErrors.passwordConfirm = "비밀번호가 일치하지 않습니다.";
  }
  // 6. 검증 결과 반환
  return newErrors;
};

const useInvestmentValidation = (
  investorName,
  amount,
  comment,
  password,
  passwordConfirm,
) => {
  const errors = getErrors(
    investorName,
    amount,
    comment,
    password,
    passwordConfirm,
  );

  const validate = (
    investorName,
    amount,
    comment,
    password,
    passwordConfirm,
  ) => {
    const newErrors = getErrors(
      investorName,
      amount,
      comment,
      password,
      passwordConfirm,
    );
    return Object.values(newErrors).every((message) => message === "");
  };

  return { errors, validate };
};

export default useInvestmentValidation;
