import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DetalleDocumento {
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
}

export interface Documento {
  id?: number;
  tipo: 'B' | 'F';
  fecha: string;
  cliente_id: number;
  cliente_nombre?: string;
  total_documento?: number; 
  detalles: DetalleDocumento[];
}

@Injectable({ providedIn: 'root' })
export class DocumentosService {
  private baseUrl = 'http://localhost:3000/api/documentos';
  constructor(private http: HttpClient) {}

  getAll(page: number = 1, limit: number = 10, term: string = ''): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('term', term);

    return this.http.get<any>(this.baseUrl, { params });
  }

  getDetalles(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}/detalles`);
  }

  create(documento: Documento): Observable<any> {
    const payload = { 
        tipo: documento.tipo,
        fecha: documento.fecha,
        cliente_id: documento.cliente_id,
        detalles: documento.detalles
    };
    return this.http.post(this.baseUrl, payload);
  }
}