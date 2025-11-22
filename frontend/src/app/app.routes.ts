import { Routes } from '@angular/router';
import { ClientesListaComponent } from './features/ventas/pages/clientes/clientes-lista/clientes-lista.component';
import { ClientesFormComponent } from './features/ventas/pages/clientes/clientes-form/clientes-form.component';
import { ProductosListaComponent } from './features/ventas/pages/productos/productos-lista/productos-lista.component';
import { ProductosFormComponent } from './features/ventas/pages/productos/productos-form/productos-form.component';
import { DocumentosListaComponent } from './features/ventas/pages/documentos/documentos-lista/documentos-lista.component';
import { DocumentosFormComponent } from './features/ventas/pages/documentos/documentos-form/documentos-form.component';

export const routes: Routes = [
  { path: 'clientes', component: ClientesListaComponent },
  { path: 'clientes/nuevo', component: ClientesFormComponent },
  { path: 'clientes/editar/:id', component: ClientesFormComponent },
  { path: 'productos', component: ProductosListaComponent },
  { path: 'productos/nuevo', component: ProductosFormComponent },
  { path: 'productos/editar/:id', component: ProductosFormComponent },
  { path: 'documentos', component: DocumentosListaComponent },
  { path: 'documentos/nuevo', component: DocumentosFormComponent },
  { path: '', redirectTo: 'clientes', pathMatch: 'full' },
  { path: '**', redirectTo: 'clientes' },
];