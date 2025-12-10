import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { clearToken, setToken } from '../../state/auth/auth.actions';
import { selectIdUser, selectToken } from './auth.selectors';

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  constructor(private store: Store) { }

  saveToken(token: string, idUser: string) {
    this.store.dispatch(setToken({ token, idUser }));
  }

  removeToken() {
    this.store.dispatch(clearToken());
  }

  getToken() {
    return this.store.select(selectToken);
  }

  getIdUser() {
    return this.store.select(selectIdUser);
  }
}
