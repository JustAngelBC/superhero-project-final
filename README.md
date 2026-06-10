# Proyecto Final - Superhero Project

Este proyecto es una nueva version de mi pagina de superheroes. La idea fue conservar la base del trabajo original, pero mejorar la presentacion con un frontend mas llamativo, con un estilo tipo cartoon o Bubbly usando mis colores principales: blanco, negro y amarillo.

En la pagina se puede ver un catalogo de superheroes, revisar sus poderes y detalles, iniciar sesion, registrar usuarios y guardar heroes favoritos. Tambien deje una parte de carrito y pedido como funcion extra, para que la pagina se sienta mas completa y no sea solo un catalogo simple.

## Que se puede hacer

- Ver el catalogo de superheroes.
- Buscar heroes por nombre, poder o descripcion.
- Filtrar heroes por universo, como Marvel o DC Comics.
- Entrar al detalle de cada heroe.
- Revisar su poder, fortaleza, resistencia y debilidad.
- Crear una cuenta e iniciar sesion.
- Guardar heroes en favoritos.
- Ver y quitar heroes favoritos.
- Agregar heroes al carrito.
- Finalizar un pedido desde el checkout.
- Revisar el historial de pedidos.

## Como esta organizado

El proyecto tiene dos partes:

- Backend con Node, Express, TypeScript, Knex y PostgreSQL.
- Frontend con Angular.

Use estas herramientas porque son las que estuvimos viendo durante el semestre y porque permiten separar bien la pagina visual de la parte que maneja los datos.

## Base de datos

La base de datos se llama `techstore`, aunque el proyecto ahora esta enfocado en superheroes. Se quedo con ese nombre porque fue la base que ya se habia creado durante el desarrollo.

Dentro de la base se guardan los usuarios, superheroes, favoritos, carrito y pedidos.

## Como correr el proyecto

Desde la carpeta principal se puede correr todo con:

```bash
npm install
npm run create-db
npm run migrate
npm run seed
npm run dev:all
```

Con eso se levantan las dos partes del proyecto:

- Backend en `http://localhost:3000`
- Frontend en `http://localhost:4200`

## Rutas principales

Estas son las rutas que se usan en la pagina:

- `/` para ver el catalogo.
- `/heroe/:slug` para ver el detalle de un heroe.
- `/favoritos` para ver los heroes favoritos.
- `/carrito` para ver el carrito.
- `/checkout` para finalizar un pedido.
- `/pedidos` para ver el historial.
- `/login` para iniciar sesion.
- `/registro` para crear una cuenta.

## Imagenes

Las imagenes de los superheroes estan en:

```text
images_superheroes/images
```

Se reutilizaron las imagenes del proyecto original para que esta version siga siendo parte del mismo trabajo y no parezca un proyecto diferente.

## Comentario final

El objetivo de esta version fue mejorar la experiencia visual y acomodar mejor las funciones que ya tenia el proyecto de superheroes. Ahora el catalogo se ve mas moderno, los detalles de cada heroe estan mas claros y favoritos tiene una seccion propia.

Tambien se mantuvo la parte de usuarios y rutas protegidas para que solo una persona con sesion iniciada pueda usar favoritos, carrito y pedidos.
