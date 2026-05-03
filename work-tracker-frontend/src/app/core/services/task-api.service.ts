import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task, TaskPayload } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/tasks';

  list(): Observable<Task[]> {
    return this.http.get<Task[]>(this.base);
  }

  create(body: TaskPayload): Observable<Task> {
    return this.http.post<Task>(this.base, body);
  }

  update(id: number, body: TaskPayload): Observable<Task> {
    return this.http.put<Task>(`${this.base}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
