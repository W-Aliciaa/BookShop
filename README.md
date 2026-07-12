# Wallashop - Backend Avanzado

API REST básica para gestión de libros, construida con Express, TypeScript y Prisma sobre PostgreSQL.

## Requisitos

- Docker y Docker Compose
- Node.js 18+
- npm

## Setup inicial

```bash
# 1. Levantar la base de datos PostgreSQL
docker compose up -d

# 2. Instalar dependencias
npm install

# 3. Generar el cliente de Prisma y ejecutar la migración inicial
npx prisma migrate dev --name init

# 4. Arrancar el servidor en modo desarrollo (con live reload)
npm start
```

El servidor estará disponible en `http://localhost:3000`.

## Scripts disponibles

| Comando             | Descripción                                      |
| ------------------- | ------------------------------------------------ |
| `npm start`         | Arranca el servidor con live reload              |
| `npm run build`     | Compila TypeScript a JavaScript en `dist/`       |
| `npm run lint`      | Ejecuta ESLint sobre el código fuente            |
| `npm run prettier`  | Verifica el formato con Prettier                 |
| `npm run typecheck` | Valida tipos con TypeScript sin generar archivos |

## Endpoints

| Método | Ruta         | Descripción                  |
| ------ | ------------ | ---------------------------- |
| GET    | `/books`     | Lista todos los libros       |
| GET    | `/books/:id` | Obtiene un libro por ID      |
| POST   | `/books`     | Crea un nuevo libro          |
| PUT    | `/books/:id` | Actualiza un libro existente |
| DELETE | `/books/:id` | Elimina un libro             |

### Ejemplo de creación de libro (POST /books)

```json
{
  "name": "Producto de ejemplo",
  "description": "Descripción del libro",
  "price": 29.99
}
```

## Postman

En la carpeta `postman/` encontrarás la colección `Wallashop.postman_collection.json` lista para importar.
