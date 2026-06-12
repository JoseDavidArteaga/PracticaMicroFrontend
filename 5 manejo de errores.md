# README - Manejo de Errores y Validaciones entre FrontEnd y BackEnd

## Arquitecturas de Software para Aplicaciones Empresariales

### Descripción

Este taller tiene como objetivo implementar un mecanismo completo para la validación de datos y manejo de errores en una aplicación cliente-servidor desarrollada con Angular y Spring Boot.

Durante las prácticas se aprenderá a:

* Realizar validaciones en el BackEnd.
* Capturar errores generados por validaciones automáticas.
* Retornar mensajes personalizados desde el servidor.
* Utilizar códigos HTTP adecuados.
* Capturar y mostrar errores en Angular.
* Manejar errores de reglas de negocio.

---

# Práctica 1

## Captura de mensajes de error generados por el BackEnd

### Objetivo

Permitir que el BackEnd valide los datos recibidos y retorne mensajes de error que puedan ser mostrados en el FrontEnd.

---

## Paso 1. Desactivar validaciones del FrontEnd

Inicialmente se deben desactivar las validaciones implementadas en el formulario reactivo de Angular.

### Propósito

Permitir que datos incorrectos lleguen al servidor para comprobar que el BackEnd sea capaz de detectar los errores.

### Resultado esperado

El FrontEnd enviará información inválida y el servidor será el encargado de validarla.

---

## Paso 2. Agregar validaciones automáticas en el BackEnd

En la entidad correspondiente (por ejemplo Cliente) agregar anotaciones de validación:

```java
@NotEmpty
private String nombre;

@NotEmpty
private String apellidos;

@Email
private String correo;
```

### Propósito

Validar automáticamente los datos recibidos antes de almacenarlos.

### Resultado esperado

Spring detectará datos inválidos y generará excepciones de validación.

---

## Paso 3. Activar validaciones en el controlador

Agregar la anotación:

```java
@Valid
```

Ejemplo:

```java
@PostMapping
public Cliente create(@Valid @RequestBody Cliente cliente)
```

### Propósito

Indicarle a Spring que debe ejecutar las validaciones antes de procesar la solicitud.

### Resultado esperado

Si existe un error de validación se generará una excepción automáticamente.

---

## Paso 4. Crear un controlador global de excepciones

Implementar una clase utilizando:

```java
@RestControllerAdvice
```

Capturar:

```java
MethodArgumentNotValidException
```

### Propósito

Interceptar todos los errores de validación producidos por Spring.

### Resultado esperado

El servidor retornará una estructura organizada con todos los errores encontrados.

---

## Paso 5. Configurar mensajes personalizados

Crear o modificar el archivo:

```properties
messages.properties
```

Ejemplo:

```properties
NotEmpty.cliente.nombre=El nombre es obligatorio
NotEmpty.cliente.apellidos=Los apellidos son obligatorios
Email.cliente.correo=El correo no es válido
```

### Propósito

Mostrar mensajes comprensibles para el usuario.

### Resultado esperado

Los mensajes retornados por el BackEnd serán personalizados.

---

## Paso 6. Capturar errores en Angular

Modificar el servicio:

```typescript
cliente.service.ts
```

Capturar el error HTTP 400 utilizando:

```typescript
catchError()
```

### Propósito

Interceptar respuestas de error provenientes del servidor.

### Resultado esperado

El servicio podrá identificar errores de validación.

---

## Paso 7. Relanzar el error al componente

Dentro del servicio:

```typescript
return throwError(() => error);
```

### Propósito

Permitir que el componente que invoca el servicio también conozca el error.

### Resultado esperado

El componente podrá procesar y mostrar los mensajes recibidos.

---

## Paso 8. Crear estructura para almacenar errores

En el componente:

```typescript
errores: any = {};
```

### Propósito

Guardar los errores recibidos desde el servidor.

### Resultado esperado

Los errores estarán disponibles para mostrarlos en pantalla.

---

## Paso 9. Capturar errores en el componente

Dentro del subscribe:

```typescript
error: err => {
    this.errores = err.error;
}
```

### Propósito

Guardar la respuesta enviada por el BackEnd.

### Resultado esperado

Los errores podrán visualizarse desde el HTML.

---

## Paso 10. Mostrar errores en la vista

Utilizar:

```html
<div *ngIf="errores?.nombre">
    {{ errores.nombre }}
</div>
```

### Propósito

Mostrar los mensajes asociados a cada campo.

### Resultado esperado

El usuario visualizará exactamente qué campo contiene errores.

---

## Pruebas

Realizar pruebas enviando:

* Nombre vacío.
* Apellidos vacíos.
* Correo inválido.

Verificar que:

* El BackEnd detecta los errores.
* Angular recibe los mensajes.
* Los errores se muestran correctamente.

---

# Práctica 2

## Manejo de códigos HTTP 400 por reglas de negocio

### Objetivo

Capturar errores generados por reglas de negocio y mostrar mensajes adecuados en el FrontEnd.

---

## Paso 1. Modificar la fachada del BackEnd

En el método guardar:

```java
if(clienteRepository.existsByCorreo(cliente.getCorreo())){
    throw new ReglaNegocioException(
        "Ya existe un cliente con ese correo"
    );
}
```

### Propósito

Evitar registros duplicados.

### Resultado esperado

El sistema impedirá crear clientes con correos repetidos.

---

## Paso 2. Capturar la excepción

Crear un controlador global:

```java
@ExceptionHandler(ReglaNegocioException.class)
```

Retornar:

```java
ResponseEntity
```

### Propósito

Convertir excepciones en respuestas HTTP.

### Resultado esperado

El cliente recibirá un código HTTP apropiado.

---

## Paso 3. Utilizar códigos HTTP correctos

### Creación exitosa

```http
201 Created
```

### Actualización exitosa

```http
200 OK
```

### Eliminación exitosa

```http
204 No Content
```

### Recurso inexistente

```http
404 Not Found
```

### Error por regla de negocio

```http
400 Bad Request
```

### Resultado esperado

La API seguirá las buenas prácticas REST.

---

## Paso 4. Modificar actualización de clientes

Validar:

* Que el cliente exista.
* Que el nuevo correo no pertenezca a otro cliente.

### Resultado esperado

No se permitirán correos duplicados durante la actualización.

---

## Paso 5. Modificar eliminación de clientes

Antes de eliminar:

```java
buscarCliente(id)
```

### Propósito

Verificar que el recurso exista.

### Resultado esperado

Se retornará un 404 si el cliente no existe.

---

## Paso 6. Capturar errores HTTP en Angular

En:

```typescript
cliente.service.ts
```

Agregar:

```typescript
pipe(
   catchError(this.handleError)
)
```

### Propósito

Interceptar cualquier error generado por el servidor.

### Resultado esperado

El FrontEnd podrá actuar según el código recibido.

---

## Paso 7. Analizar HttpErrorResponse

Utilizar:

```typescript
HttpErrorResponse
```

Propiedades importantes:

```typescript
error.status
error.error
```

### Propósito

Conocer tanto el código HTTP como el mensaje enviado por el servidor.

---

## Paso 8. Relanzar errores

```typescript
return throwError(() => error);
```

### Propósito

Enviar el error al componente que realizó la petición.

---

## Paso 9. Manejar errores en el componente

```typescript
this.clienteService.create(cliente).subscribe({
   next: response => {
      // éxito
   },
   error: err => {
      console.error(err);
   }
});
```

### Resultado esperado

El componente reaccionará ante respuestas exitosas o fallidas.

---

# Casos de prueba

## Prueba 1

Crear un cliente con un correo ya existente.

### Resultado esperado

```http
400 Bad Request
```

---

## Prueba 2

Eliminar un cliente inexistente.

### Resultado esperado

```http
404 Not Found
```

---

## Prueba 3

Actualizar un cliente que fue eliminado por otra sesión.

### Resultado esperado

```http
404 Not Found
```

---

## Prueba 4

Actualizar un cliente utilizando un correo que ya existe.

### Resultado esperado

```http
400 Bad Request
```

---

# Conclusiones

Al finalizar estas prácticas se habrá implementado un flujo completo de manejo de errores:

1. El FrontEnd envía información.
2. El BackEnd valida los datos.
3. Las excepciones son capturadas.
4. Se retornan códigos HTTP apropiados.
5. Angular captura las respuestas de error.
6. Los mensajes son mostrados al usuario.

Este mecanismo mejora la robustez, mantenibilidad y experiencia de usuario de aplicaciones empresariales desarrolladas con Angular y Spring Boot.
