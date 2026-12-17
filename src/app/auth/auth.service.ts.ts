import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthServiceTs {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/auth`;

  signup(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/signup`, payload);
  }

  login(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/login`, payload);
  }

  me(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/me`);
  }

  logout(): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/logout`, {});
  }
}
