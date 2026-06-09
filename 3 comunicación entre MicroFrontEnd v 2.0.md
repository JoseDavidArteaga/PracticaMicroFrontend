# Comunicación entre MicroFrontEnds mediante un Bus de Eventos

## Descripción

Este proyecto demuestra cómo implementar comunicación entre MicroFrontEnds utilizando un **bus de eventos compartido** bajo una arquitectura basada en **Angular**, **Native Federation** y una aplicación **Shell**.

El objetivo es permitir que diferentes MicroFrontEnds intercambien información sin depender directamente unos de otros.

En este caso:

* Un MicroFrontEnd obtiene una lista de clientes desde un microservicio.
* La cantidad de clientes obtenidos se publica en un bus de eventos.
* Otro MicroFrontEnd se suscribe a dicho bus y muestra estadísticas en tiempo real.

---

## Arquitectura General

```text
+----------------------+
|   Aplicación Shell   |
+----------------------+
          |
          | Carga dinámicamente
          |
+----------------------+        +----------------------+
| MFE Clientes         |        | MFE Estadísticas    |
|                      |        |                      |
| Consume API REST     |        | Escucha eventos      |
| Lista clientes       |------->| Muestra total        |
| Publica cantidad     |        | de clientes          |
+----------------------+        +----------------------+
          |
          |
+----------------------+
| Event Bus Singleton  |
+----------------------+
```

---

## Componentes del Sistema

### Aplicación Shell

Responsabilidades:

* Cargar dinámicamente los MicroFrontEnds.
* Crear una instancia singleton del Event Bus.
* Compartir el Event Bus con los demás MicroFrontEnds.
* Mostrar simultáneamente:

  * MFE Clientes
  * MFE Estadísticas

---

### MicroFrontEnd de Clientes

Responsabilidades:

* Consumir el microservicio de clientes.
* Obtener la lista de clientes.
* Publicar la cantidad de clientes obtenidos en el Event Bus.

---

### MicroFrontEnd de Estadísticas

Responsabilidades:

* Suscribirse al Event Bus.
* Escuchar cambios en la cantidad de clientes.
* Mostrar el valor recibido en pantalla.

---

# Configuración del MicroFrontEnd de Estadísticas

## 1. Crear la aplicación

Ubicarse en el workspace Angular y ejecutar:

```bash
ng generate application estadisticas --standalone
```

---

## 2. Configurar como Remote

```bash
npx ng g @angular-architects/native-federation:init --project estadisticas --type remote
```

---

## 3. Crear el componente de estadísticas

Ingresar a:

```bash
projects/estadisticas/src/app
```

y ejecutar:

```bash
ng g c estadisticas
```

---

## 4. Implementar la lógica de negocio

El componente debe:

* Mantener una variable con el total de clientes.
* Suscribirse al Event Bus.
* Actualizar automáticamente la vista cuando reciba un nuevo valor.

---

## 5. Diseñar la vista

La vista mostrará:

```text
Total de clientes: X
```

donde **X** corresponde al valor recibido desde el bus de eventos.

---

## 6. Exponer el componente

Configurar Native Federation para exponer el componente de estadísticas.

Ejemplo conceptual:

```typescript
exposes: {
  './EstadisticasComponent':
    './src/app/estadisticas/estadisticas.component.ts'
}
```

---

## 7. Agregar el componente a la compilación

Asegurarse de incluir el componente dentro de la configuración de compilación del proyecto.

---

## 8. Configurar puerto

En el archivo:

```text
angular.json
```

establecer:

```json
"port": 4202
```

---

# Configuración de la Aplicación Shell

## 1. Registrar el MicroFrontEnd remoto

Configurar la Shell para consumir el MicroFrontEnd de estadísticas.

---

## 2. Crear componente Wrapper

Ubicarse en:

```bash
projects/shell/src/app
```

Ejecutar:

```bash
ng g c estadisticas-wrapper
```

---

## 3. Cargar dinámicamente el componente remoto

El Wrapper debe:

* Descargar el componente remoto.
* Instanciarlo dinámicamente.
* Insertarlo dentro de un `ng-container`.

---

## 4. Actualizar la vista principal

La interfaz debe quedar dividida en dos secciones:

```text
+------------------+------------------+
|                  |                  |
| Lista Clientes   | Estadísticas     |
|                  |                  |
+------------------+------------------+
```

---

# Creación del Event Bus

## Objetivo

Permitir comunicación desacoplada entre MicroFrontEnds.

---

## Crear servicio EventBus

Ejemplo conceptual:

```typescript
@Injectable({
  providedIn: 'root'
})
export class EventBusService {

  private totalClientes =
    new BehaviorSubject<number>(0);

  totalClientes$ =
    this.totalClientes.asObservable();

  publicar(valor: number) {
    this.totalClientes.next(valor);
  }
}
```

---

## Compartir el servicio

La aplicación Shell debe exponer el Event Bus mediante un alias.

Ejemplo:

```typescript
exposes: {
  './EventBusService':
  './src/app/services/event-bus.service.ts'
}
```

---

## Agregar el servicio a la compilación

Modificar:

```text
tsconfig.app.json
```

para garantizar que el servicio sea incluido durante el proceso de build.

---

# Configuración del MFE Clientes

## Compartir el Event Bus

Configurar:

```text
federation.config.ts
```

para utilizar el servicio compartido.

---

## Publicar eventos

Una vez obtenida la lista de clientes:

```typescript
this.eventBus.publicar(clientes.length);
```

De esta forma se envía la cantidad de clientes al resto de aplicaciones.

---

# Configuración del MFE Estadísticas

## Compartir el Event Bus

Configurar:

```text
federation.config.ts
```

para utilizar el Event Bus compartido.

---

## Suscribirse a eventos

En `ngOnInit()`:

```typescript
this.eventBus.totalClientes$
  .subscribe(total => {
      this.totalClientes = total;
  });
```

Cada vez que llegue un nuevo valor, la vista se actualizará automáticamente.

---

# Alias Compartido

Modificar:

```text
tsconfig.json
```

Agregando:

```json
{
  "paths": {
    "shell/EventBusService": [
      "projects/shell/src/app/services/event-bus.service.ts"
    ]
  }
}
```

---

# Pruebas

## 1. Compilar la Shell

```bash
ng build shell
```

---

## 2. Compilar el MFE de Estadísticas

```bash
ng build estadisticas
```

---

## 3. Desplegar ambos proyectos

Publicar los artefactos generados en un servidor de pruebas.

---

## 4. Verificar funcionamiento

### Paso 1

Ingresar a la aplicación Shell.

Resultado esperado:

* Se crea una instancia singleton del Event Bus.

### Paso 2

Se carga el MFE de estadísticas.

Resultado esperado:

* El componente queda suscrito al bus.

### Paso 3

Se carga el MFE de clientes.

Resultado esperado:

* Se obtiene la lista de clientes.
* Se publica la cantidad de clientes en el Event Bus.

### Paso 4

El MFE de estadísticas recibe la notificación.

Resultado esperado:

* La cantidad de clientes se actualiza automáticamente en pantalla.

---

# Tecnologías Utilizadas

* Angular
* Native Federation
* TypeScript
* RxJS
* MicroFrontEnds
* Event Bus Pattern

---

# Conceptos Clave Aprendidos

* Arquitectura MicroFrontEnd.
* Comunicación desacoplada entre aplicaciones.
* Patrón Publish/Subscribe.
* Singleton Pattern.
* Native Federation.
* Carga dinámica de componentes remotos.
* Compartición de servicios entre MicroFrontEnds.

---

## Autores

**Ing. Daniel Eduardo Paz Perafán**
Universidad del Cauca

**Ing. Pablo A. Magé**
Universidad del Cauca

**Electiva: Arquitecturas de Software para Aplicaciones Empresariales**
