import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DashboardSummary } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly http = inject(HttpClient);

  summary(): Observable<DashboardSummary> {
    // Avoid stale responses when using HttpClient withFetch() (browser HTTP cache).
    const params = new HttpParams().set('_', String(Date.now()));
    return this.http.get<DashboardSummary>('/api/dashboard/summary', { params });
  }
}
