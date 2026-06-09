import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { Cliente } from './modelos/cliente';
import { ClienteService } from './servicios/cliente.service';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './form.component.html',
  styleUrl: './form.component.css'
})
export class FormComponent {
  cliente: Cliente = new Cliente();
  titulo: string = 'Crear Cliente';

  constructor(private clienteService: ClienteService, private router: Router) {}

  crearCliente(): void {
    this.clienteService.create(this.cliente).subscribe(cliente => {
      Swal.fire('Nuevo cliente', 'Cliente creado con éxito', 'success');
      this.router.navigate(['/listarClientes']);
    });
  }

  getCliente(): Cliente {
    return this.cliente;
  }
}
