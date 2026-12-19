import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { cx } from '@/components/ui/cx'
import { Icon } from '@/components/ui/Icon'
import { IconButton } from '@/components/ui/IconButton'
import { useHeightVariable } from '@/hooks/useHeightVariable'
import {
  categories,
  priceBands,
  SEARCH_MAX_LENGTH,
  sortOptions,
  type CategoryCounts,
  type ListingQuery,
  type PriceBandId,
  type SortKey,
} from './listingQuery'
import type { HistoryMode, QueryPatch } from './useListingQuery'

type ToolbarProps = {
  query: ListingQuery
  counts: CategoryCounts | null
  onChange: (patch: QueryPatch, mode?: HistoryMode) => void
  searchFor: (patch: QueryPatch) => string
}

export function Toolbar({ query, counts, onChange, searchFor }: ToolbarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtersId = useId()
  const toolbar = useHeightVariable<HTMLDivElement>('--toolbar-h')
  const tabStrip = useRef<HTMLElement>(null)
  const countsShown = counts !== null
  const activeFilters =
    Number(query.price !== 'any') + Number(query.inStockOnly) + Number(query.savedOnly)

  useEffect(() => {
    const strip = tabStrip.current
    const tab = strip?.querySelector('[aria-current]')
    if (!strip || !tab) return
    const stripBox = strip.getBoundingClientRect()
    const tabBox = tab.getBoundingClientRect()
    if (tabBox.left < stripBox.left) {
      strip.scrollLeft += tabBox.left - stripBox.left
    } else if (tabBox.right > stripBox.right) {
      strip.scrollLeft += tabBox.right - stripBox.right
    }
  }, [query.category, countsShown])

  return (
    <div ref={toolbar} className="sticky top-(--header-h) z-20 border-b border-line bg-ground">
      <div className="flex border-b border-line">
        <SearchBox value={query.search} onChange={(search) => onChange({ search }, 'replace')} />
        <ToolbarSelect
          label="Sort"
          value={query.sort}
          options={sortOptions}
          onChange={(sort: SortKey) => onChange({ sort })}
          className="border-l border-line"
        />
      </div>

      <div className="flex flex-wrap">
        <nav
          ref={tabStrip}
          aria-label="Category"
          className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]"
        >
          <ul className="flex">
            {categories.map((category) => (
              <li key={category.id} className="shrink-0">
                <CategoryTab
                  label={category.label}
                  count={counts ? counts[category.id] : null}
                  active={query.category === category.id}
                  search={searchFor({ category: category.id })}
                />
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          aria-expanded={filtersOpen}
          aria-controls={filtersId}
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="label-mono flex h-12 shrink-0 items-center gap-2 border-l border-line pl-3 font-medium lg:hidden"
        >
          Filters
          {activeFilters > 0 && (
            <span className="bg-kapton px-1.5 py-0.5">
              {activeFilters}
              <span className="sr-only"> active</span>
            </span>
          )}
          <Icon name={filtersOpen ? 'minus' : 'plus'} size={14} />
        </button>

        <div
          id={filtersId}
          role="group"
          aria-label="Filters"
          className={cx(
            'w-full flex-wrap items-center gap-x-6 border-t border-line lg:flex lg:w-auto lg:flex-nowrap lg:gap-x-5 lg:border-t-0',
            filtersOpen ? 'flex' : 'hidden',
          )}
        >
          <ToolbarSelect
            label="Price"
            value={query.price}
            options={priceBands}
            onChange={(price: PriceBandId) => onChange({ price })}
            className="w-full border-b border-line-soft max-lg:[&>label]:left-0 max-sm:[&>select]:pl-0 sm:max-lg:[&>select]:pl-14 lg:w-auto lg:border-b-0 lg:border-l lg:border-line"
          />
          <Toggle
            label="In stock only"
            checked={query.inStockOnly}
            onChange={(inStockOnly) => onChange({ inStockOnly })}
          />
          <Toggle
            label="Saved"
            checked={query.savedOnly}
            onChange={(savedOnly) => onChange({ savedOnly })}
          />
        </div>
      </div>
    </div>
  )
}

type SearchBoxProps = {
  value: string
  onChange: (value: string) => void
}

function SearchBox({ value, onChange }: SearchBoxProps) {
  const [text, setText] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  const inputId = useId()

  if (value !== syncedValue) {
    setSyncedValue(value)
    setText(value)
  }

  function handleChange(next: string) {
    setText(next)
    onChange(next)
  }

  return (
    <div className="relative flex h-12 min-w-0 flex-1 items-center">
      <label htmlFor={inputId} className="sr-only">
        Search lots by name or brand
      </label>
      <Icon name="search" size={18} className="pointer-events-none absolute left-0" />
      <input
        id={inputId}
        type="search"
        value={text}
        maxLength={SEARCH_MAX_LENGTH}
        onChange={(event) => handleChange(event.target.value)}
        placeholder="Search lots"
        autoComplete="off"
        enterKeyHint="search"
        className="h-full w-full min-w-0 bg-transparent pl-7 pr-11 text-[16px] text-ink placeholder:text-ink-3 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {text !== '' && (
        <span className="absolute right-0">
          <IconButton icon="close" aria-label="Clear search" onClick={() => handleChange('')} />
        </span>
      )}
    </div>
  )
}

type ToolbarSelectProps<Id extends string> = {
  label: string
  value: Id
  options: { id: Id; label: string }[]
  onChange: (value: Id) => void
  className?: string
}

function ToolbarSelect<Id extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: ToolbarSelectProps<Id>) {
  const selectId = useId()

  function handleChange(raw: string) {
    const option = options.find((candidate) => candidate.id === raw)
    if (option) onChange(option.id)
  }

  return (
    <div className={cx('relative flex h-12 shrink-0 items-center', className)}>
      <label
        htmlFor={selectId}
        className="label-mono pointer-events-none absolute left-3 text-ink-2 max-sm:sr-only md:left-4"
      >
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        className="h-full w-full cursor-pointer appearance-none bg-transparent pl-3 pr-8 text-[16px] font-medium text-ink sm:pl-[4.25rem] md:pl-[4.5rem] md:text-[14px]"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={14} className="pointer-events-none absolute right-2" />
    </div>
  )
}

type CategoryTabProps = {
  label: string
  count: number | null
  active: boolean
  search: string
}

function CategoryTab({ label, count, active, search }: CategoryTabProps) {
  return (
    <Link
      to={{ pathname: '/', search }}
      aria-current={active ? 'true' : undefined}
      className={cx(
        'label-mono relative flex h-12 items-center gap-1.5 pr-5 font-medium transition-colors duration-120 focus-visible:-outline-offset-2 focus-visible:shadow-[inset_0_0_0_4px_var(--color-kapton)]',
        active ? 'text-ink' : 'text-ink-2 hover:text-ink',
      )}
    >
      {label}
      <span
        className={cx(
          'min-w-[2ch] px-1 py-0.5 text-center',
          active && count !== null && 'bg-kapton text-ink',
        )}
        aria-hidden={count === null}
      >
        {count ?? ''}
        {count !== null && <span className="sr-only"> lots</span>}
      </span>
      {active && (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 mr-5 h-[3px] bg-ink" />
      )}
    </Link>
  )
}

type ToggleProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="label-mono flex h-12 cursor-pointer items-center gap-2 font-medium has-focus-visible:focus-ring">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cx(
          'grid size-[18px] place-items-center border border-line transition-colors duration-120',
          checked ? 'bg-kapton' : 'bg-panel',
        )}
      >
        {checked && <Icon name="check" size={12} />}
      </span>
      {label}
    </label>
  )
}
