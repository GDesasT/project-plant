# Project Plant API

API modular para unificar aplicaciones internas de planta. Esta base arranca con el dominio de mantenimiento/downtime y deja preparada la estructura para sumar certificaciones, layouts, almacen y otros modulos.

## Stack

- NestJS
- TypeScript
- Prisma 7
- PostgreSQL
- pnpm
- Swagger/OpenAPI

## Modulos iniciales

- `users`: empleados, lideres, tecnicos y roles base.
- `catalogs`: areas, lineas, maquinas y herramentales.
- `maintenance`: reportes de downtime con flujo abrir, aceptar y finalizar.
- `analytics`: KPIs iniciales para dashboard de mantenimiento.

## Comandos

```bash
pnpm install
pnpm prisma:generate
pnpm prisma:migrate
pnpm start:dev
```

Swagger queda disponible en:

```text
http://localhost:3000/api/docs
```

Health check:

```text
GET http://localhost:3000/api/health
```

## Base de datos

Copia `.env.example` a `.env` y ajusta `DATABASE_URL`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/project_plant?schema=public"
```

Despues ejecuta:

```bash
pnpm prisma:migrate
```

## Endpoints principales

```text
POST /api/users
GET  /api/users

POST /api/catalogs/areas
GET  /api/catalogs/areas
POST /api/catalogs/lines
GET  /api/catalogs/lines
POST /api/catalogs/machines
GET  /api/catalogs/machines
POST /api/catalogs/tooling
GET  /api/catalogs/tooling

POST /api/maintenance/reports
GET  /api/maintenance/reports
GET  /api/maintenance/reports/:id
POST /api/maintenance/reports/:id/accept
POST /api/maintenance/reports/:id/finish

GET  /api/analytics/maintenance/summary
```

## Rutas compatibles con downtime Laravel

Tambien se agrego una capa compatible con las rutas del backend anterior para reducir cambios en el frontend existente:

```text
GET    /api/user
POST   /api/user
GET    /api/user/:id
PUT    /api/user/:id
DELETE /api/user/:id

GET    /api/areas
POST   /api/areas
GET    /api/areas/:area
PUT    /api/areas/:area
DELETE /api/areas/:area

GET    /api/lineas
POST   /api/lineas
GET    /api/lineas/:linea
PUT    /api/lineas/:linea
DELETE /api/lineas/:linea
GET    /api/areas/:area/lineas

GET    /api/maquinas
POST   /api/maquinas
GET    /api/maquinas/:maquina
PUT    /api/maquinas/:maquina
DELETE /api/maquinas/:maquina
GET    /api/lineas/:linea/maquinas
GET    /api/areas/:area/maquinas
GET    /api/maquinas/search/:name
GET    /api/maquinas/:id/relations
GET    /api/maquinas-with-relations

GET    /api/herramentales
POST   /api/herramentales
GET    /api/herramentales/:herramental
PUT    /api/herramentales/:herramental
DELETE /api/herramentales/:herramental
GET    /api/lineas/:linea/herramentales
GET    /api/herramentales-estadisticas

GET    /api/reportes/lookup
GET    /api/reportes/exportarexcel
GET    /api/reportes
POST   /api/reportes
POST   /api/reportes/:reporte/aceptar
POST   /api/reportes/:reporte/finalizar

GET    /api/areas/:area/reportes
GET    /api/areas/:area/reportes/pendientes
POST   /api/areas/:area/reportes
GET    /api/areas/:area/reportes/exportarexcel

GET    /api/estadisticas/health
GET    /api/estadisticas/resumen
GET    /api/estadisticas/mttr
GET    /api/estadisticas/mtbf
GET    /api/estadisticas/tiempo-total
GET    /api/estadisticas/reportes-abiertos
GET    /api/estadisticas/graficas
GET    /api/estadisticas/scrap
GET    /api/estadisticas/tendencias
GET    /api/estadisticas/tiempo-real
GET    /api/estadisticas/areas
GET    /api/estadisticas/herramentales
GET    /api/estadisticas/tecnicos
GET    /api/estadisticas/catalogos
```

## Validacion

```bash
pnpm format
pnpm lint
pnpm build
pnpm test:e2e
```
