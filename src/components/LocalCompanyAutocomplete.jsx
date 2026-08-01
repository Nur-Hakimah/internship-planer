import { useMemo } from 'react';

const LocalCompanyAutocomplete = ({
  value,
  onChange,
  onSelect,
  onAddCustom,
  suggestions,
  language,
  t
}) => {
  const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
  const isCustomOptionVisible = value.trim() && safeSuggestions.length === 0;

  return (
    <div className="relative">
      <label className="mb-2 block text-sm font-medium text-slate-700">{t.companyName}</label>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        placeholder={language === 'en' ? 'Shopee / Maybank / PwC' : 'Shopee / Maybank / PwC'}
      />
      {(safeSuggestions.length > 0 || isCustomOptionVisible) && (
        <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm dark:border-slate-700 dark:bg-slate-950">
          {safeSuggestions.map((company) => (
            <button
              key={company.name}
              type="button"
              onClick={() => onSelect(company)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-white dark:hover:bg-slate-800"
            >
              <span>{company.name}</span>
              <span className="text-slate-500 dark:text-slate-400">{company.location}</span>
            </button>
          ))}
          {isCustomOptionVisible && (
            <button
              type="button"
              onClick={onAddCustom}
              className="mt-1 flex w-full items-center rounded-xl px-3 py-2 text-left text-sm font-medium text-violet-700 hover:bg-white dark:hover:bg-slate-800"
            >
              {t.addCustomCompany.replace('{value}', value.trim())}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default LocalCompanyAutocomplete;
