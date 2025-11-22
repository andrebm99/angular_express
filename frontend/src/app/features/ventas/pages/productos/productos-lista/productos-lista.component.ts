import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Producto, ProductosService } from './../../../services/productos.service';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms'; // Necesario para el input de búsqueda
import { Subject, debounceTime, distinctUntilChanged, Subscription } from 'rxjs'; // Necesario para la búsqueda reactiva

@Component({ 
  standalone: true, 
  imports: [CommonModule, RouterModule, DecimalPipe, FormsModule], // Incluir FormsModule
  selector: 'app-productos-lista', 
  templateUrl: './productos-lista.component.html' 
})
export class ProductosListaComponent implements OnInit, OnDestroy {
  // --- VARIABLES DE ESTADO Y DATOS ---
  productos: Producto[] = [];
  cargando = false;
  error = '';
  
  // --- PAGINACIÓN ---
  paginaActual = 1;
  limite = 10;
  totalProductos = 0; // Total de resultados sin paginar

  // --- BÚSQUEDA REACTIVA ---
  terminoBusqueda = '';
  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription = new Subscription();

  constructor(
    private productosSrv: ProductosService,
    private router: Router) {}

  ngOnInit(): void { 
    this.cargar();
    this.setupSearch(); 
  }

  ngOnDestroy(): void {
    // Crucial para evitar fugas de memoria
    this.searchSubscription.unsubscribe();
  }
  
  // ----------------------------------------------------
  // LÓGICA DE BÚSQUEDA (Latencia y 3 Caracteres Mínimos)
  // ----------------------------------------------------
  private setupSearch(): void {
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300), // Latencia de 300ms
      distinctUntilChanged()
    ).subscribe(term => {
      // Cargar solo si el término tiene 3+ caracteres o si se vacía
      if (term.length >= 3 || term.length === 0) {
        this.paginaActual = 1; // Reiniciar a la primera página al buscar
        this.cargar();
      }
    });
  }

  onSearchChange(term: string): void {
    this.terminoBusqueda = term;
    this.searchSubject.next(term);
  }

  // ----------------------------------------------------
  // LÓGICA DE CARGA Y PAGINACIÓN
  // ----------------------------------------------------
  cargar() {
    this.cargando = true; this.error = '';
    
    // Llamada al servicio con parámetros
    this.productosSrv.getAll(this.paginaActual, this.limite, this.terminoBusqueda).subscribe({
      next: (response) => { 
        // Asumimos respuesta del backend: { total: number, data: Producto[] }
        this.productos = response.data || []; 
        this.totalProductos = response.total || 0;
        this.cargando = false; 
      },
      error: () => { 
        this.error = 'No se pudo cargar productos';
        this.cargando = false; 
      },
    });
  }
  
  // Cálculo de páginas
  get totalPaginas(): number {
    return Math.ceil(this.totalProductos / this.limite);
  }

  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina > 0 && nuevaPagina <= this.totalPaginas) {
      this.paginaActual = nuevaPagina;
      this.cargar();
    }
  }

  // ----------------------------------------------------
  // LÓGICA CRUD (Mantenida)
  // ----------------------------------------------------
  nuevo() { this.router.navigate(['/productos/nuevo']); }
  
  editar(id?: number) { 
    if (id) this.router.navigate(['/productos/editar', id]); 
  }
  
  eliminar(id?: number) { 
    if (!id || !confirm('¿Eliminar producto?')) return;
    this.productosSrv.delete(id).subscribe({ next: () => this.cargar() });
  }
}