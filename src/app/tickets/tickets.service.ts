import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TicketsService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getAssignees(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/assignees`);
  }

  getTasks(filters: any = {}): Observable<any> {
    let params = new HttpParams();
    if (filters.search?.trim()) {
      params = params.set('search', filters.search.trim());
    }
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.priority) {
      params = params.set('priority', filters.priority);
    }
    if (filters.assignee_id) {
      params = params.set('assignee_id', filters.assignee_id);
    }

    return this.http.get<any>(`${this.baseUrl}/tasks`, { params });
  }

  createTask(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/tasks`, payload);
  }

  updateTask(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/tasks/${id}`, payload);
  }

  deleteTask(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/tasks/${id}`);
  }
}
