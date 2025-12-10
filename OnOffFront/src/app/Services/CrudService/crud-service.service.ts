import { inject, Injectable } from '@angular/core';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { ResponseGenericApi } from '../../Models/ResponseGenericApi';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import Swal from 'sweetalert2';
import { Store } from '@ngrx/store';
import { selectToken } from '../auth/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class CrudServiceService {
  private apiUrl: string = 'https://localhost:44302/api';
  public token: string | null = "";

  constructor(private http: HttpClient) {
    const store = inject(Store);
    store.select(selectToken).subscribe(t => {
      this.token = t;
    });
  }

  Login<T>(endpoint: string, data: any): Observable<ResponseGenericApi<T>> {
    return this.http.post<ResponseGenericApi<T>>(`${this.apiUrl}/${endpoint}`, data)
      .pipe(
        catchError(this.handleError<ResponseGenericApi<T>>('create'))
      );
  }

  post<T>(endpoint: string, data: T, manualToken?: string): Observable<ResponseGenericApi<T>> {
    let headers = new HttpHeaders();
    const token = localStorage.getItem('auth_token');
    if (this.token) {
      headers = headers.set('Authorization', `Bearer ${this.token}`);
    } else {
      if (manualToken) {
        headers = headers.set('Authorization', `Bearer ${manualToken}`);
      }
    }
    return this.http.post<ResponseGenericApi<T>>(`${this.apiUrl}/${endpoint}`, data, { headers })
      .pipe(
        tap(response => {
          if (response.success) {
            Swal.fire({
              icon: 'success',
              title: 'Success!',
              text: response.message || 'Operation completed successfully.',
              confirmButtonText: 'Ok'
            });
          }
        }),
        catchError(this.handleError<ResponseGenericApi<T>>('create'))
      );
  }

  getById<T>(endpoint: string, paramsDict?: { [key: string]: any }): Observable<ResponseGenericApi<T>> {
    let headers = new HttpHeaders();

    if (this.token) {
      headers = headers.set('Authorization', `Bearer ${this.token}`);
    }
    let params = new HttpParams;
    if (paramsDict) {
      Object.keys(paramsDict).forEach(key => {
        const value = paramsDict[key];
        if (value !== null && value !== undefined) {
          params = params.set(key, value);
        }
      });
    }
    return this.http.get<ResponseGenericApi<T>>(`${this.apiUrl}/${endpoint}`, { headers, params })
      .pipe(
        catchError(this.handleError<ResponseGenericApi<T>>('getById'))
      );
  }

  update<T>(endpoint: string, data: T, paramsDict?: { [key: string]: any }): Observable<ResponseGenericApi<T>> {
    let headers = new HttpHeaders();
    if (this.token) {
      headers = headers.set('Authorization', `Bearer ${this.token}`);
    }

    let params = new HttpParams;
    if (paramsDict) {
      Object.keys(paramsDict).forEach(key => {
        const value = paramsDict[key];
        if (value !== null && value !== undefined) {
          params = params.set(key, value);
        }
      });
    }

    return this.http.put<ResponseGenericApi<T>>(`${this.apiUrl}/${endpoint}`, data, { headers, params })
      .pipe(
        tap(response => {
          if (response.success) {
            Swal.fire({
              icon: 'success',
              title: 'Success!',
              text: response.message || 'Operation completed successfully.',
              confirmButtonText: 'Ok'
            });
          }
        }),
        catchError(this.handleError<ResponseGenericApi<T>>('update'))
      );
  }

  delete<T>(endpoint: string, data: number, name: string): Observable<ResponseGenericApi<T>> {
    let headers = new HttpHeaders();
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return this.http.delete<ResponseGenericApi<T>>(`${this.apiUrl}/${endpoint}?${name}=${data}`, {
      headers
    }).pipe(
      tap(response => {
        if (response.success) {
          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: response.message || 'Operation completed successfully.',
            confirmButtonText: 'Ok'
          });
        }
      }),
      catchError(this.handleError<ResponseGenericApi<T>>('delete'))
    );
  }

  private handleError<T>(operation = 'operation', result?: ResponseGenericApi<T>) {
    return (error: any): Observable<T> => {
      console.error(error); // Log the full error for debugging

      let errorMessage = 'An unknown error occurred!';
      let errorDetails = '';

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Error: ${error.error.message}`;
      } else if (error.error && typeof error.error === 'object') {
        // Server-side error, likely a ResponseGenericApi
        if (error.error.error) {
          errorMessage = error.error.error;
        } else if (error.error.validationResult && error.error.validationResult.errors && error.error.validationResult.errors.length > 0) {
          errorMessage = 'Validation Errors:';
          errorDetails = error.error.validationResult.errors.map((err: any) => `- ${err.errorMessage}`).join('<br>');
        } else {
          errorMessage = `Server returned code ${error.status}: ${error.message}`;
        }
      } else {
        // Other types of errors
        errorMessage = `Error: ${error.message || error.statusText || 'Unknown error'}`;
      }

      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        html: `${errorMessage}<br>${errorDetails}`,
        confirmButtonText: 'Ok'
      });

      return throwError(() => error);
    };
  }
}
