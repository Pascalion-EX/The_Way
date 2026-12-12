import { useId } from "react";
import { GAME_CATEGORIES } from "../../../shared/gameCategories.mjs";

export default function GameCategorySelect({ value, onChange, disabled, includeAll = false }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-700">Category</label>
      <select
        id={id}
        className="h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required={!includeAll}
      >
        {includeAll && <option value="">All categories</option>}
        {GAME_CATEGORIES.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>
    </div>
  );
}
