import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { Cliente } from './modelos/cliente';
import { ClienteService } from './servicios/cliente.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];

  constructor(private objClientes: ClienteService) {}

  ngOnInit(): void {
    this.objClientes.getClientes().subscribe(async (clientes) => {
      this.clientes = clientes;
      // Publicar cantidad en el Event Bus (Guía 3)
      try {
        const m = await loadRemoteModule({
          remoteEntry: 'http://localhost:4200/remoteEntry.json',
          exposedModule: './EventBusService'
        });
        m.eventBusService.publicar(this.clientes.length);
      } catch (e) {
        console.warn('No se pudo conectar al EventBus del shell', e);
      }
    });
  }
}
