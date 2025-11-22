import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Cliente, ClientesService } from './../../../services/clientes.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, CommonModule],
  selector: 'app-clientes-form',
  templateUrl: './clientes-form.component.html'
})
export class ClientesFormComponent implements OnInit {
  id?: number;
  modelo: Cliente = { nombre: '', documento: '', email: '' };
  titulo = 'Nuevo Cliente';
  guardando = false;
  error = '';

  constructor(private route: ActivatedRoute, private router: Router,
    private clientesSrv: ClientesService) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = +idParam;
      this.titulo = 'Editar Cliente';
      this.clientesSrv.getById(this.id).subscribe({ next: (c) =>
      (this.modelo = c) });
    }
  }

  guardar (formValido: boolean | null) {
    if (!formValido) { this.error = 'Complete los campos obligatorios';
    return; }

    this.guardando = true; this.error = '';

    const obs = this.id
      ? this.clientesSrv.update(this.id, this.modelo)
      : this.clientesSrv.create(this.modelo);

    obs.subscribe({
      next: () => this.router.navigate(['/clientes']),
      error: () => { this.error = 'No se pudo guardar'; this.guardando =
      false; },
    });
  }
}