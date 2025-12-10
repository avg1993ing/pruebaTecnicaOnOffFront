import { createSelector, createFeatureSelector } from '@ngrx/store';
import { AuthState } from '../../state/auth/auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectToken = createSelector(
  selectAuthState,
  (state) => state.token
);

export const selectIdUser = createSelector(
  selectAuthState,
  (state) => state.idUser
);

export const isAuthenticated = createSelector(
  selectAuthState,
  (state) => !!state.token
);
