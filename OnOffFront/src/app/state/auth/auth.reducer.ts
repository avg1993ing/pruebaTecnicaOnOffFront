import { createReducer, on } from '@ngrx/store';
import { setToken, clearToken } from './auth.actions';

export interface AuthState {
  token: string | null;
  idUser: string | null;
}

export const initialState: AuthState = {
  token: localStorage.getItem('token'),
  idUser: localStorage.getItem('idUser'),
};


export const authReducer = createReducer(
  initialState,

  on(setToken, (state, { token, idUser }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('idUser', idUser);

    return { ...state, token, idUser };
  }),

  on(clearToken, state => {
    localStorage.removeItem('token');
    localStorage.removeItem('idUser');

    return { ...state, token: null, idUser: null };
  })
);