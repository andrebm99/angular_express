import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Producto, ProductosService } from './../../../services/productos.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  selector: 'app-productos-form',
  templateUrl: './productos-form.component.html'
})
export class ProductosFormComponent implements OnInit {
  id?: number;
  modelo: Producto = { nombre: '', precio: 0 };
  titulo = 'Nuevo Producto';
  guardando = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productosSrv: ProductosService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = +idParam;
      this.titulo = 'Editar Producto';
      this.productosSrv.getById(this.id).subscribe({ next: (p) => (this.modelo = p) });
    }
  }

  guardar(formValido: boolean | null) {
    if (!formValido) {
      this.error = 'Complete los campos obligatorios';
      return;
    }

    this.guardando = true;
    this.error = '';

    const obs = this.id
      ? this.productosSrv.update(this.id, this.modelo)
      : this.productosSrv.create(this.modelo);

    obs.subscribe({
      next: () => this.router.navigate(['/productos']),
      error: () => {
        this.error = 'No se pudo guardar';
        this.guardando = false;
      },
    });
  }
}
