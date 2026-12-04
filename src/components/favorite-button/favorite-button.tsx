import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { type AppDispatch, type RootState } from '../../store';
import { changeFavoriteStatus } from '../../store/api-actions';
import { AuthorizationStatus } from '../../types/authorization-status';

type FavoriteButtonProps = {
  offerId: string;
  isFavorite: boolean;
  buttonClassName: string;
  activeClassName: string;
  iconClassName: string;
  iconWidth: number;
  iconHeight: number;
};

function FavoriteButton({
  offerId,
  isFavorite,
  buttonClassName,
  activeClassName,
  iconClassName,
  iconWidth,
  iconHeight,
}: FavoriteButtonProps) {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const isPending = useSelector((state: RootState) => state.catalog.pendingFavoriteOfferIds.includes(offerId));
  const isDisabled = isPending || authorizationStatus === AuthorizationStatus.Unknown;

  const handleClick = () => {
    if (authorizationStatus === AuthorizationStatus.NoAuth) {
      navigate('/login');
      return;
    }

    if (authorizationStatus === AuthorizationStatus.Auth) {
      dispatch(changeFavoriteStatus({ offerId, isFavorite: !isFavorite }));
    }
  };

  return (
    <button
      className={`${buttonClassName}${isFavorite ? ` ${activeClassName}` : ''} button`}
      type="button"
      aria-label={isFavorite ? 'Remove from bookmarks' : 'Add to bookmarks'}
      disabled={isDisabled}
      onClick={handleClick}
    >
      <svg className={iconClassName} width={iconWidth} height={iconHeight}>
        <use xlinkHref="#icon-bookmark" />
      </svg>
      <span className="visually-hidden">{isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
    </button>
  );
}

export default FavoriteButton;
