import { NEWS_CATEGORIES } from "../../constants/newsCategories.js";

// 1. 뉴스 카테고리 선택 버튼
export default function NewsCategoryTabs({
  category,
  onCategoryChange,
}) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="뉴스 카테고리"
    >
      {NEWS_CATEGORIES.map((item) => {
        const isSelected = category === item.value;

        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onCategoryChange(item.value)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              isSelected
                ? "bg-orange-600 text-white"
                : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}