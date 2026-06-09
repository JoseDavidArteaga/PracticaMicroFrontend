# Desarrollo de MicroFrontEnds en Angular - Parte 1

## Descripción

Este proyecto implementa una arquitectura **MicroFrontEnd** utilizando **Angular 17** y **Native Federation**.

La aplicación está compuesta por:

* **Shell (Host):** Aplicación principal que carga los microfrontends.
* **Clientes (Remote):** MicroFrontEnd encargado de mostrar información de clientes.

La comunicación entre ambos proyectos se realiza mediante **Module Federation**, permitiendo cargar componentes remotos dinámicamente en tiempo de ejecución.

---

# ¿Qué es un MicroFrontEnd?

Los MicroFrontEnds aplican los principios de los microservicios al frontend.

Permiten dividir una aplicación web grande en módulos independientes que:

* Se desarrollan por separado.
* Se despliegan de forma independiente.
* Pueden mantenerse por equipos diferentes.
* Se integran visualmente dentro de una única aplicación principal (Shell).

## Ventajas

* Desarrollo independiente.
* Despliegues independientes.
* Reutilización de componentes.
* Escalabilidad organizacional.
* Posibilidad de usar tecnologías diferentes.

---

# Tecnologías Utilizadas

* Angular 17
* TypeScript
* Node.js
* NPM
* Native Federation
* Module Federation Tools

---

# Prerrequisitos

## Instalar Node.js

Descargar la versión LTS desde:

https://nodejs.org

Verificar instalación:

```bash
node -v
npm -v
```

---

## Instalar TypeScript

```bash
npm install -g typescript
```

Verificar:

```bash
tsc -v
```

---

## Instalar Angular CLI 17

```bash
npm install -g @angular/cli@17.0.0
```

Verificar:

```bash
ng version
```

---

# Creación del Workspace

## Paso 1. Crear Workspace vacío

```bash
ng new microfrontendsv2 --create-application=false
```

## Paso 2. Ingresar al Workspace

```bash
cd microfrontendsv2
```

---

# Creación de Aplicaciones

## Paso 3. Crear la aplicación Shell

```bash
ng generate application shell --standalone
```

## Paso 4. Crear el MicroFrontEnd Clientes

```bash
ng generate application clientes --standalone
```

---

# Configuración de Native Federation

## Paso 5. Instalar Native Federation

```bash
npm install @angular-architects/native-federation@17.1.3 --save-dev
```

## Paso 6. Configurar Shell como Host

```bash
npx ng g @angular-architects/native-federation:init --project shell --type host
```

## Paso 7. Configurar Clientes como Remote

```bash
npx ng g @angular-architects/native-federation:init --project clientes --type remote
```

## Paso 8. Instalar herramientas adicionales

```bash
npm install @angular-architects/module-federation-tools --save-dev
```

---

# Exponer Componentes del MicroFrontEnd

Modificar:

```javascript
projects/clientes/federation.config.js
```

```javascript
name: 'clientes',

exposes: {
  './Component': './projects/clientes/src/app/app.component.ts',
}
```

---

# Modificar el Componente del MicroFrontEnd

## app.component.html

```html
<h1>Microfrontend de {{title}}</h1>
<p>Información de los clientes</p>
```

## app.component.css

```css
h1 {
  color: #2c3e50;
  font-family: Arial, sans-serif;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

p {
  color: #34495e;
  font-family: Arial, sans-serif;
  font-size: 1.2rem;
}

:host {
  display: block;
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  background-color: #f9f9f9;
}
```

---

# Configuración del Shell

Modificar:

```javascript
projects/shell/federation.config.js
```

```javascript
module.exports = withNativeFederation({
  shared: {
    ...shareAll({
      singleton: true,
      strictVersion: true,
      requiredVersion: 'auto'
    }),
  },

  remotes: {
    clientes: "http://localhost:4201/remoteEntry.json",
  },
});
```

---

# Configuración de Rutas

Modificar:

```typescript
projects/shell/src/app/app.routes.ts
```

```typescript
import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';

export const routes: Routes = [
  {
    path: 'listarClientes',
    loadComponent: () =>
      loadRemoteModule({
        remoteEntry: 'http://localhost:4201/remoteEntry.json',
        exposedModule: './Component'
      }).then(m => m.AppComponent)
  }
];
```

---

# Configuración del Shell

## app.component.html

```html
Header de la aplicación Shell

<nav>
  <a routerLink="/listarClientes">
    Link a Listar Clientes
  </a>
</nav>

<router-outlet></router-outlet>

Footer de la aplicación Shell
```

---

# Configuración de Puertos

## MicroFrontEnd Clientes

Modificar en:

```json
angular.json
```

```json
"port": 4201
```

Ruta:

```text
clientes -> architect -> serve-original -> options
```

---

## Shell

Modificar en:

```json
angular.json
```

```json
"port": 4200
```

Ruta:

```text
shell -> architect -> serve-original -> options
```

---

# Ejecución

## Ejecutar MicroFrontEnd

```bash
ng serve clientes
```

Verificar:

```text
http://localhost:4201
```

Verificar remoteEntry:

```text
http://localhost:4201/remoteEntry.json
```

---

## Ejecutar Shell

```bash
ng serve shell
```

Abrir:

```text
http://localhost:4200
```

---

# Prueba Final

1. Ejecutar primero el proyecto `clientes`.
2. Ejecutar después el proyecto `shell`.
3. Abrir:

```text
http://localhost:4200
```

4. Seleccionar:

```text
Link a Listar Clientes
```

5. El Shell cargará dinámicamente el componente remoto proveniente del MicroFrontEnd `clientes`.

---

# Estructura General

```text
microfrontendsv2/
│
├── projects/
│   ├── shell/
│   └── clientes/
│
├── angular.json
├── package.json
└── node_modules/
```

---
