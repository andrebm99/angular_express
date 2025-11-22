import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subscription } from 'rxjs';

export interface Cliente {
  id?: number;
  nombre: string;
  documento?: string;
  email?: string;
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private baseUrl = 'http://localhost:3000/api/clientes';
  constructor(private http: HttpClient) {}

  getAll(page: number = 1, limit: number = 10, term: string = ''): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('term', term);

    return this.http.get<any>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.baseUrl}/${id}` as any); 
  }

  create(cliente: Cliente): Observable<Cliente> {
    return this.http.post<Cliente>(this.baseUrl, cliente);
  }

  update(id: number, cliente: Cliente): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}` as any, cliente);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}` as any);
  }
}