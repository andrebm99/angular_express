import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Cliente, ClientesService } from './../../../services/clientes.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms'; // NECESARIO para el input de búsqueda
import { Subject, debounceTime, distinctUntilChanged, Subscription } from 'rxjs'; // NECESARIO para la búsqueda reactiva

@Component({ 
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule], // Importar FormsModule
  selector: 'app-clientes-lista',
  templateUrl: './clientes-lista.component.html'
})
export class ClientesListaComponent implements OnInit, OnDestroy {
  // --- VARIABLES DE ESTADO Y DATOS ---
  clientes: Cliente[] = [];
  cargando = false;
  error = '';
  
  // --- PAGINACIÓN ---
  paginaActual = 1;
  limite = 10;
  totalClientes = 0; // Total de resultados sin paginar

  // --- BÚSQUEDA REACTIVA ---
  terminoBusqueda = '';
  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription = new Subscription();

  constructor(
    private clientesSrv: ClientesService,
    private router: Router) {}

  ngOnInit(): void { 
    this.cargar();
    this.setupSearch(); 
  }

  ngOnDestroy(): void {
    // Crucial para evitar fugas de memoria al usar rxjs Subject
    this.searchSubscription.unsubscribe();
  }
  
  // ----------------------------------------------------
  // LÓGICA DE BÚSQUEDA (Latencia y 3 Caracteres Mínimos)
  // ----------------------------------------------------
  private setupSearch(): void {
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300), // Latencia de 300ms
      distinctUntilChanged() // Evita llamadas redundantes
    ).subscribe(term => {
      // Cargar solo si el término tiene 3+ caracteres o si se vacía (longitud 0)
      if (term.length >= 3 || term.length === 0) {
        this.paginaActual = 1; // Reiniciar a la primera página al buscar
        this.cargar();
      }
    });
  }

  // <--- ESTA FUNCIÓN FALTABA Y ES REQUERIDA POR EL HTML --->
  onSearchChange(term: string): void {
    this.terminoBusqueda = term;
    this.searchSubject.next(term); // Envía el término al pipeline reactivo
  }

  // ----------------------------------------------------
  // LÓGICA DE CARGA Y PAGINACIÓN
  // ----------------------------------------------------
  cargar() {
    this.cargando = true; this.error = '';
    
    // Llamada al servicio con parámetros
    this.clientesSrv.getAll(this.paginaActual, this.limite, this.terminoBusqueda).subscribe({
      next: (response) => { 
        // Asumimos respuesta del backend: { total: number, data: Cliente[] }
        this.clientes = response.data || []; 
        this.totalClientes = response.total || 0;
        this.cargando = false; 
      },
      error: () => { 
        this.error = 'No se pudo cargar clientes';
        this.cargando = false; 
      },
    });
  }
  
  // Cálculo de páginas
  get totalPaginas(): number {
    return Math.ceil(this.totalClientes / this.limite);
  }

  cambiarPagina(nuevaPagina: number): void {
    if (nuevaPagina > 0 && nuevaPagina <= this.totalPaginas) {
      this.paginaActual = nuevaPagina;
      this.cargar(); // Recargar los datos con la nueva página
    }
  }

  // ----------------------------------------------------
  // LÓGICA CRUD (Mantenida)
  // ----------------------------------------------------
  nuevo() { this.router.navigate(['/clientes/nuevo']); }
  
  editar(id?: number) { 
    if (id) this.router.navigate(['/clientes/editar', id]); 
  }
  
  eliminar(id?: number) { 
    if (!id || !confirm('¿Eliminar cliente?')) return;
    this.clientesSrv.delete(id).subscribe({ next: () => this.cargar() });
  }
}