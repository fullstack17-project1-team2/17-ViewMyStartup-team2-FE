// 라벨(왼쪽) + 입력창(오른쪽) + 오류 문구 한 세트. 모바일에서는 라벨이 위로 올라갑니다.
const inputClass =
  "w-full rounded-lg border bg-background px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary read-only:cursor-default read-only:bg-secondary read-only:text-muted-foreground read-only:focus:border-border";

// counterMax를 주면 입력창 오른쪽 아래에 "0 / 1,000" 글자수를 보여줍니다.
function FormField({ id, label, error, multiline = false, counterMax, value, ...props }) {
  const Tag = multiline ? "textarea" : "input";

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
      <label htmlFor={id} className="pt-0 text-sm font-semibold sm:w-28 sm:shrink-0 sm:pt-3">
        {label}
      </label>

      <div className="min-w-0 flex-1">
        <div className="relative">
          <Tag
            id={id}
            value={value}
            maxLength={counterMax}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${inputClass} ${
              multiline ? "h-40 resize-none px-4 pt-3 pb-9" : "h-11"
            } ${error ? "border-destructive" : "border-border"}`}
            {...props}
          />
          {counterMax && (
            <span className="pointer-events-none absolute right-3 bottom-2 text-xs text-muted-foreground">
              {value.length.toLocaleString()} / {counterMax.toLocaleString()}
            </span>
          )}
        </div>

        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default FormField;
