import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
}

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private baseUrl = 'http://localhost:3000/api/productos';
  constructor(private http: HttpClient) {}

  // MODIFICADA: Ahora acepta parámetros de paginación y búsqueda
  getAll(page: number = 1, limit: number = 10, term: string = ''): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('term', term);

    // Retorna un objeto { total: number, data: Producto[] }
    return this.http.get<any>(this.baseUrl, { params }); 
  }

  getById(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.baseUrl}/${id}` as any);
  }

  create(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.baseUrl, producto);
  }

  update(id: number, producto: Producto): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}` as any, producto);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}` as any);
  }
}