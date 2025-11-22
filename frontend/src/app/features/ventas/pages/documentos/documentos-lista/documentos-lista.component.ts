import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { DocumentosService, Documento } from './../../../services/documentos.service';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, Subscription } from 'rxjs';

interface DocumentoLista extends Documento {
  cliente_nombre: string;
  total_documento: number;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, DecimalPipe, FormsModule],
  selector: 'app-documentos-lista',
  templateUrl: './documentos-lista.component.html'
})
export class DocumentosListaComponent implements OnInit, OnDestroy {
  documentos: DocumentoLista[] = [];
  cargando = false;
  error = '';

  paginaActual = 1;
  limite = 10;
  totalDocumentos = 0;

  terminoBusqueda = '';
  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription = new Subscription();

  constructor(
    private documentosSrv: DocumentosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  private setupSearch(): void {
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      if (term.length >= 3 || term.length === 0) {
        this.paginaActual = 1;
        this.cargar();
      }
    });
  }

  onSearchChange(term: string): void {
    this.terminoBusqueda = term;
    this.searchSubject.next(term);
  }

  cargar() {
    this.cargando = true; this.error = '';

    this.documentosSrv.getAll(this.paginaActual, this.limite, this.terminoBusqueda).subscribe({
      next: (response) => {
        this.documentos = response.data || [];
        this.totalDocumentos = response.total || 0;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudo cargar documentos';
        this.cargando = false;
      },
    });
  }

  get totalPaginas(): number {
    return Math.ceil(this.totalDocumentos / this.limite);
  }

  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina > 0 && nuevaPagina <= this.totalPaginas) {
      this.paginaActual = nuevaPagina;
      this.cargar();
    }
  }
}