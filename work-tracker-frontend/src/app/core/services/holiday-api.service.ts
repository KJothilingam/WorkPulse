import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Holiday } from '../models/holiday.model';

@Injectable({ providedIn: 'root' })
export class HolidayApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/holidays';

  list(year: number): Observable<Holiday[]> {
    const params = new HttpParams().set('year', String(year));
    return this.http.get<Holiday[]>(this.base, { params });
  }
}
