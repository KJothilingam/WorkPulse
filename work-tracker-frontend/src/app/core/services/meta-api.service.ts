import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LeaveCategoryOption } from '../models/leave-meta.model';

@Injectable({ providedIn: 'root' })
export class MetaApiService {
  private readonly http = inject(HttpClient);

  leaveCategories(): Observable<LeaveCategoryOption[]> {
    return this.http.get<LeaveCategoryOption[]>('/api/meta/leave-categories');
  }
}
