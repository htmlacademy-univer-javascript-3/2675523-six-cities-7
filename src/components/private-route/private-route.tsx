import { type ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { type RootState } from '../../store';
import { AuthorizationStatus } from '../../types/authorization-status';
import Spinner from '../spinner/spinner';

type PrivateRouteProps = {
  children: ReactElement;
};

function PrivateRoute({ children }: PrivateRouteProps) {
  const authorizationStatus = useSelector((state: RootState) => state.user.authorizationStatus);

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  return authorizationStatus === AuthorizationStatus.Authenticated ? children : <Navigate to="/login" replace />;
}

export default PrivateRoute;
