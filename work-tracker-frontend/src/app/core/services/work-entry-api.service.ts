import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WorkEntry, WorkEntryPayload } from '../models/work-entry.model';

@Injectable({ providedIn: 'root' })
export class WorkEntryApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/entries';

  list(): Observable<WorkEntry[]> {
    const params = new HttpParams().set('_', String(Date.now()));
    return this.http.get<WorkEntry[]>(this.base, { params });
  }

  create(body: WorkEntryPayload): Observable<WorkEntry> {
    return this.http.post<WorkEntry>(this.base, body);
  }

  update(id: number, body: WorkEntryPayload): Observable<WorkEntry> {
    return this.http.put<WorkEntry>(`${this.base}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
