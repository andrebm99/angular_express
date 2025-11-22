// frontend/src/app/features/ventas/pages/documentos/documentos-form/documentos-form.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ClientesService, Cliente } from './../../../services/clientes.service';
import { ProductosService, Producto } from './../../../services/productos.service';
import { DocumentosService, Documento, DetalleDocumento } from './../../../services/documentos.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms'; // <<-- NECESARIO
import { Subject, debounceTime, distinctUntilChanged, Subscription } from 'rxjs'; // <<-- NECESARIO

@Component({ 
  standalone: true, 
  imports: [CommonModule, FormsModule, ReactiveFormsModule], // Asegura ReactiveFormsModule
  selector: 'app-documentos-form', 
  templateUrl: './documentos-form.component.html' 
})
export class DocumentosFormComponent implements OnInit, OnDestroy {
  clientes: Cliente[] =[]; 
  productos: Producto [] =[]; 

  modelo: Documento = {
    tipo: 'B',
    fecha: new Date().toISOString().slice(0, 10),
    cliente_id: 0,
    detalles: [],
  };
  error = "";
  guardando = false;

  clientesFiltrados: Cliente[] = [];
  clienteTerm = new FormControl(''); // Campo de búsqueda del cliente
  private clienteSearchSubscription: Subscription = new Subscription();
  
  productoTerm = new FormControl(''); // Campo de búsqueda de producto por Código/ID

  constructor(
    private clientesSrv: ClientesService,
    private productosSrv: ProductosService,
    private documentosSrv: DocumentosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.clientesSrv.getAll(1, 999, '').subscribe({ next: (response) => {
      this.clientes = response.data;
    }});
    
    this.productosSrv.getAll(1, 999, '').subscribe({ next: (response) => {
      this.productos = response.data;
    }});

    this.agregarDetalle();
    this.setupClienteSearch(); 
  }

  ngOnDestroy(): void {
    this.clienteSearchSubscription.unsubscribe();
  }

  private setupClienteSearch(): void {
    this.clienteSearchSubscription = this.clienteTerm.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      const t = term ? term.toLowerCase() : '';
      if (t.length >= 3 || t.length === 0) {
        this.clientesFiltrados = this.clientes.filter(c => 
          c.nombre.toLowerCase().includes(t) || 
          (c.documento && c.documento.includes(t))
        ).slice(0, 10);
      } else {
        this.clientesFiltrados = [];
      }
    });
  }

  seleccionarCliente(clienteId: number): void {
    this.modelo.cliente_id = clienteId;
    const cliente = this.clientes.find(c => c.id === clienteId);
    if (cliente) {
      this.clienteTerm.setValue(`${cliente.nombre} (${cliente.documento || 'N/A'})`);
      this.clientesFiltrados = []; // Ocultar el recuadro
    }
  }

  agregarProductoPorCodigo(productoIdStr: string): void {
    if (!productoIdStr) return;
    const productoId = +productoIdStr;
    const prod = this.productos.find(p => p.id === productoId);
    
    if (prod) {
        this.modelo.detalles.push({
            producto_id: prod.id as number,
            cantidad: 1,
            precio_unitario: Number(prod.precio),
        });
        this.productoTerm.setValue(''); // Limpiar campo
    } else {
        alert('Producto no encontrado por código/ID.');
    }
  }
  
  agregarDetalle() {
    this.modelo.detalles.push({
      producto_id: 0,
      cantidad: 1,
      precio_unitario: 0,
    });
  }

  quitarDetalle(idx: number) {
    this.modelo.detalles.splice(idx, 1);
  }

  onProductoChange(idx: number, productoIdStr: string) {
    const productoId = +productoIdStr;
    const prod = this.productos.find((p) => p.id === productoId);
    if (!prod) return;

    const det = this.modelo.detalles[idx];
    det.producto_id = productoId;
    det.precio_unitario = Number(prod.precio);
  }

  subtotal(det: DetalleDocumento): number {
    return Number(det.cantidad) * Number (det.precio_unitario);
  }

  total(): number {
    return this.modelo.detalles.reduce((acc, d) => acc + this.subtotal(d), 0);
  }

  guardar (formValido: boolean | null) {
    this.error = '';

    if (!formValido) { this.error = 'Complete los campos obligatorios';
    return; }

    if (this.modelo.cliente_id === 0) { this.error = 'Seleccione un cliente'; return; }
    
    if (!this.modelo.detalles.length) { this.error = 'Agregue al menos un detalle'; return; }

    if (this.modelo.detalles.some( d=> !d.producto_id)) {
      this.error = 'Seleccione un producto válido en cada línea';
      return;
    }

    this.guardando = true;

    const payload: Documento =
    {...this.modelo };

    this.documentosSrv.create(payload).subscribe({
      next:
      () => this.router.navigate(['/documentos']),
      error: () => { this.error = 'No se pudo guardar'; this.guardando =
      false; },
    });
  }
  
  cancelar() {
    this.router.navigate(['/documentos']);
  }
}