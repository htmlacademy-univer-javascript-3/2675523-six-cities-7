import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { useState, type FormEvent } from 'react';
import { type AppDispatch, type RootState } from '../../store';
import { login } from '../../store/authorization-actions';
import { changeCity } from '../../store/action';
import { CITIES } from '../../constants';
import { AuthorizationStatus } from '../../types/authorization-status';
import Spinner from '../spinner/spinner';
import PageHeader from '../page-header/page-header';

function LoginPage() {
  const dispatch = useDispatch<AppDispatch>();
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);
  const loginError = useSelector((state: RootState) => state.user.loginError);
  const [quickCity] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);
  const handleQuickCityLinkClick = () => dispatch(changeCity(quickCity));

  const handleLoginFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email'));
    const password = String(formData.get('password'));

    dispatch(login({ email, password }));
  };

  if (authorizationStatus === AuthorizationStatus.Authenticated) {
    return <Navigate to="/" replace />;
  }

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  return (
    <div className="page page--gray page--login">
      <PageHeader />

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={handleLoginFormSubmit}>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="email">E-mail</label>
                <input className="login__input form__input" id="email" type="email" name="email" placeholder="Email" required />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="password">Password</label>
                <input className="login__input form__input" id="password" type="password" name="password" placeholder="Password" pattern="(?=.*[A-Za-z])(?=.*[0-9]).+" required />
              </div>
              <button className="login__submit form__submit button" type="submit">Sign in</button>
              {loginError && <p role="alert">{loginError}</p>}
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link
                className="locations__item-link"
                to="/"
                onClick={handleQuickCityLinkClick}
              >
                <span>{quickCity}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
