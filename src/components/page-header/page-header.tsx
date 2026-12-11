import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { dropToken } from '../../services/token';
import { type AppDispatch, type RootState } from '../../store';
import { selectFavoriteCount } from '../../store/selectors';
import { setAuthorizationStatus, setUserProfile } from '../../store/action';
import { AuthorizationStatus } from '../../types/authorization-status';
import { HEADER_AVATAR_SIZE, HEADER_LOGO_HEIGHT, HEADER_LOGO_WIDTH } from '../../constants';

type PageHeaderProps = {
  isLogoActive?: boolean;
};

function PageHeader({ isLogoActive = false }: PageHeaderProps) {
  const dispatch = useDispatch<AppDispatch>();
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const user = useSelector((state: RootState) => state.user.profile);
  const favoriteCount = useSelector(selectFavoriteCount);
  const isAuthorized = authorizationStatus === AuthorizationStatus.Authenticated && Boolean(user?.email);

  const handleSignOutButtonClick = () => {
    dropToken();
    dispatch(setUserProfile(null));
    dispatch(setAuthorizationStatus(AuthorizationStatus.Unauthenticated));
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link
              className={`header__logo-link${isLogoActive ? ' header__logo-link--active' : ''}`}
              to="/"
            >
              <img className="header__logo" src="/markup/img/logo.svg" alt="6 cities logo" width={HEADER_LOGO_WIDTH} height={HEADER_LOGO_HEIGHT} />
            </Link>
          </div>
          <nav className="header__nav">
            <ul className="header__nav-list">
              {isAuthorized ? (
                <>
                  <li className="header__nav-item user">
                    <Link className="header__nav-link header__nav-link--profile" to="/favorites">
                      <div className="header__avatar-wrapper user__avatar-wrapper">
                        {user?.avatarUrl && <img className="header__avatar user__avatar" src={user.avatarUrl} width={HEADER_AVATAR_SIZE} height={HEADER_AVATAR_SIZE} alt="" />}
                      </div>
                      <span className="header__user-name user__name">{user?.email}</span>
                      <span className="header__favorite-count">{favoriteCount}</span>
                    </Link>
                  </li>
                  <li className="header__nav-item">
                    <button className="header__nav-link button" type="button" onClick={handleSignOutButtonClick}>
                      <span className="header__signout">Sign out</span>
                    </button>
                  </li>
                </>
              ) : (
                <li className="header__nav-item">
                  <Link className="header__nav-link" to="/login">
                    <span className="header__login">Sign in</span>
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default PageHeader;
