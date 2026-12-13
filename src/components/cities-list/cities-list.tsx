import { type MouseEvent } from 'react';

type CitiesListProps = {
  cities: string[];
  currentCity: string;
  onCityClick: (city: string) => void;
};

function CitiesList({ cities, currentCity, onCityClick }: CitiesListProps) {
  const handleCityTabClick = (event: MouseEvent<HTMLAnchorElement>, city: string) => {
    event.preventDefault();
    onCityClick(city);
  };

  return (
    <ul className="locations__list tabs__list">
      {cities.map((city) => (
        <li className="locations__item" key={city}>
          <a
            className={`locations__item-link tabs__item${city === currentCity ? ' tabs__item--active' : ''}`}
            href="#"
            onClick={(event) => handleCityTabClick(event, city)}
          >
            <span>{city}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default CitiesList;
