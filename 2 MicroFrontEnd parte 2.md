# Desarrollo de MicroFrontEnds en Angular - Parte 2

## Descripción

Esta guía corresponde a la segunda parte del desarrollo de una arquitectura de **MicroFrontEnds en Angular** utilizando **Native Federation**.

En esta fase se amplía la aplicación creada en la primera parte mediante:

* La creación de componentes **Header** y **Footer** en la aplicación **Shell**.
* La implementación de un componente **Listado de Clientes** en el MicroFrontEnd.
* El consumo de servicios REST mediante **HttpClient**.
* El uso de **Observables (RxJS)** para manejar peticiones asíncronas.
* La exposición y carga dinámica de componentes remotos mediante **Module Federation**.

---

## Objetivos

* Mejorar la interfaz gráfica del Shell.
* Consumir información desde un BackEnd REST.
* Aplicar programación reactiva con RxJS.
* Compartir componentes entre aplicaciones Angular usando MicroFrontEnds.
* Configurar la comunicación entre Shell y MicroFrontEnd mediante Native Federation.

---

# Arquitectura del Proyecto

## Shell

Contiene:

* Header
* Footer
* Configuración de rutas
* Carga dinámica de MicroFrontEnds remotos

Estructura:

```text
shell/
└── src/
    └── app/
        ├── header/
        ├── footer/
        ├── app.component.ts
        ├── app.component.html
        └── app.routes.ts
```

---

## MicroFrontEnd Clientes

Contiene:

* Modelo Cliente
* Servicio REST
* Componente para listar clientes

Estructura:

```text
clientes/
└── src/
    └── app/
        ├── clientes/
        │   ├── listarClientes/
        │   ├── modelos/
        │   └── servicios/
        └── app.config.ts
```

---

# Desarrollo del Shell

## Creación de Componentes

Desde la carpeta:

```bash
src/app
```

Ejecutar:

```bash
ng g c footer
ng g c header
```

Estos comandos generan automáticamente:

* Componente TypeScript
* Plantilla HTML
* Hoja de estilos CSS
* Archivo de pruebas

---

## Header

El componente Header contiene información descriptiva de la aplicación.

Características:

* Uso de interpolación Angular (`{{ }}`)
* Visualización dinámica de atributos
* Estilos personalizados

Ejemplo:

```html
<h1>{{ descripcion }}</h1>
```

---

## Footer

El componente Footer contiene información institucional y de contacto.

Características:

* Uso de múltiples atributos
* Estilos personalizados
* Posicionamiento permanente en la parte inferior

---

## Estilos Globales

Para mantener el Footer siempre al final de la página se modifica:

```css
html, body {
  height: 100%;
  margin: 0;
  padding: 0;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1 0 auto;
}
```

---

## Integración de Componentes

### app.component.ts

Importar Header y Footer.

### app.component.html

Agregar:

```html
<app-header></app-header>

<main>
    <router-outlet></router-outlet>
</main>

<app-footer></app-footer>
```

---

## Inclusión de Bootstrap

Agregar el CDN de Bootstrap dentro de:

```html
index.html
```

Obtener la referencia desde:

https://getbootstrap.com

Esto permitirá utilizar:

* Cards
* Tablas
* Botones
* Utilidades visuales

---

# Desarrollo del MicroFrontEnd Clientes

## Crear el Componente Clientes

Ubicarse en:

```bash
src/app/clientes
```

Ejecutar:

```bash
ng g c clientes --flat
```

---

## Modelo Cliente

Crear el modelo:

```bash
ng g class cliente
```

Implementación:

```typescript
export class Cliente {

  id!: number;
  nombre!: string;
  apellido!: string;
  createAt!: string;
  email!: string;

}
```

El operador `!` indica que el valor será asignado posteriormente.

---

# Consumo de Servicios REST

## Crear Servicio

Ubicarse en:

```bash
src/app/clientes/servicios
```

Ejecutar:

```bash
ng g s cliente
```

Angular genera automáticamente un servicio con:

```typescript
@Injectable({
  providedIn: 'root'
})
```

Lo que permite acceder al servicio desde cualquier componente.

---

## Configuración del Servicio

Agregar:

* URL del BackEnd
* Encabezados HTTP
* Instancia de HttpClient

Ejemplo:

```typescript
constructor(private http: HttpClient) {}
```

---

## Método GET

Implementar:

```typescript
getClientes() {
    return this.http.get<Cliente[]>(this.urlEndPoint);
}
```

---

# Programación Reactiva con RxJS

## Conceptos

### Observable

Representa un flujo de datos.

### Observer

Escucha los cambios producidos por el Observable.

### Subscription

Permite suscribirse y cancelar la observación.

### Operator

Transforma y manipula los datos emitidos.

---

## Uso de Observable

Importar:

```typescript
import { Observable } from 'rxjs';
```

Modificar:

```typescript
getClientes(): Observable<Cliente[]>
```

---

# Mostrar Clientes en la Vista

## Componente clientes.component.ts

Declarar:

```typescript
clientes: Cliente[] = [];
```

Inyectar:

```typescript
constructor(
  private objClientes: ClienteService
){}
```

Consumir el servicio:

```typescript
ngOnInit(): void {

  this.objClientes.getClientes().subscribe(
    clientes => {
      this.clientes = clientes;
    }
  );

}
```

---

## Vista HTML

Utilizar Bootstrap:

```html
<div class="card text-white bg-primary mb-3">
```

Tabla:

```html
<table
  class="table table-bordered table-striped"
  *ngIf="clientes.length > 0">
```

Iteración:

```html
<tr *ngFor="let cliente of clientes">
```

Visualización:

```html
<td>{{cliente.nombre}}</td>
```

---

# Directivas Angular Utilizadas

## *ngFor

Permite recorrer colecciones.

```html
<tr *ngFor="let cliente of clientes">
```

---

## *ngIf

Permite mostrar u ocultar elementos.

```html
<table *ngIf="clientes.length > 0">
```

---

# Configuración de HttpClient

Agregar:

```typescript
CommonModule
HttpClientModule
```

Modificar:

```typescript
app.config.ts
```

Incluyendo:

```typescript
importProvidersFrom(HttpClientModule)
```

Esto habilita el uso de:

```typescript
HttpClient
```

en toda la aplicación.

---

# Configuración de Native Federation

## main.ts

Inicializar la federación antes de arrancar Angular:

```typescript
initFederation()
  .then(() =>
      bootstrapApplication(
          AppComponent,
          appConfig
      )
  )
  .catch(err => console.error(err));
```

---

## federation.config.ts (MicroFrontEnd)

Definir:

```typescript
name: 'clientes'
```

Exponer:

```typescript
'./ClientesComponent'
```

Esto permitirá que el Shell consuma el componente remotamente.

---

## federation.config.ts (Shell)

Registrar el remoto:

```typescript
remotes: {
  clientes:
  'http://localhost:4201/remoteEntry.json'
}
```

---

# Configuración de Rutas

## app.routes.ts

Carga dinámica del componente remoto:

```typescript
loadRemoteModule({
  remoteEntry:
    'http://localhost:4201/remoteEntry.json',

  exposedModule:
    './ClientesComponent'
})
```

Ruta:

```typescript
path: 'clientes'
```

Acceso:

```text
http://localhost:4200/clientes
```

---

# Ejecución

## Iniciar MicroFrontEnd

```bash
ng serve clientes
```

Puerto:

```text
http://localhost:4201
```

---

## Iniciar Shell

```bash
ng serve shell
```

Puerto:

```text
http://localhost:4200
```

---

# Resultado Esperado

Al ejecutar ambos proyectos:

1. El Shell carga correctamente.
2. Se muestran Header y Footer.
3. Al navegar a `/clientes`, el Shell carga el MicroFrontEnd remoto.
4. El MicroFrontEnd consume el servicio REST.
5. Se visualiza el listado de clientes obtenido desde el BackEnd.

---

# Tecnologías Utilizadas

* Angular
* TypeScript
* Bootstrap
* RxJS
* HttpClient
* Native Federation
* Module Federation
* REST APIs

---

# Autor

Universidad del Cauca
Facultad de Ingeniería Electrónica y Telecomunicaciones (FIET)
Departamento de Sistemas

Docentes:

* Ing. Daniel Eduardo Paz Perafán
* Ing. Pablo A. Magé
