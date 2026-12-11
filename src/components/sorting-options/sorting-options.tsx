import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { SORT_TYPES, type SortType } from '../../types/sort-type';
import { SORTING_ARROW_HEIGHT, SORTING_ARROW_WIDTH } from '../../constants';

type SortingOptionsProps = {
  sortType: SortType;
  onSortTypeChange: (sortType: SortType) => void;
};

function SortingOptions({ sortType, onSortTypeChange }: SortingOptionsProps) {
  const [isOpened, setIsOpened] = useState(false);
  const handleSortingFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };
  const handleSortMenuButtonClick = () => {
    setIsOpened((opened) => !opened);
  };
  const handleSortOptionClick = (nextSortType: SortType) => {
    onSortTypeChange(nextSortType);
    setIsOpened(false);
  };
  const handleSortOptionKeyDown = (event: KeyboardEvent<HTMLLIElement>, nextSortType: SortType) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSortOptionClick(nextSortType);
    }
  };

  return (
    <form className="places__sorting" onSubmit={handleSortingFormSubmit}>
      <span className="places__sorting-caption">Sort by</span>
      <button
        className="places__sorting-type button"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpened}
        onClick={handleSortMenuButtonClick}
      >
        {sortType}
        <svg className="places__sorting-arrow" width={SORTING_ARROW_WIDTH} height={SORTING_ARROW_HEIGHT}>
          <use xlinkHref="#icon-arrow-select" />
        </svg>
      </button>
      <ul className={`places__options places__options--custom${isOpened ? ' places__options--opened' : ''}`} role="listbox">
        {SORT_TYPES.map((option) => (
          <li
            className={`places__option${option === sortType ? ' places__option--active' : ''}`}
            key={option}
            role="option"
            aria-selected={option === sortType}
            tabIndex={0}
            onClick={() => handleSortOptionClick(option)}
            onKeyDown={(event) => handleSortOptionKeyDown(event, option)}
          >
            {option}
          </li>
        ))}
      </ul>
    </form>
  );
}

export default SortingOptions;
