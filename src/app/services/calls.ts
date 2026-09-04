import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Call {
  id: number;
  batchId: number;
  phoneNumber: string;
  status: string;
  startedAt: string | null;
  endedAt: string | null;
  attempt: number;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class CallsService {
    private baseUrl = 'https://phonex-backend-production.up.railway.app';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Call[]> {
    return this.http.get<Call[]>(`${this.baseUrl}/calls`);
  }

  deleteAll(): Observable<any> {
    return this.http.delete(`${this.baseUrl}/calls`);
  }

  importExcel(file: File, batchId: number): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('batchId', batchId.toString());
    return this.http.post(`${this.baseUrl}/excel/import`, formData);
  }

  startCampaign(): Observable<any> {
    return this.http.post(`${this.baseUrl}/campaign/start`, {});
  }

  stopCampaign(): Observable<any> {
    return this.http.post(`${this.baseUrl}/campaign/stop`, {});
  }

  getCampaignStatus(): Observable<any> {
    return this.http.get(`${this.baseUrl}/campaign/status`);
  }

  setDelay(seconds: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/campaign/delay`, { seconds });
  }

  downloadExcel(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/excel/export`, { responseType: 'blob' });
  }
}