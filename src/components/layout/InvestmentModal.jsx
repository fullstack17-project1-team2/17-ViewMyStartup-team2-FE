import { useState } from "react";
import {
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import useInvestmentValidation from "../../hooks/usePostInvestorValidation";

export default function InvestmentModal({ company }) {
  const [investorName, setInvestorName] = useState("");
  const [amount, setAmount] = useState("");
  const [comment, setComment] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const [submitted, setSubmitted] = useState(false);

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
    <DialogContent className="investment-modal">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="investment-modal__header">
          <DialogTitle>기업에 투자하기</DialogTitle>
        </div>
        <div className="investment-modal__company">
          {company.image && <img src={company.image} alt="" />}
          <div>
            <p>투자 기업 정보</p>
            <strong>{company.name}</strong>
          </div>
          <span>{company.category}</span>
        </div>

        <div className="investment-modal__fields">
          <label htmlFor="investor-name">투자자 이름</label>
          <input
            id="investor-name"
            type="text"
            placeholder="투자자 이름을 입력해 주세요"
            onChange={(e) => setInvestorName(e.target.value)}
          />
          {errors.investorName && <p>{errors.investorName}</p>}

          <label htmlFor="investment-amount">투자 금액</label>
          <input
            id="investment-amount"
            type="number"
            placeholder="투자 금액을 입력해 주세요"
            onChange={(e) => setAmount(e.target.value)}
          />
          {errors.amount && <p>{errors.amount}</p>}

          <label htmlFor="investment-comment">투자 코멘트</label>
          <textarea
            id="investment-comment"
            placeholder="투자에 대한 코멘트를 입력해 주세요"
            onChange={(e) => setComment(e.target.value)}
          ></textarea>
          {errors.comment && <p>{errors.comment}</p>}

          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            placeholder="비밀번호를 입력해주세요"
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && <p>{errors.password}</p>}

          <label htmlFor="password-confirm">비밀번호 확인</label>
          <input
            id="password-confirm"
            type="password"
            placeholder="비밀번호를 다시 한 번 입력해주세요"
            onChange={(e) => setPasswordConfirm(e.target.value)}
          />
          {errors.passwordConfirm && <p>{errors.passwordConfirm}</p>}
        </div>

        <div className="investment-modal__actions">
          <DialogClose type="button">취소</DialogClose>
          <button type="submit" className="rounded-lg bg-orange-500">
            투자하기
          </button>
        </div>
      </form>
    </DialogContent>
  );
}
