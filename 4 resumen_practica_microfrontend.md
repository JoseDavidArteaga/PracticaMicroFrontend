# Práctica: MicroFrontEnd para el Registro de Clientes

## Introducción

Esta práctica consiste en la creación de un sistema basado en **MicroFrontEnds** utilizando **Angular** y **Native Federation**.  
El objetivo principal es desarrollar un microfrontend encargado del registro de clientes y conectarlo con otros microfrontends dentro de un Shell principal.

---

# Objetivos de la práctica

- Crear un microfrontend para registrar clientes.
- Configurar Angular Native Federation.
- Implementar formularios con Angular.
- Consumir servicios HTTP.
- Utilizar programación reactiva con RxJS.
- Configurar comunicación entre microfrontends.
- Realizar carga dinámica de módulos desde un Shell.

---

# 1. Creación del proyecto Angular

Se crea una nueva aplicación Angular standalone:

```bash
ng generate application registrarCliente --standalone
```

Este comando genera la estructura base del microfrontend.

---

# 2. Configuración como Remote

El proyecto se configura como un microfrontend remoto usando Native Federation:

```bash
npx ng g @angular-architects/native-federation:init --project registrarCliente --type remote
```

Con esto Angular prepara la aplicación para ser cargada dinámicamente desde otro proyecto.

---

# 3. Organización de carpetas

Dentro de `src/app` se crea la siguiente estructura:

```text
clientes/
│
├── crearClientes/
├── modelos/
└── servicios/
```

## Descripción

| Carpeta | Función |
|---|---|
| crearClientes | Contendrá el formulario de registro |
| modelos | Clases del dominio |
| servicios | Comunicación con el backend |

---

# 4. Modelo Cliente

Dentro de `modelos` se crea la clase `Cliente`.

## Propósito

Representar la información de un cliente:

- Nombre
- Apellido
- Email

---

# 5. Creación del servicio

Se crea un servicio Angular:

```bash
ng g s cliente
```

## Función del servicio

- Conectarse con el backend
- Enviar peticiones HTTP
- Obtener clientes
- Registrar clientes

---

# 6. Configuración del servicio

El servicio se modifica agregando:

## Encabezados HTTP

```ts
httpHeaders = new HttpHeaders({'Content-Type': 'application/json'});
```

## URL del backend

```ts
private urlEndPoint:string='http://localhost:8005/api/clientes';
```

## Importaciones necesarias

```ts
import { HttpClient, HttpHeaders } from '@angular/common/http';
```

---

# 7. Uso de HttpClient

Se agrega `HttpClient` al constructor:

```ts
constructor(private http: HttpClient) { }
```

## Método POST

Se implementa un método para registrar clientes:

```ts
create(cliente: Cliente): Observable<Cliente> {
   return this.http.post<Cliente>(this.urlEndPoint, cliente);
}
```

---

# 8. Programación reactiva con RxJS

La práctica introduce el paradigma de programación reactiva.

## Conceptos importantes

| Concepto | Descripción |
|---|---|
| Observable | Flujo de datos |
| Observer | Escucha cambios |
| Subscription | Maneja suscripciones |
| Operadores | Transforman datos |

---

# 9. Uso de Observable

Se modifica el método `getClientes()`:

```ts
getClientes(): Observable<Cliente[]>
```

## Beneficios

- Manejo asíncrono
- No bloquea la aplicación
- Actualización automática de datos

---

# 10. Creación del componente Form

Se genera el componente:

```bash
ng g c form --flat
```

## Explicación

La bandera `--flat` evita crear una carpeta adicional.

---

# 11. Variables del componente

En `FormComponent` se crea:

```ts
private cliente: Cliente = new Cliente();
```

## Función

Guardar la información ingresada en el formulario.

También se crea:

```ts
titulo:string = 'Crear Cliente';
```

---

# 12. Importación de módulos

Se importan módulos necesarios:

## FormsModule

Permite usar:

```html
[(ngModel)]
```

## SweetAlert2

Permite mostrar mensajes emergentes.

---

# 13. Inyección de dependencias

Se agregan:

```ts
private clienteService: ClienteService
private router: Router
```

## Función

| Dependencia | Uso |
|---|---|
| ClienteService | Consumir backend |
| Router | Navegación |

---

# 14. Método crearCliente()

Este método:

1. Envía datos al backend
2. Se suscribe al observable
3. Muestra mensaje de éxito
4. Redirecciona al listado

Ejemplo conceptual:

```ts
crearCliente(): void {
   this.clienteService.create(this.cliente)
   .subscribe( cliente => {
      this.router.navigate(['/clientes']);
   });
}
```

---

# 15. Estructura HTML del formulario

Se construye usando Bootstrap.

## Campo básico

```html
<div class="form-group row">
   <label class="col-form-label col-sm-2">Nombre</label>

   <div class="col-sm-6">
      <input type="text" class="form-control">
   </div>
</div>
```

---

# 16. Formulario completo

Campos implementados:

- Nombre
- Apellido
- Email

Cada campo usa `ngModel`.

Ejemplo:

```html
<input type="text"
       class="form-control"
       [(ngModel)]="cliente.nombre"
       name="nombre">
```

---

# 17. Data Binding con ngModel

`ngModel` permite sincronizar:

- Vista → Modelo
- Modelo → Vista

## Ejemplo

```html
[(ngModel)]="cliente.nombre"
```

Cuando el usuario escribe:

- El dato se almacena en `cliente.nombre`
- Si cambia el modelo, cambia la vista

---

# 18. Botón Crear

Se agrega:

```html
<button class="btn btn-primary"
        (click)="crearCliente()">
   Crear
</button>
```

## Función

Invocar el método del componente.

---

# 19. Instalación de SweetAlert2

Comando:

```bash
npm install sweetalert2 @sweetalert2/ngx-sweetalert2
```

## Objetivo

Mostrar alertas visuales al usuario.

---

# 20. Mensajes de confirmación

Después del registro exitoso se muestra una alerta.

Ejemplo conceptual:

```ts
Swal.fire(
   'Nuevo cliente',
   'Cliente creado con éxito',
   'success'
)
```

---

# 21. Exposición del microfrontend

En `federation.config.js` se expone el componente remoto.

## Objetivo

Permitir que el Shell pueda cargarlo dinámicamente.

---

# 22. Configuración adicional

Se modifican:

- `app.config.ts`
- `bootstrap.ts`
- `main.ts`
- `tsconfig.app.json`

## Objetivo

Habilitar Native Federation y compilación correcta.

---

# 23. Puerto del microfrontend

El proyecto se configura en:

```text
4203
```

---

# 24. Configuración del Shell

El Shell es la aplicación principal que carga los microfrontends.

## federation.config.js

Se registran los remotes.

---

# 25. Rutas dinámicas

Se agrega una nueva ruta para cargar el microfrontend:

```ts
loadRemoteModule(...)
```

## Beneficio

Carga bajo demanda.

---

# 26. Configuración HTTP global

En `app.config` se agrega:

```ts
provideHttpClient()
```

Esto permite que todos los microfrontends utilicen HTTP.

---

# 27. Menú principal del Shell

Se modifica la vista principal para cargar:

- Registro de clientes
- Listado de clientes
- Estadísticas

Todo dinámicamente.

---

# 28. Pruebas realizadas

## Ejecución

Se ejecutan los 4 microfrontends.

---

## Navegación

### Shell

Carga inicial del sistema.

### Listar clientes

Carga dinámica del listado.

### Registrar clientes

Carga dinámica del formulario.

---

# 29. Comunicación asíncrona entre MicroFrontEnds

Cuando se registra un cliente:

- El listado se actualiza automáticamente
- Las estadísticas cambian en tiempo real

Esto se logra usando comunicación reactiva.

---

# Conceptos clave aprendidos

## Angular Standalone

Permite crear aplicaciones sin módulos tradicionales.

---

## Native Federation

Tecnología para compartir módulos entre aplicaciones Angular.

---

## MicroFrontEnds

Arquitectura que divide el frontend en aplicaciones independientes.

---

## RxJS

Permite programación reactiva y manejo asíncrono.

---

## Observables

Facilitan la comunicación reactiva entre componentes.

---

# Flujo general de la práctica

```text
Usuario
   ↓
Formulario Angular
   ↓
FormComponent
   ↓
ClienteService
   ↓
Backend API
   ↓
Base de datos
   ↓
Actualización reactiva de microfrontends
```

---

# Conclusiones

Durante la práctica se aprendió a:

- Construir microfrontends con Angular.
- Configurar Native Federation.
- Implementar formularios reactivos.
- Consumir APIs REST.
- Utilizar RxJS y Observables.
- Realizar comunicación entre microfrontends.
- Implementar carga dinámica desde un Shell.

La arquitectura MicroFrontEnd permite crear aplicaciones escalables, desacopladas y fáciles de mantener.

