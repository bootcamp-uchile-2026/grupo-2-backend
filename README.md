# BuenOrigen Backend

![Logo BuenOrigen](https://drive.google.com/thumbnail?id=10uSzFualz9I89UUehPdV6E7CJ81EpDZj&sz=w1000)

**API REST desarrollada con NestJS y TypeScript para la plataforma de comercio electrónico BuenOrigen.**

## Descripción

**BuenOrigen** es una plataforma de comercio electrónico orientada a la comercialización de productos sustentables de distintos emprendedores.

Este repositorio contiene el Backend de la plataforma, encargado de gestionar los datos, aplicar las reglas de negocio y proporcionar los servicios necesarios para las aplicaciones Web y Mobile.

El proyecto utiliza PostgreSQL y TypeORM para la persistencia de información, autenticación mediante JWT y documentación de servicios mediante Swagger / OpenAPI.

## Tecnologías utilizadas

- Node.js 22
- TypeScript
- NestJS 11
- PostgreSQL 18.6
- TypeORM
- JWT
- Cookie Parser
- Swagger / OpenAPI
- Docker y Docker Compose
- Argon2id, Google Identity Services y Nodemailer
- Pino, ESLint y Prettier

## Funcionalidades principales

El Backend incorpora servicios para las siguientes funcionalidades:

| Módulo | Descripción |
|---|---|
| Autenticación | Inicio de sesión mediante correo y contraseña o Google para clientes, utilizando cookie HttpOnly en Web y JWT Bearer en Mobile. |
| Clientes | Registro, consulta y actualización de información de clientes. |
| Productos | Catálogo, búsqueda, filtros, variantes y administración de inventario. |
| Categorías | Organización de productos por categorías. |
| Productores | Gestión de información y productos de emprendedores. |
| Carrito | Administración de productos y variantes seleccionadas para comprar. |
| Checkout | Validación del carrito y generación de pedidos. |
| Pedidos | Consulta y gestión de pedidos según los permisos del usuario. |
| Devoluciones | Solicitudes y administración de devoluciones. |
| Valoraciones | Registro y consulta de opiniones sobre productos. |
| Favoritos | Administración de productos favoritos. |
| Direcciones | Gestión de direcciones de clientes. |
| Notificaciones | Avisos de reposición de stock por correo. |
| Reportes | Gestión de problemas asociados a pedidos. |
| Artículos | Consulta y administración de contenidos. |
| Archivos | Almacenamiento y consulta de imágenes. |

La API incorpora validaciones de entrada, manejo de errores HTTP y autorización según los roles definidos para la aplicación.

### Puntos Verdes y sustentabilidad

BuenOrigen contempla un sistema de beneficios asociado a la compra de productos sustentables.

Entre las principales reglas de negocio se encuentran:

- Asignación de 80 Puntos Verdes de bienvenida y 5 por valoración elegible.
- Acumulación de 100 Puntos Verdes por kilogramo de CO₂e evitado, acreditados cuando el pedido se encuentra entregado.
- Equivalencia de 1 Punto Verde a $1 CLP.
- Canje máximo del 20 % del subtotal elegible.
- Consulta de información de sustentabilidad de los productos.

### Arquitectura

La API REST se organiza en módulos NestJS por dominio. Los controladores reciben solicitudes HTTP y delegan las reglas de negocio a los servicios. Los DTO definen contratos y validaciones; las entidades TypeORM representan el modelo relacional. Los servicios utilizan repositorios, QueryBuilder y transacciones cuando corresponde. Guards, pipes, middleware y filtros centralizan aspectos transversales. PostgreSQL es la fuente de verdad del inventario y las operaciones comerciales.

```mermaid
flowchart LR
    W[Web] -->|Cookie HttpOnly| C[Controladores REST]
    M[Mobile] -->|Bearer JWT| C
    C --> S[Servicios de dominio]
    S --> R[TypeORM: repositorios y transacciones]
    R --> P[(PostgreSQL)]
    S --> F[Almacenamiento de imágenes]
    S --> E[SMTP]
    S --> G[Google Identity]
    C -.-> L[Pino y filtro de excepciones]
```

Los módulos se encuentran en `src/`; los DTO en `src/dto`, las entidades en `src/models` y los componentes transversales en `src/common`. La configuración de TypeORM para la CLI se encuentra en `src/typeorm.config.ts`.

## Requisitos

Para ejecutar el proyecto se requiere:

- Node.js 22 y npm.
- Git.
- PostgreSQL 18.6 para ejecución local.
- Docker y Docker Compose para ejecución mediante contenedores.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/bootcamp-uchile-2026/grupo-2-backend.git
cd grupo-2-backend
```

Instalar las dependencias:

```bash
npm ci
```

## Configuración

Copiar `.env.example` a `.env` y completar los valores del ambiente. No publicar credenciales, tokens ni archivos `.env`.

```bash
cp .env.example .env
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto HTTP interno de NestJS (3000 por defecto). |
| `HOST_PORT` | Puerto del host en Oracle (3000 por defecto). |
| `DB_HOST`, `DB_PORT` | Host y puerto PostgreSQL. |
| `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` | Acceso y nombre de la base de datos. |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Secreto de firma y duración del JWT. |
| `BASE_ARCHIVOS` | Directorio de almacenamiento de imágenes. |
| `STORAGE_DIR`, `LOGS_DIR` | Directorios persistentes del host en Oracle. |
| `CORS_ORIGINS` | Orígenes autorizados separados por comas. |
| `COOKIE_SECURE`, `COOKIE_SAME_SITE` | Seguridad y política de la cookie Web. |
| `TRUST_PROXY` | IP o CIDR de proxies confiables, separados por comas. |
| `LOG_LEVEL`, `LOG_DIR` | Nivel y directorio de logs. |
| `GOOGLE_WEB_CLIENT_ID`, `GOOGLE_MOBILE_CLIENT_IDS` | Audiencias autorizadas para Google Web y Mobile. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Configuración de correo SMTP. |
| `PASSWORD_RESET_URL` | URL de la pantalla de restablecimiento. |
| `DEMO_SEED_ENABLED`, `DEMO_USERS_PASSWORD` | Habilitación explícita y contraseña del seed de demostración. |

`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME` y `ADMIN_PRIVACY_ACCEPTED` se utilizan exclusivamente para el aprovisionamiento manual de administradores. No son necesarias para iniciar la API.

Para producción, utilizar `.env.production.example` como plantilla para crear el archivo `.env` en el servidor. Completar los secretos, credenciales y parámetros correspondientes al ambiente de despliegue.

## Ejecución local

Con PostgreSQL disponible y `.env` configurado, utilizar una base nueva para el esquema consolidado:

```bash
npm run migration:run
npm run start:dev
```

API: http://localhost:3000. El seed de demostración es opcional y se ejecuta según el procedimiento de Base de datos.

## Ejecución mediante Docker

### Ambiente local

Con `.env` configurado:

```bash
docker compose up -d --build
docker compose ps
```

### Ambiente de producción en Oracle

El despliegue utiliza la imagen distribuida mediante Docker Hub y el archivo `docker-compose.oracle.yml`, sin necesidad de compilar el código fuente en el servidor.

Crear el archivo `.env` a partir de `.env.production.example` y completar las variables correspondientes al ambiente.

```bash
docker compose -f docker-compose.oracle.yml pull
docker compose -f docker-compose.oracle.yml up -d
docker compose -f docker-compose.oracle.yml ps
```

El Backend ejecuta las migraciones pendientes antes de iniciar NestJS. PostgreSQL dispone de un healthcheck y permanece accesible únicamente mediante la red interna de Docker.

El puerto interno del Backend es `3000`. El puerto del host se configura mediante `HOST_PORT`, con valor predeterminado `3000`, restringido a `127.0.0.1`.

El acceso público deberá realizarse mediante HTTPS utilizando Nginx como proxy inverso. Su configuración depende del dominio y de la infraestructura del servidor.

El contenedor Backend se ejecuta como usuario no root (`node`, UID/GID 1000), sin capacidades adicionales y con la opción `no-new-privileges` en producción. Los directorios persistentes de imágenes y logs deben contar con permisos de escritura para dicho usuario.

### HTTPS en producción

El despliegue contempla el uso de HTTPS mediante Nginx como proxy inverso y certificados TLS emitidos por Let’s Encrypt mediante Certbot. El Backend permanece accesible únicamente desde el host de Oracle.

| Componente | Configuración |
|---|---|
| Hostname público | Dominio propio o hostname mediante sslip.io. |
| Puerto HTTP | 80, para validación ACME HTTP-01 y redirección a HTTPS. |
| Puerto HTTPS | 443, para acceso público a la API. |
| Proxy inverso | Nginx. |
| Backend | 127.0.0.1, puerto configurable mediante HOST_PORT (3000 por defecto). |
| PostgreSQL | Puerto 5432, sin exposición pública. |
| Certificados TLS | Let’s Encrypt mediante Certbot. |
| Renovación | Automatizada mediante systemd, con recarga de Nginx. |

Los certificados y sus claves privadas deben conservarse en almacenamiento persistente, con permisos restringidos, sin incorporarlos al repositorio Git ni a la imagen Docker.

La configuración de producción debe verificar la resolución del hostname, la disponibilidad de los puertos 80 y 443, la emisión del certificado, la renovación automatizada mediante Certbot y la vigencia del certificado presentado por Nginx.

El acceso público debe realizarse mediante HTTPS sin advertencias de certificado. En producción se mantiene `COOKIE_SECURE=true` y se configuran `CORS_ORIGINS`, `COOKIE_SAME_SITE` y `TRUST_PROXY` según la infraestructura efectiva.

La URL pública de la API y Swagger se incorporará una vez completado y validado el despliegue en Oracle. El procedimiento de configuración, emisión y renovación de certificados se documentará en la Wiki del proyecto.

## Scripts disponibles

Los siguientes scripts están definidos en `package.json`.

| Comando | Descripción |
|---|---|
| `npm run build` | Compilar TypeScript. |
| `npm run format` | Aplicar Prettier a src. |
| `npm run start` | Iniciar NestJS. |
| `npm run start:dev` | Iniciar con recarga automática. |
| `npm run start:debug` | Iniciar con depuración. |
| `npm run start:prod` | Ejecutar dist/main. |
| `npm run lint` | Validar ESLint sin corrección, máximo cero advertencias. |
| `npm run typeorm` | Ejecutar CLI TypeORM con configuración de src. |
| `npm run migration:generate` | Generar migración desde diferencias de esquema. |
| `npm run migration:show` | Consultar migraciones en desarrollo. |
| `npm run migration:show:prod` | Consultar migraciones compiladas. |
| `npm run migration:run` | Aplicar migraciones pendientes. |
| `npm run migration:run:prod` | Aplicar migraciones compiladas. |
| `npm run migration:revert` | Revertir la última migración. |
| `npm run admin:create` | Crear una cuenta ADMIN desde TypeScript. |
| `npm run admin:create:prod` | Crear una cuenta ADMIN desde JavaScript compilado. |
| `npm run seed:demo` | Cargar datos ficticios desde TypeScript. |
| `npm run seed:demo:prod` | Cargar datos ficticios desde JavaScript compilado. |
| `npm run lint:fix` | Aplicar correcciones ESLint. |

Para generar una migración: `npm run migration:generate -- src/database/migrations/NombreMigracion`. Para ejecutar scripts compilados fuera de Docker, establecer `NODE_ENV=production` y compilar previamente. El seed compilado requiere también los recursos de imágenes en `dist/database/seeds/images` (el Dockerfile los copia expresamente).

No existen scripts Jest ni suites automatizadas `*.spec.ts` en este snapshot; no se documentan comandos de prueba inexistentes.

## Base de datos

PostgreSQL 18.6 y TypeORM. La sincronización automática del esquema está deshabilitada (`synchronize: false`). El modelo consolidado reemplaza las migraciones incrementales de desarrollo por siete migraciones: seis estructurales y una de datos maestros. No ejecutar estas migraciones iniciales sobre una base antigua con las tablas del Hito 3: respaldar y preparar una base nueva o definir un procedimiento explícito de transición. No eliminar volúmenes con datos que deban conservarse.

| Migración | Alcance |
|---|---|

| `1798660211837-CreateUsersAndFiles` | Usuarios, clientes, archivos, sesiones y recuperación de contraseña. |
| `1798660211838-CreateProductCatalog` | Productores, categorías, productos, variantes, detalles, imágenes y sustentabilidad. |
| `1798660211839-CreateCartsAndAddresses` | Direcciones, carritos y líneas. |
| `1798660211840-CreateOrdersAndReturns` | Pedidos, historial, reportes y devoluciones. |
| `1798660211841-CreateCustomerInteractions` | Favoritos, valoraciones, Puntos Verdes y notificaciones. |
| `1798660211842-CreateArticles` | Artículos. |
| `1798660211843-InsertMasterData` | Ocho categorías y once atributos de sustentabilidad. |

Consultar con `npm run migration:show` y aplicar con `npm run migration:run`. Las restricciones CHECK, UNIQUE, claves foráneas e índices especializados (incluido UNIQUE NULLS NOT DISTINCT para variantes) se mantienen mediante las migraciones. No aplicar cambios sugeridos por sincronización automática sin revisar su efecto sobre estas restricciones.

### Aprovisionamiento de administradores

El comando manual `npm run admin:create` requiere migraciones aplicadas y las variables `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12 a 128 caracteres), `ADMIN_FIRST_NAME` y, opcionalmente, `ADMIN_LAST_NAME`. Establecer `ADMIN_PRIVACY_ACCEPTED=true` únicamente tras confirmar la aceptación de la política de privacidad por el titular de la cuenta. El correo se normaliza, la contraseña se almacena con Argon2id y el comando rechaza cuentas existentes sin modificar su rol, contraseña ni estado. No se ejecuta automáticamente al iniciar el Backend y no depende del seed de demostración.

En Oracle, suministrar las variables de forma temporal mediante un mecanismo seguro, sin registrar contraseñas en el historial ni almacenarlas en el archivo de entorno permanente. Con las variables exportadas en la sesión del operador, ejecutar:

```bash
docker compose -f docker-compose.oracle.yml exec -e ADMIN_EMAIL -e ADMIN_PASSWORD -e ADMIN_FIRST_NAME -e ADMIN_LAST_NAME -e ADMIN_PRIVACY_ACCEPTED backend npm run admin:create:prod
```

Eliminar las variables temporales después de ejecutar el comando. El seed de demostración requiere una base sin usuarios, por lo que no debe ejecutarse después de aprovisionar un administrador real. Usar bases separadas para demostración y operación real.

### Datos maestros y seed de demostración

La última migración inserta categorías y etiquetas, sin usuarios ni operaciones comerciales. Categorías: Alimentos, Cuidado Personal, Huerto y Jardinería, Limpieza del Hogar, Aromas y Bienestar, Ropa y Accesorios, Mascotas, Decoración y Artesanías.

El seed independiente se encuentra en `src/database/seeds/seed-demo.ts`. Requiere migraciones aplicadas, ausencia de usuarios, `DEMO_SEED_ENABLED=true` y una contraseña definida mediante `DEMO_USERS_PASSWORD` (mínimo 12 caracteres cuando `NODE_ENV=production`).

```bash
npm run seed:demo
```

En el contenedor, con las variables previamente configuradas:

```bash
docker compose exec backend npm run seed:demo:prod
```

En Oracle, el seed permanece deshabilitado durante la ejecución normal del Backend. Para una carga inicial de demostración, definir previamente `DEMO_USERS_PASSWORD` en el archivo `.env` y ejecutar explícitamente:

```bash
docker compose -f docker-compose.oracle.yml exec -e DEMO_SEED_ENABLED=true backend npm run seed:demo:prod
```

El seed crea un administrador, ocho productores, cinco clientes, catálogo con variantes e imágenes, perfiles, carritos, direcciones, pedidos, historial, favoritos, valoraciones, movimientos de puntos, devoluciones, reportes y artículos de demostración. Los recursos se encuentran en `src/database/seeds/data` e `images`. La carga utiliza Argon2id, una transacción PostgreSQL y un bloqueo advisory transaccional; ante errores intenta eliminar los archivos creados. Ajusta las secuencias de productores y clientes. No es un seed idempotente: rechaza una base con usuarios existentes. Deshabilitarlo después de ejecutarlo y no utilizar los datos ficticios como datos reales de producción. No se incluyen cuentas ni contraseñas en este README.

## Modelo Entidad-Relación

El esquema consolidado contiene 37 tablas: 35 correspondientes al modelo de negocio y dos tablas técnicas de TypeORM (`migrations` y `typeorm_metadata`). Los diagramas representan las claves foráneas efectivas de las migraciones; las tablas repetidas conectan dominios. Los atributos se simplifican a claves y relaciones, y las restricciones compuestas se detallan debajo.

### Identidad y catálogo

```mermaid
erDiagram
    files o|--o{ users : profile_file_id
    users ||--o| customers : user_id
    users ||--o{ password_reset_tokens : user_id
    users ||--o{ user_sessions : user_id
    files o|--o{ categories : image_file_id
    categories o|--o{ producers : category_id
    users ||--o| producers : user_id
    files o|--o{ producers : logo_file_id
    files o|--o{ producers : banner_file_id
    producers ||--o{ products : producer_id
    categories o|--o{ products : category_id
    products ||--o{ product_variants : product_id
    products ||--o| craft_details : product_id
    products ||--o| food_details : product_id
    products ||--o| garden_details : product_id
    products ||--o| home_cleaning_details : product_id
    products ||--o| personal_care_details : product_id
    products ||--o| pet_details : product_id
    producers ||--o{ producer_sustainability_attributes : producer_id
    sustainability_attributes ||--o{ producer_sustainability_attributes : sustainability_attribute_id
    products ||--o{ product_images : product_id
    files ||--o| product_images : file_id
    products ||--o{ product_materials : product_id
    products ||--o{ product_sustainability_attributes : product_id
    sustainability_attributes ||--o{ product_sustainability_attributes : sustainability_attribute_id
    categories {
        int id PK
        uuid image_file_id FK
    }
    craft_details {
        int product_id PK,FK
    }
    customers {
        int id PK
        int user_id FK
    }
    files {
        uuid id PK
    }
    food_details {
        int product_id PK,FK
    }
    garden_details {
        int product_id PK,FK
    }
    home_cleaning_details {
        int product_id PK,FK
    }
    password_reset_tokens {
        uuid id PK
        int user_id FK
    }
    personal_care_details {
        int product_id PK,FK
    }
    pet_details {
        int product_id PK,FK
    }
    producer_sustainability_attributes {
        int producer_id PK,FK
        int sustainability_attribute_id PK,FK
    }
    producers {
        int id PK
        uuid banner_file_id FK
        int category_id FK
        uuid logo_file_id FK
        int user_id FK
    }
    product_images {
        int id PK
        uuid file_id FK
        int product_id FK
    }
    product_materials {
        int id PK
        int product_id FK
    }
    product_sustainability_attributes {
        int product_id PK,FK
        int sustainability_attribute_id PK,FK
    }
    product_variants {
        int id PK
        int product_id FK
    }
    products {
        int id PK
        int category_id FK
        int producer_id FK
    }
    sustainability_attributes {
        int id PK
    }
    user_sessions {
        uuid id PK
        int user_id FK
    }
    users {
        int id PK
        uuid profile_file_id FK
    }
```

### Compras, interacciones y contenidos

```mermaid
erDiagram
    products ||--o| wellness_details : product_id
    customers ||--o{ addresses : customer_id
    customers ||--o| carts : customer_id
    carts ||--o{ cart_items : cart_id
    products ||--o{ cart_items : product_id
    product_variants ||--o{ cart_items : product_variant_id
    customers ||--o{ orders : customer_id
    addresses ||--o{ orders : address_id
    orders ||--o{ returns : order_id
    users o|--o{ returns : processed_by
    files o|--o{ order_items : primary_image_file_id
    orders ||--o{ order_items : order_id
    products ||--o{ order_items : product_id
    product_variants ||--o{ order_items : product_variant_id
    orders ||--o{ order_reports : order_id
    files o|--o| order_reports : evidence_file_id
    users o|--o{ order_reports : resolved_by
    orders ||--o{ order_status_history : order_id
    users ||--o{ order_status_history : changed_by_user_id
    returns ||--o{ return_items : return_id
    order_items ||--o{ return_items : order_item_id
    customers ||--o{ favorites : customer_id
    products ||--o{ favorites : product_id
    customers ||--o{ reviews : customer_id
    products ||--o{ reviews : product_id
    customers ||--o{ green_point_movements : customer_id
    orders o|--o{ green_point_movements : order_id
    returns o|--o{ green_point_movements : return_id
    reviews o|--o{ green_point_movements : review_id
    customers ||--o{ stock_notifications : customer_id
    products ||--o{ stock_notifications : product_id
    product_variants o|--o{ stock_notifications : product_variant_id
    users ||--o{ articles : author_id
    files o|--o{ articles : cover_file_id
    addresses {
        int id PK
        int customer_id FK
    }
    articles {
        int id PK
        int author_id FK
        uuid cover_file_id FK
    }
    cart_items {
        int id PK
        int cart_id FK
        int product_id FK
        int product_variant_id FK
    }
    carts {
        int id PK
        int customer_id FK
    }
    customers {
        int id PK
        int user_id FK
    }
    favorites {
        int customer_id PK,FK
        int product_id PK,FK
    }
    files {
        uuid id PK
    }
    green_point_movements {
        int id PK
        int customer_id FK
        int order_id FK
        int return_id FK
        int review_id FK
    }
    order_items {
        int id PK
        int order_id FK
        uuid primary_image_file_id FK
        int product_id FK
        int product_variant_id FK
    }
    order_reports {
        int id PK
        uuid evidence_file_id FK
        int order_id FK
        int resolved_by FK
    }
    order_status_history {
        int id PK
        int changed_by_user_id FK
        int order_id FK
    }
    orders {
        int id PK
        int address_id FK
        int customer_id FK
    }
    product_variants {
        int id PK
        int product_id FK
    }
    products {
        int id PK
        int category_id FK
        int producer_id FK
    }
    return_items {
        int return_id PK,FK
        int order_item_id PK,FK
    }
    returns {
        int id PK
        int order_id FK
        int processed_by FK
    }
    reviews {
        int id PK
        int customer_id FK
        int product_id FK
    }
    stock_notifications {
        int id PK
        int customer_id FK
        int product_id FK
        int product_variant_id FK
    }
    users {
        int id PK
        uuid profile_file_id FK
    }
    wellness_details {
        int product_id PK,FK
    }
```

Las claves foráneas de variantes en `cart_items`, `order_items` y `stock_notifications` utilizan conjuntamente `product_variant_id` y `product_id`. Los detalles especializados y las tablas de asociación utilizan las claves primarias y restricciones de sus migraciones. La categoría de un producto puede ser nula durante el borrador. No existe una tabla de detalles de ropa: talla y color se representan en variantes. Las imágenes de perfil de productores se relacionan con `users.profile_file_id`; el logotipo y banner se relacionan con `producers`.

## Ejecución con Docker

El Dockerfile construye con Node.js 22 Alpine en dos etapas y ejecuta la API compilada con dependencias de producción. Su comando de inicio aplica `migration:run:prod` antes de arrancar NestJS.

```bash
docker compose up -d db-postgres
docker compose exec db-postgres pg_isready
docker compose up -d --build backend
docker compose ps
docker compose logs -f backend
```

El Compose local utiliza `db-postgres` y `backend`; PostgreSQL publica el puerto configurado solamente en localhost y la API publica 3000. Se recomienda confirmar la disponibilidad de PostgreSQL antes de iniciar el Backend porque el Compose local no define una espera por healthcheck. Los datos se conservan en el volumen de PostgreSQL; `./ARCHIVOS` y `./logs` se montan en `/app/ARCHIVOS` y `/app/logs`. Para detener: `docker compose down` (sin `-v` para conservar datos).

## Swagger / OpenAPI

- Swagger UI: http://localhost:3000/api
- OpenAPI JSON: http://localhost:3000/api-json

No existe un prefijo global `/api` en las rutas de negocio. Swagger documenta DTO, parámetros, respuestas y mecanismos Cookie/Bearer. La URL base de integración será la del entorno correspondiente.

## Autenticación Web y Mobile

La API utiliza JWT como mecanismo de autenticación, diferenciando su transporte según la plataforma cliente.

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/auth/login/web` | Crea una sesión WEB, entrega el JWT mediante una cookie HttpOnly y devuelve los datos del usuario. |
| POST | `/auth/login/mobile` | Crea una sesión MOBILE y devuelve el JWT y los datos del usuario en formato JSON. |
| POST | `/auth/logout` | Revoca la sesión autenticada actual y elimina la cookie de autenticación. Admite cookie o Bearer Token. |

Ambos endpoints de inicio de sesión responden HTTP 200 cuando las credenciales son válidas, HTTP 400 cuando los datos no cumplen las validaciones, HTTP 401 cuando las credenciales son incorrectas o la cuenta está desactivada y HTTP 429 cuando se supera el límite de solicitudes.



### Integración Web

- Cookie de autenticación denominada `access_token`.
- Atributos HttpOnly, Secure configurable y SameSite configurable.
- Duración de la cookie sincronizada con la expiración del JWT, configurable mediante `JWT_EXPIRES_IN`.
- Las solicitudes mediante Fetch deben utilizar `credentials: 'include'`.
- Las solicitudes mediante Axios deben utilizar `withCredentials: true`.
- El JWT no se devuelve en el cuerpo JSON del login Web.

### Integración Mobile

- El JWT se entrega mediante la propiedad `access_token`.
- Las solicitudes protegidas deben incorporar el encabezado `Authorization: Bearer <token>`.
- El token debe almacenarse de manera segura en el dispositivo.

### Seguridad

- Validación de firma y expiración del JWT.
- Validación del estado activo del usuario.
- Validación de la existencia, pertenencia, vigencia y revocación de la sesión asociada al JWT.
- Autorización mediante roles y propiedad de recursos.
- CORS con orígenes explícitamente autorizados.
- Protección CSRF mediante validación del encabezado Origin en solicitudes no seguras con cookies y en el login Web. El logout Mobile mediante Bearer Token no requiere Origin cuando no existe una cookie de autenticación.
- Respuesta HTTP 403 cuando el origen requerido es inexistente o no está autorizado.
- Documentación Swagger con Cookie y Bearer como mecanismos alternativos.
- Longitud máxima de 255 caracteres para el correo electrónico y 128 caracteres para la contraseña en el login.
- Limitación de solicitudes de autenticación mediante `@nestjs/throttler`.
- Deshabilitación del encabezado `X-Powered-By`.
- Configuración explícita de proxies confiables mediante `TRUST_PROXY`.

El cierre de sesión requiere autenticación, responde HTTP 200 y revoca inmediatamente la sesión actual. Los JWT asociados a sesiones revocadas son rechazados con HTTP 401.

### Gestión de sesiones de autenticación

El Backend mantiene sesiones persistentes mediante la entidad `UserSessionEntity` y la tabla `user_sessions`.

- Cada inicio de sesión exitoso crea una sesión independiente de tipo WEB o MOBILE.
- El JWT incorpora el identificador de sesión (`sid`), además del identificador del usuario (`sub`), rol, fecha de emisión y expiración.
- La fecha de expiración de la sesión coincide con la expiración del JWT.
- El campo `last_login_at` de la tabla `users` registra el último inicio de sesión exitoso.
- El campo `password_changed_at` registra la fecha del último cambio de contraseña.
- El cambio de contraseña revoca todas las sesiones anteriores del usuario.
- La estrategia JWT compara la fecha de emisión (`iat`) con la fecha del último cambio de contraseña, utilizando precisión de segundos.
- La estrategia JWT verifica que el usuario esté activo y que su sesión exista, le pertenezca y no esté revocada ni expirada.
- El logout revoca únicamente la sesión utilizada, sin afectar las demás sesiones del usuario.
- La desactivación de clientes y productores revoca todas sus sesiones mediante una transacción TypeORM.
- La reactivación de una cuenta no recupera las sesiones anteriormente revocadas.
- Los JWT emitidos sin `sid` son rechazados con HTTP 401.

La autenticación Web utiliza cookies HttpOnly con atributos Secure y SameSite configurables. Mobile utiliza el encabezado Authorization con Bearer Token.

La implementación actual no incorpora Refresh Tokens ni almacena el JWT completo en PostgreSQL.

### Cambio seguro de contraseña

La actualización de contraseña se encuentra separada de la actualización general del perfil.

| Método | Endpoint | Rol |
|---|---|---|
| PATCH | `/customers/:customerId/password` | CUSTOMER |
| PATCH | `/producers/:producerId/password` | PRODUCER |

Ambos endpoints requieren autenticación y validación de propiedad del recurso.

El cuerpo de la solicitud contiene las propiedades `currentPassword` y `newPassword`.

La contraseña actual admite un máximo de 128 caracteres. La nueva contraseña debe contener entre 8 y 128 caracteres.

| Código HTTP | Descripción |
|---|---|
| 204 | Contraseña actualizada correctamente. |
| 400 | Datos inválidos o contraseña actual incorrecta. |
| 401 | Usuario no autenticado o sesión inválida. |
| 403 | Rol incorrecto, recurso ajeno u origen no autorizado. |
| 404 | Cliente o productor no encontrado. |

El servicio de autenticación verifica la contraseña actual mediante Argon2, genera un nuevo hash Argon2id y actualiza el campo `password_changed_at`.

La actualización de credenciales y la revocación de todas las sesiones se realizan dentro de una misma transacción TypeORM, utilizando un bloqueo pesimista sobre el usuario.

La estrategia JWT compara la fecha de emisión (`iat`) con la fecha del último cambio de contraseña, utilizando precisión de segundos y validando la sesión persistente.

Después de un cambio exitoso, Web y Mobile deben solicitar nuevamente la autenticación del usuario.

Los DTO de actualización de perfiles no admiten la propiedad `password`.

### Limitación de solicitudes de autenticación

Se utiliza `@nestjs/throttler` para limitar las solicitudes a los endpoints de inicio de sesión.

| Endpoint | Límite | Ventana |
|---|---|---|
| `/auth/login/web` | 5 solicitudes por IP | 60 segundos |
| `/auth/login/mobile` | 5 solicitudes por IP | 60 segundos |

Al superar el límite, la API responde HTTP 429 e incorpora el encabezado `Retry-After`.

Los contadores son independientes por endpoint y se mantienen en memoria. Se reinician al reiniciar la aplicación y no se comparten entre distintas instancias del Backend.

También se aplica throttling en autenticación Google y recuperación/restablecimiento de contraseña.

### Configuración local

```dotenv
CORS_ORIGINS=http://localhost:5173,http://localhost:3001,http://localhost:3000
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
JWT_EXPIRES_IN=1h

```

### Configuración de producción

En producción se debe habilitar HTTPS y configurar `COOKIE_SECURE=true`.

Los orígenes autorizados y la política SameSite deben establecerse de acuerdo con los dominios definitivos de Frontend y Backend.

Se recomienda utilizar dominios pertenecientes al mismo sitio para evitar restricciones de cookies de terceros.

#### Proxies confiables

La variable de entorno `TRUST_PROXY` permite configurar las direcciones IP o subredes CIDR de proxies confiables, separadas por comas.

Su valor predeterminado es vacío, por lo que Express no confía en proxies.

En producción se debe configurar exclusivamente la dirección o subred necesaria del proxy confiable.

El puerto del Backend debe mantenerse restringido y Nginx debe gestionar correctamente las cabeceras reenviadas.

La configuración efectiva de `TRUST_PROXY` queda pendiente de validación durante el despliegue final en Oracle.

### Autenticación con Google

La API incorpora el método directo de autenticación mediante Google Identity Services y la biblioteca `google-auth-library`.

El Backend verifica el ID Token mediante `OAuth2Client.verifyIdToken()`, comprobando su firma, vigencia, audiencia e identidad. Posteriormente, emite su propio JWT y registra una sesión persistente.

La autenticación con Google está disponible exclusivamente para usuarios con rol CUSTOMER.

#### Endpoints

| Método | Endpoint | Respuesta exitosa |
| --- | --- | --- |
| POST | `/auth/google/web` | HTTP 200, datos del usuario y cookie HttpOnly. |
| POST | `/auth/google/mobile` | HTTP 200, access_token y datos del usuario. |

Ambos endpoints reciben `GoogleLoginDto`:

- `idToken`: ID Token emitido por Google, obligatorio, máximo 8192 caracteres.
- `privacyAccepted`: valor booleano, obligatorio para registrar una cuenta nueva y opcional para usuarios existentes.

Los contratos de respuesta reutilizan `LoginWebResponseDto` y `LoginMobileResponseDto`.

#### Registro y reglas de negocio

- La identidad de Google se identifica mediante el atributo `sub`.
- El correo electrónico debe estar verificado por Google.
- Los usuarios nuevos deben aceptar la política de privacidad.
- El registro crea el usuario, cliente, carrito y movimiento de bienvenida de 80 Puntos Verdes dentro de una transacción TypeORM.
- El registro tradicional y el registro mediante Google reutilizan la función `createCustomerAccount()`.
- Los inicios de sesión posteriores no duplican registros ni beneficios.
- No se vinculan automáticamente cuentas existentes por coincidencia de correo electrónico.
- Los usuarios desactivados no pueden autenticarse mediante Google.
- Las cuentas exclusivamente Google no requieren contraseña local.

#### Configuración de Google Cloud

Las audiencias de Google se configuran por ambiente.

| Variable | Descripción |
| --- | --- |
| `GOOGLE_WEB_CLIENT_ID` | Client ID autorizado para verificar los ID Tokens de Web. |
| `GOOGLE_MOBILE_CLIENT_IDS` | Audiencias autorizadas para Mobile, separadas por comas. |

El método directo no requiere almacenar el Client Secret de Google.

En desarrollo, autorizar los orígenes reales del cliente Web en Google Cloud.

Frontend debe obtener el ID Token mediante Google Identity Services y enviarlo al endpoint Web utilizando `credentials: include`.

Mobile debe obtener el ID Token mediante su SDK de Google y enviarlo al endpoint Mobile. El JWT devuelto por BuenOrigen se utiliza mediante el encabezado Authorization con Bearer Token.

La configuración OAuth definitiva de Mobile requiere coordinar los identificadores de aplicación, certificados de firma y audiencias correspondientes. La configuración de producción Web requiere autorizar el origen definitivo de Frontend.

#### Seguridad y respuestas HTTP

| Código HTTP | Descripción |
| --- | --- |
| 200 | Registro o autenticación exitosa. |
| 400 | Datos inválidos o política de privacidad no aceptada. |
| 401 | Identidad inválida, audiencia incorrecta o cuenta no autorizada. |
| 403 | Origen de solicitud no autorizado. |
| 409 | Conflicto con una cuenta existente. |
| 429 | Límite de solicitudes excedido. |
| 503 | Autenticación Google no configurada. |

Los endpoints aplican un límite independiente de cinco solicitudes por minuto por IP. La autenticación Web mantiene la protección CSRF mediante validación del encabezado Origin.

La emisión de JWT y la gestión de sesiones son compartidas con la autenticación tradicional. Pino excluye los cuerpos de solicitudes HTTP e incorpora el campo `idToken` entre los datos sensibles.

### Recuperación de contraseña

La API incorpora recuperación de contraseña mediante correo electrónico utilizando Nodemailer y un servidor SMTP configurable.

| Método | Endpoint | Respuesta |
| --- | --- | --- |
| POST | `/auth/forgot-password` | HTTP 200 con mensaje genérico. |
| POST | `/auth/reset-password` | HTTP 204 sin contenido. |

Ambos endpoints son compartidos por Web y Mobile.

El DTO `ForgotPasswordDto` recibe el correo electrónico. El DTO `ResetPasswordDto` recibe el token de recuperación y `newPassword`.

#### Seguridad

- Tokens aleatorios de 256 bits generados mediante `crypto.randomBytes()`.
- Persistencia exclusiva del hash SHA-256 del token.
- Vigencia de 15 minutos y uso único.
- Invalidación de enlaces anteriores al solicitar un nuevo correo.
- Invalidación de enlaces al cambiar la contraseña mediante el mecanismo autenticado.
- Validación de identidad, estado activo y correo asociado.
- Actualización de contraseña mediante Argon2id.
- Revocación transaccional de todas las sesiones anteriores.
- Bloqueo pesimista para proteger la consistencia de los cambios.
- Respuestas genéricas para cuentas inexistentes o no habilitadas.
- Las cuentas exclusivamente Google conservan su mecanismo de autenticación.
- Throttling de tres solicitudes de recuperación y cinco de restablecimiento por minuto e IP.

#### Configuración

| Variable | Descripción |
| --- | --- |
| `SMTP_HOST` | Servidor SMTP. |
| `SMTP_PORT` | Puerto SMTP. |
| `SMTP_SECURE` | Conexión TLS directa. |
| `SMTP_USER` | Usuario SMTP. |
| `SMTP_PASSWORD` | Credencial SMTP. |
| `SMTP_FROM` | Remitente. |
| `PASSWORD_RESET_URL` | URL de la pantalla de recuperación. |

El módulo MailModule permite reutilizar MailService en otras funcionalidades.

### Etiquetas de sustentabilidad

La API incorpora un catálogo de etiquetas agrupadas en tres clasificaciones: ambientales, composición y éticos.

| Clasificación | Etiquetas |
| --- | --- |
| Ambientales | Reciclado, Reutilizable, Orgánico, Compostable y Biodegradable. |
| Composición | Libre de plástico, Ingredientes Naturales y Envase Reciclable. |
| Éticos | Vegano, Cruelty-Free y Comercio Justo. |

El endpoint público `GET /products/sustainability-attributes` permite consultar las etiquetas activas agrupadas por clasificación.

Los listados y detalles de productos incluyen `sustainabilityAttributes`. También se mantiene el endpoint de huella verde y el filtro por `sustainabilityAttributeIds`, que exige la coincidencia de todos los atributos seleccionados.

La creación y actualización de productos permite asignar identificadores de etiquetas activas mediante los DTO existentes.

La consulta de etiquetas se realiza por conjuntos de productos, evitando consultas individuales por cada elemento del catálogo.

### Materiales y proceso de elaboración

Los productores pueden registrar los materiales utilizados y una descripción del proceso de elaboración mediante los endpoints existentes de creación y actualización de productos.

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `materials` | `string[]` | Lista ordenada de hasta 30 materiales, con un máximo de 150 caracteres por elemento. |
| `productionProcess` | `string \| null` | Descripción del proceso de elaboración, con un máximo de 5000 caracteres. |

Ambos campos son opcionales. No se permiten materiales duplicados ni valores compuestos exclusivamente por espacios.

En las actualizaciones parciales, omitir un campo conserva su valor. Enviar un arreglo vacío elimina los materiales y enviar `null` elimina la descripción del proceso de elaboración.

La información está disponible en:

- `GET /products/:productId`.
- `GET /products/:productId/green-footprint`.
- `GET /producers/:producerId/products/:productId`.

## Fortalecimiento de seguridad

La implementación incorpora validación de entradas, autenticación y autorización, controles de sesiones, throttling, protección CSRF, tratamiento restrictivo de errores, acceso controlado a archivos y logging sin cuerpos sensibles. Para revisar dependencias utilizar `npm audit` y `npm audit --omit=dev`. No se afirma un resultado de auditoría para esta revisión estática; evitar `npm audit fix --force` sin evaluar compatibilidad.

## Logging y trazabilidad

El Backend utiliza Pino como mecanismo de logging estructurado, integrado con NestJS mediante nestjs-pino y pino-http.

### Características

- Registro automático de entrada y salida de peticiones HTTP.
- Identificador x-request-id para correlacionar los eventos de una misma petición.
- Reutilización de identificadores recibidos cuando presentan un formato válido.
- Generación automática de UUID cuando el identificador no existe o es inválido.
- Registro del método HTTP, ruta, código de respuesta y tiempo de procesamiento.
- Niveles INFO, WARN y ERROR.
- Salida legible en desarrollo mediante pino-pretty.
- Salida JSON estructurada en producción.
- Almacenamiento de registros mediante pino-roll.
- Rotación diaria y por tamaño de 10 MB.
- Exclusión de cuerpos de peticiones, encabezados sensibles y parámetros de consulta.
- Serialización restrictiva de excepciones para evitar la exposición de información sensible.

### Variables de entorno

| Variable | Valor predeterminado | Descripción |
| --- | --- | --- |
| LOG_LEVEL | info | Nivel de logging de la aplicación. |
| LOG_DIR | ./logs | Directorio de almacenamiento de los registros. |

### Persistencia en Docker

Los archivos de logging se almacenan en /app/logs dentro del contenedor, utilizando un volumen persistente asociado al almacenamiento del host.

En el ambiente local se utiliza `./logs`. En Oracle, el directorio persistente se configura mediante `LOGS_DIR`, con valor predeterminado `/home/bootcamp/storage/ecotienda-logs`. El almacenamiento de imágenes se configura mediante `STORAGE_DIR`, con valor predeterminado `/home/bootcamp/storage/ecotienda`.

Los archivos de logging se excluyen del repositorio Git y del contexto de construcción de la imagen Docker.

## Ciclo de vida y publicación de productos

Los productores pueden administrar el ciclo de vida de sus propios productos.

### Estados y transiciones

| Estado | Descripción | Transiciones permitidas |
|---|---|---|
| DRAFT | Borrador incompleto. | PUBLISHED |
| PUBLISHED | Visible en el catálogo público si el productor está habilitado. | UNPUBLISHED, ARCHIVED |
| UNPUBLISHED | Retirado temporalmente del catálogo. | PUBLISHED, ARCHIVED |
| ARCHIVED | Producto archivado. | UNPUBLISHED, PUBLISHED |

Se permite conservar el mismo estado durante una actualización.

La eliminación lógica se representa mediante deleted_at y conserva las relaciones históricas. Los productos eliminados no pueden editarse ni republicarse.

### Servicios de administración

| Método | Endpoint | Funcionalidad |
|---|---|---|
| POST | /producers/:producerId/products | Crear borrador o publicar. |
| GET | /producers/:producerId/products/manage | Listar y filtrar productos propios por estado. |
| GET | /producers/:producerId/products/:productId | Detalle administrativo y vista previa. |
| PATCH | /producers/:producerId/products/:productId | Editar y modificar estado. |
| DELETE | /producers/:producerId/products/:productId | Eliminación lógica. |

Los servicios requieren autenticación, rol PRODUCER y propiedad del recurso.

### Borradores

Un borrador puede crearse enviando únicamente el cuerpo `{"publicationStatus":"DRAFT"}`.

Los campos omitidos se representan mediante valores nulos, sin introducir datos ficticios. Si no se especifica el estado inicial, se utiliza PUBLISHED.

Para publicar se requiere categoría, nombre, descripción, precio positivo, CO2 evitado no negativo y al menos una variante activa. Se permite publicar productos agotados.

La categoría solo puede cambiarse durante el estado DRAFT. Los atributos especializados anteriores se eliminan dentro de la misma transacción cuando cambia la categoría.

### Imágenes

La API entrega las URL relativas de las imágenes junto con sus identificadores UUID.

| Endpoint | Descripción |
| --- | --- |
| GET /files/:fileId | Metadatos de una imagen pública. |
| GET /files/:fileId/content | Contenido de una imagen pública autorizada. |
| GET /files/:fileId/private | Contenido privado sujeto a autenticación y autorización. |

Los productos, categorías, productores, artículos, favoritos, carrito y checkout incluyen las URL correspondientes en sus respuestas.

Las imágenes privadas de perfiles, productos administrados, pedidos históricos y reportes conservan sus controles de acceso.

Las rutas estáticas /public/ dejan de estar disponibles. El acceso se realiza mediante los endpoints de archivos.

Las operaciones de carga utilizan el decorador ImageUpload y el pipe ImageFilePipe, con formatos JPEG, PNG y WebP y un límite de 5 MiB por archivo.

### Estadísticas

El servicio de estadísticas del productor incorpora los indicadores totalProducts, publishedProducts, unpublishedProducts, draftProducts, archivedProducts y outOfStockProducts.

Los productos eliminados lógicamente no se incluyen en los indicadores del catálogo.

## Variantes de productos y gestión de inventario

Los productos pueden incorporar variantes de talla y color con existencias independientes.

### Reglas de negocio

- Cada producto publicado requiere al menos una variante activa.
- Los productos sin opciones utilizan una variante predeterminada con talla y color nulos.
- Los borradores pueden existir sin variantes.
- Se permiten hasta 100 variantes por producto.
- El stock total corresponde a la suma del stock de las variantes activas.
- El stock individual y el stock total de variantes activas admiten un máximo de 2147483647 unidades.
- Las reposiciones que superen estos límites se rechazan con HTTP 409 y revierten la transacción.
- Las variantes agotadas permanecen visibles.
- Las variantes desactivadas se excluyen del detalle público.
- No se permiten combinaciones duplicadas de talla y color.
- Las variantes utilizadas en carritos o pedidos no pueden modificar su talla o color.
- Los precios, ofertas e imágenes se mantienen a nivel de producto.

### Administración de variantes

| Método | Endpoint | Funcionalidad |
|---|---|---|
| POST | /producers/:producerId/products | Crear productos con variantes. |
| PATCH | /producers/:producerId/products/:productId | Crear, editar, activar o desactivar variantes. |
| GET | /producers/:producerId/products/:productId | Consultar todas las variantes propias. |
| GET | /products/:productId | Consultar variantes activas. |

Los DTO de creación y actualización incorporan el arreglo variants.

En una actualización, incluir el id de una variante permite modificarla. Omitirlo permite crear una nueva. Las variantes no incluidas conservan sus valores.

El campo stock se mantiene como alternativa para productos con una única variante predeterminada. No se permite enviar stock y variants simultáneamente.

Los filtros productSize y color consultan las variantes activas. Cuando se combinan, ambos atributos deben coincidir en una misma variante.

### Integración Web y Mobile

| Método | Endpoint | Cambio |
|---|---|---|
| POST | /customers/:customerId/cart/items | Incorpora variantId. |
| PATCH | /customers/:customerId/cart/items/:itemId | Modifica cantidad o variante. |
| DELETE | /customers/:customerId/cart/items/:itemId | Elimina una línea específica. |

Cuando existen múltiples variantes activas, el cliente debe seleccionar variantId. Si existe una única variante activa, la selección puede realizarse automáticamente.

El carrito incorpora itemId, variantId, size y color, además del stock de la variante seleccionada.

El límite de compra es de tres unidades por línea de variante.

totalProducts representa productos diferentes y totalItems representa unidades totales.

### Checkout, pedidos y devoluciones

- El checkout valida y descuenta existencias por variante dentro de una transacción.
- Los bloqueos pesimistas protegen las operaciones concurrentes de inventario.
- Los pedidos conservan la variante, talla y color adquiridos.
- Las cancelaciones restituyen existencias a las variantes originales.
- Las devoluciones permiten reponer exclusivamente las unidades autorizadas.
- La reposición no reactiva variantes deshabilitadas.

## Notificaciones de reposición de stock

Permiten a los clientes autenticados solicitar avisos por correo electrónico cuando un producto o una variante agotada recupera su disponibilidad.

### Endpoints

| Método | Endpoint | Descripción |
| --- | --- | --- |
| POST | /customers/:customerId/stock-notifications | Registrar una solicitud |
| GET | /customers/:customerId/stock-notifications | Consultar solicitudes propias |
| DELETE | /customers/:customerId/stock-notifications/:notificationId | Cancelar una solicitud pendiente |

### Reglas de negocio

- Acceso exclusivo para clientes autenticados y propietarios de las solicitudes.
- Utilización del correo vigente registrado en la cuenta del cliente.
- Suscripciones por producto completo o variante específica.
- Prevención de solicitudes pendientes duplicadas para un mismo alcance.
- Notificación por variante agotada, aunque existan otras tallas o colores disponibles.
- Protección de la identidad de las variantes con solicitudes pendientes.
- Conservación del historial mediante los estados PENDING, NOTIFIED y CANCELLED.
- Exclusión de productos no publicados, eliminados, productores inactivos y variantes desactivadas.

### Integración con inventario

El procesamiento se activa después de confirmar las transacciones de actualización de productos, cancelación de pedidos y devoluciones completadas con reposición de existencias.

Se reutiliza MailService y Nodemailer, implementados para la recuperación de contraseña. Mailpit se utiliza exclusivamente como herramienta complementaria de pruebas locales.

### Consideraciones técnicas y limitaciones

- El envío de correos se realiza después del COMMIT de inventario, sin condicionar la respuesta de las operaciones comerciales.
- Los errores SMTP conservan las solicitudes pendientes para su recuperación posterior.
- El procesamiento periódico se ejecuta cada 60 segundos, seleccionando hasta 100 solicitudes por ejecución.
- Se utilizan bloqueos pesimistas y SKIP LOCKED para reducir el riesgo de envíos concurrentes duplicados.
- SMTP no garantiza una entrega exactamente una vez ante fallos entre la aceptación del mensaje y la persistencia del estado.
- NOTIFIED representa la aceptación del envío por SMTP, no la confirmación de recepción o lectura.
- Las notificaciones no reservan existencias.
- No se incorpora una cola distribuida, contador persistente de intentos ni reintentos exponenciales.
- Los fallos reiterados pueden retrasar el procesamiento de otras solicitudes.
- Se comprueba la disponibilidad efectiva del producto o variante, sin almacenar cada transición histórica del inventario.
- El proveedor SMTP es configurable mediante variables de entorno, sin modificar la lógica de negocio.
- La entrega mediante SMTP de producción debe validarse durante el despliegue final.

## Métodos de pago y confirmación del checkout

El checkout admite exclusivamente los métodos de pago simulados
`WEBPAY` y `PAYPAL`, sin integración con pasarelas externas.

### Reglas de negocio

- La modalidad de entrega es `HOME_DELIVERY`.
- La dirección de despacho es obligatoria.
- El costo de despacho es de $2.990.
- Los Puntos Verdes permiten descontar hasta el 20% del subtotal
  después de ofertas, sujeto al saldo disponible.
- Los Puntos Verdes no constituyen un método de pago independiente.
- El pedido puede contener productos de diferentes productores.
- La confirmación registra un identificador único del pedido.

### Desglose de precios

| Atributo | Descripción |
|---|---|
| `originalUnitPrice` | Precio unitario anterior a las ofertas. |
| `unitPrice` | Precio unitario efectivo de compra. |
| `originalSubtotal` | Subtotal anterior a las ofertas. |
| `productDiscount` | Descuento comercial por ofertas. |
| `subtotal` | Subtotal después de ofertas. |
| `greenPointsRedeemed` | Descuento por canje de Puntos Verdes. |
| `shippingCost` | Costo de despacho. |
| `total` | Importe definitivo de la compra. |

Los precios se almacenan al confirmar el pedido, conservando
su información histórica ante modificaciones del catálogo.

### Operaciones

- `GET /customers/:customerId/checkout/preview`
- `POST /customers/:customerId/checkout`

La confirmación valida nuevamente los importes y registra la
compra mediante una transacción.

## Gestión de pedidos, preparación y despacho

Los pedidos pueden contener productos de diferentes productores.
El administrador gestiona su preparación, despacho y entrega de forma centralizada.

### Estados del pedido

| Estado | Descripción |
|---|---|
| CONFIRMED | Recibido. |
| PREPARING | En preparación. |
| READY_TO_SHIP | Listo para despacho. |
| SHIPPED | Despachado. |
| DELIVERED | Entregado. |
| CANCELLED | Cancelado. |

Las transiciones son validadas por Backend y registradas
transaccionalmente en order_status_history.

### Registro de despacho

El administrador utiliza PATCH /orders/:orderId/status.
Para solicitar SHIPPED debe proporcionar shippingCarrier
y trackingNumber.

La fecha de despacho es generada por Backend.

### Historial de compras

El detalle conserva los precios, descuentos, categoría,
atributos especializados e imagen principal correspondientes
al momento de la compra.

El cliente puede consultar el seguimiento de sus pedidos.
La respuesta administrativa incluye además los responsables
de los cambios de estado.

### Imágenes históricas

Las imágenes asociadas a compras se conservan aunque sean
retiradas del catálogo. Su acceso privado requiere autenticación
y autorización sobre la compra o venta correspondiente.

### Reglas de negocio

- Los productores solo consultan sus propias ventas.
- La preparación y el despacho corresponden al administrador.
- No se permiten transiciones arbitrarias de estado.
- Los Puntos Verdes se acreditan al confirmar la entrega.
- La cancelación restituye el inventario y los puntos canjeados.
- Los pagos, reembolsos y despachos son simulados.

El esquema consolidado incorpora historial de estados y atributos históricos de compra.

## Reportes de problemas asociados a pedidos

Los clientes pueden reportar problemas relacionados con sus
propios pedidos, indicando un motivo, una descripción opcional
y una fotografía opcional como evidencia.

### Motivos

- ORDER_NOT_RECEIVED: Mi pedido no ha llegado.
- DAMAGED_PRODUCT: Recibí un producto dañado.
- RETURN_REQUEST: Necesito hacer una devolución.
- OTHER: Otro problema.

### Estados

- OPEN: Reporte recibido.
- IN_REVIEW: En revisión.
- RESOLVED: Resuelto.

### Endpoints

| Método | Endpoint | Rol |
|---|---|---|
| POST | /customers/:customerId/orders/:orderId/reports | CUSTOMER |
| GET | /customers/:customerId/orders/:orderId/reports | CUSTOMER |
| GET | /order-reports | ADMIN |
| GET | /order-reports/:reportId | ADMIN |
| PATCH | /order-reports/:reportId/status | ADMIN |

La creación utiliza multipart/form-data con los campos reason,
description y file. Solo reason es obligatorio.

### Evidencias y seguridad

- Formatos permitidos: JPEG, PNG y WebP.
- Tamaño máximo: 5 MB.
- Validación del tipo de archivo.
- Almacenamiento privado en el dominio reportes.
- Acceso mediante GET /files/:fileId/private.
- Acceso exclusivo para el cliente propietario y administradores.
- Las notas administrativas no se exponen al cliente.

### Reglas de negocio

La gestión de reportes es independiente de los pedidos y
devoluciones. Resolver un reporte no genera automáticamente
reembolsos, devoluciones ni modificaciones de stock o puntos.

El administrador gestiona las transiciones de estado y se
registra el usuario responsable y la fecha de resolución.

## Validaciones y manejo de errores

### Validación de entradas

- Identificadores enteros positivos entre 1 y 2147483647.
- Validación estricta de identificadores en parámetros de ruta.
- Límites numéricos en DTO y arreglos de identificadores.
- Validación de propiedades permitidas mediante ValidationPipe.
- Paginación desde la página 0, con un máximo de 100 registros.
- Ordenamiento mediante campos explícitamente permitidos.

### Manejo centralizado de excepciones

GlobalExceptionFilter centraliza las excepciones de dominio,
validación, autenticación, autorización y base de datos.

Las respuestas de error utilizan ErrorResponseDto:

| Campo | Descripción |
|---|---|
| statusCode | Código de estado HTTP. |
| message | Mensaje o arreglo de mensajes de error. |
| error | Descripción del estado HTTP. |
| requestId | Identificador de la solicitud. |
| timestamp | Fecha y hora del error en formato ISO 8601. |
| path | Ruta solicitada, sin parámetros de consulta. |

El identificador requestId permite correlacionar los errores
con los registros de Pino y se entrega también mediante
el encabezado x-request-id, expuesto a través de CORS.

Los errores internos no exponen consultas SQL, credenciales
ni detalles de implementación.

### Semántica HTTP

- 400: solicitud o datos inválidos.
- 401: autenticación requerida o inválida.
- 403: acceso no autorizado.
- 404: recurso no encontrado.
- 409: conflicto con el estado actual del recurso.
- 413: archivo demasiado grande.
- 429: límite de solicitudes excedido.
- 500: error interno del servidor.

Las operaciones DELETE de carrito, favoritos, direcciones,
productos, imágenes y notificaciones de stock devuelven
HTTP 204 No Content cuando son exitosas.

## Directorio y perfiles públicos de productores

El directorio permite consultar los emprendimientos activos y filtrarlos por su
categoría principal. Cada productor dispone de un perfil público con información
comercial, fotografía, logotipo, banner, historia, características de
sustentabilidad, redes sociales, video de presentación y productos destacados.

### Endpoints

| Método | Endpoint | Acceso |
| --- | --- | --- |
| GET | `/producers` | Público |
| GET | `/producers?categoryId=3` | Público |
| GET | `/producers/:producerId` | Público |
| GET | `/producers/sustainability-attributes` | Público |
| GET | `/producers/:producerId/products?featured=true` | Público |
| PATCH | `/producers/:producerId/profile` | Productor propietario |
| PATCH | `/producers/:producerId/products/:productId` | Productor propietario |

### Información del emprendimiento

Se incorporan los campos categoryId, shortDescription, instagramUrl,
facebookUrl, videoUrl y videoDescription. Las características de sustentabilidad
se asignan mediante sustainabilityAttributeIds.

Las respuestas públicas incluyen la información comercial y excluyen el correo,
teléfono y otros datos privados de la cuenta.

### Productos destacados

Cada productor administra los productos destacados de su emprendimiento mediante
el campo booleano isFeatured, utilizando los endpoints existentes de creación
y actualización de productos.

La consulta pública admite el parámetro featured. Los productos no publicados,
eliminados o pertenecientes a productores inactivos no se muestran públicamente.

### Sustentabilidad

El catálogo incorpora el atributo scope para distinguir el ámbito de aplicación:

- PRODUCT: atributos exclusivos de productos.
- PRODUCER: atributos exclusivos de emprendimientos.
- BOTH: atributos aplicables a ambos.

La tabla producer_sustainability_attributes establece una relación de muchos
a muchos entre productores y atributos de sustentabilidad.

### Fotografías de perfil

Las fotografías de productores activos pueden consultarse mediante
`GET /files/:fileId/content`. Las fotografías de clientes mantienen su acceso
privado y requieren autenticación y autorización.

## Gestión administrativa de productores

Los administradores pueden registrar, consultar, editar, habilitar,
deshabilitar y eliminar lógicamente las cuentas de productores.

### Endpoints administrativos

| Método | Endpoint | Descripción |
| --- | --- | --- |
| POST | `/producers` | Registrar productor. |
| GET | `/producers/manage` | Listado administrativo paginado. |
| GET | `/producers/manage/statistics` | Estadísticas generales. |
| GET | `/producers/:producerId/manage` | Detalle administrativo. |
| PATCH | `/producers/:producerId/manage` | Editar información personal y comercial. |
| PATCH | `/producers/:producerId/status` | Habilitar o deshabilitar. |
| DELETE | `/producers/:producerId` | Eliminar lógicamente. |

Todos estos endpoints requieren autenticación y rol ADMIN.

### Listado y detalle administrativo

El listado admite búsqueda por nombre, apellido, emprendimiento, correo
electrónico y código del productor, además de filtros por categoría y estado.

El código producerCode se genera a partir del identificador del productor,
utilizando el formato PRO-001.

El detalle incorpora lastLoginAt, activeSessions, publishedProducts y
pendingOrders. Los indicadores se calculan utilizando la información
persistida en PostgreSQL.

### Edición administrativa

El administrador puede modificar firstName, lastName, email, phone,
businessName y categoryId. El cambio de correo electrónico revoca las
sesiones existentes.

### Eliminación lógica

La eliminación registra deletedAt, desactiva la cuenta y revoca sus sesiones
dentro de una transacción. Se conservan los productos, pedidos y demás
relaciones históricas.

No se permite eliminar productores con pedidos en estado CONFIRMED,
PREPARING, READY_TO_SHIP o SHIPPED.

Los productores eliminados quedan excluidos de los directorios, estadísticas
y catálogos públicos. No pueden ser rehabilitados mediante el endpoint de
cambio de estado.

El checkout utiliza bloqueos pesimistas sobre las cuentas de los productores
involucrados para coordinar la confirmación de pedidos con las operaciones
administrativas de eliminación y desactivación.

## Contratos REST, paginación y documentación OpenAPI

Las consultas paginadas reutilizan PageMetaDto y la utilidad toPage, con DTO específicos para el contenido y los campos de ordenamiento permitidos.

Los parámetros de paginación son page, size, sortBy y sortDirection. Los campos de ordenamiento inválidos generan HTTP 400.

### Consultas del catálogo

| Operación | Endpoint |
| --- | --- |
| Catálogo | GET /products |
| Ofertas vigentes | GET /products?onSale=true |
| Productos nuevos | GET /products?sortBy=createdAt&sortDirection=DESC |
| Más vendidos | GET /products/best-sellers?size=5 |
| Productos relacionados | GET /products/:productId/related?size=5 |

Las consultas de productos más vendidos y relacionados utilizan size, con valor predeterminado de 5 y máximo de 100.

Las operaciones redundantes de ofertas y productos nuevos se sustituyen por filtros del catálogo general.

### Integración de imágenes

| Recurso | Campos de URL |
| --- | --- |
| Productos | primaryImageUrl, imageUrls |
| Imágenes administradas de productos | imageUrl |
| Categorías | imageUrl |
| Clientes | profileImageUrl |
| Productores | profileImageUrl, logoUrl, bannerUrl |
| Artículos | coverUrl |
| Favoritos, carrito y checkout | primaryImageUrl |
| Pedidos | imageUrl |
| Reportes | evidenceUrl |

Las URL son relativas al servidor de la API. Web y Mobile deben resolverlas utilizando su URL base configurada.

Los recursos privados requieren la cookie de autenticación o el Bearer Token correspondiente.

Las restricciones de entrada, propiedades anulables y respuestas paginadas se documentan explícitamente mediante los decoradores de Swagger.

### Identificación comercial de productos y variantes

Cada producto dispone de un código comercial (`productCode`) derivado de su identificador, con formato `PRD-000001`. Cada variante posee un SKU único, generado automáticamente por PostgreSQL mediante una columna almacenada, con formato `BO-000001-000055`.

Los identificadores numéricos de productos y variantes se mantienen como referencias para las operaciones de la API.

El endpoint `GET /producers/:producerId/products/manage` permite buscar por nombre, código comercial o SKU mediante el parámetro `search`, conservando los filtros de publicación y paginación.

### Consultas administrativas de pedidos

El endpoint `GET /orders` permite buscar por número de pedido, nombre del cliente o nombre comercial del productor mediante `search`. También admite filtros por estado y rango de fechas mediante `startDate` y `endDate`, considerando la zona horaria America/Santiago.

Las respuestas administrativas incluyen `customerName` y `producers`, permitiendo identificar todos los productores asociados a cada pedido.

### Integridad y optimización de consultas

Se incorporan índices para claves foráneas y campos utilizados en consultas administrativas, manteniendo su correspondencia con las entidades TypeORM.

Las restricciones especializadas de PostgreSQL, incluyendo UNIQUE NULLS NOT DISTINCT y los índices especializados de variantes y notificaciones, se administran mediante migraciones.

La sincronización automática del esquema permanece deshabilitada. La restricción uq_product_variants_combination debe conservarse durante la consolidación de migraciones, aunque TypeORM proponga eliminarla mediante schema:log.

### Validación y semántica HTTP

La validación estructural se realiza mediante DTO y pipes, mientras que las reglas de negocio y las comprobaciones de integridad se mantienen en los servicios.

Las solicitudes con datos inválidos retornan HTTP 400, los recursos inexistentes HTTP 404 y los conflictos de estado o duplicidad HTTP 409.

## Clientes, direcciones, valoraciones, devoluciones y artículos

El registro de clientes es público; las consultas y actualizaciones del perfil exigen autorización del propietario o administrador según la operación. El administrador puede listar clientes y cambiar su estado. Las direcciones, favoritos, carritos, huella verde y movimientos de puntos corresponden al cliente propietario. Las direcciones permiten seleccionar una dirección predeterminada.

Las valoraciones requieren una compra entregada del producto; se admite una valoración por cliente y producto, con calificación entre 1 y 5, y comentario opcional. La creación elegible acredita 5 Puntos Verdes; la actualización no genera un nuevo beneficio.

Las devoluciones requieren pedidos entregados y cantidades válidas de sus líneas. Los estados son REQUESTED, APPROVED, REJECTED y COMPLETED. El administrador gestiona el estado; la devolución completada registra el reembolso simulado, ajusta los puntos y repone stock cuando corresponda. El cliente consulta únicamente sus devoluciones.

Los artículos se consultan públicamente cuando están publicados. El administrador crea, edita, carga portada y gestiona los estados DRAFT, PUBLISHED y ARCHIVED.

## Endpoints de la API

Inventario de rutas obtenido de los controladores del snapshot. P = público; C = CUSTOMER; R = PRODUCER; A = ADMIN; J = JWT válido. C y R requieren propiedad en recursos propios; los archivos privados aplican autorización específica. Los parámetros de ruta identifican recursos, no necesariamente el identificador de usuario (`sub`).

### Addresses

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/addresses` | C |
| GET | `/customers/:customerId/addresses/:addressId` | C |
| POST | `/customers/:customerId/addresses` | C |
| PATCH | `/customers/:customerId/addresses/:addressId` | C |
| PATCH | `/customers/:customerId/addresses/:addressId/default` | C |
| DELETE | `/customers/:customerId/addresses/:addressId` | C |

### Articles

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/articles` | P |
| POST | `/articles` | A |
| POST | `/articles/:articleId/cover` | A |
| GET | `/articles/manage` | A |
| GET | `/articles/:articleId/manage` | A |
| GET | `/articles/:articleId` | P |
| PATCH | `/articles/:articleId` | A |
| PATCH | `/articles/:articleId/status` | A |

### Auth

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/auth/login/web` | P |
| POST | `/auth/login/mobile` | P |
| POST | `/auth/google/web` | P |
| POST | `/auth/google/mobile` | P |
| POST | `/auth/forgot-password` | P |
| POST | `/auth/reset-password` | P |
| POST | `/auth/logout` | J |

### Carts

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/cart` | C |
| POST | `/customers/:customerId/cart/items` | C |
| PATCH | `/customers/:customerId/cart/items/:itemId` | C |
| DELETE | `/customers/:customerId/cart/items/:itemId` | C |
| DELETE | `/customers/:customerId/cart/items` | C |

### Categories

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/categories` | P |
| GET | `/categories/:categoryId` | P |
| POST | `/categories/:categoryId/image` | A |

### Customers

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/customers` | P |
| GET | `/customers` | A |
| GET | `/customers/:customerId/green-footprint` | C |
| GET | `/customers/:customerId/green-points/movements` | C |
| GET | `/customers/:customerId` | C/A |
| PATCH | `/customers/:customerId` | C/A |
| PATCH | `/customers/:customerId/password` | C |
| POST | `/customers/:customerId/profile/image` | C |
| PATCH | `/customers/:customerId/status` | A |

### Favorites

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/favorites` | C |
| POST | `/customers/:customerId/favorites` | C |
| DELETE | `/customers/:customerId/favorites/:productId` | C |

### Files

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/files/:fileId` | P |
| GET | `/files/:fileId/content` | P |
| GET | `/files/:fileId/private` | J |

### Admin order reports

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/order-reports` | A |
| GET | `/order-reports/:reportId` | A |
| PATCH | `/order-reports/:reportId/status` | A |

### Customer order reports

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/customers/:customerId/orders/:orderId/reports` | C |
| GET | `/customers/:customerId/orders/:orderId/reports` | C |

### Admin orders

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/orders` | A |
| GET | `/orders/statistics` | A |
| GET | `/orders/:orderId` | A |
| PATCH | `/orders/:orderId/status` | A |

### Checkout

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/checkout/preview` | C |
| POST | `/customers/:customerId/checkout` | C |

### Customer orders

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/orders` | C |
| GET | `/customers/:customerId/orders/:orderId` | C |
| PATCH | `/customers/:customerId/orders/:orderId/cancel` | C |

### Producer orders

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/producers/:producerId/orders` | R |
| GET | `/producers/:producerId/orders/:orderId` | R |

### Producers

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/producers` | A |
| POST | `/producers/:producerId/products` | R |
| POST | `/producers/:producerId/products/:productId/images` | R |
| PATCH | `/producers/:producerId/products/:productId/images/:imageId/primary` | R |
| DELETE | `/producers/:producerId/products/:productId/images/:imageId` | R |
| POST | `/producers/:producerId/profile/image` | R |
| POST | `/producers/:producerId/logo` | R |
| POST | `/producers/:producerId/banner` | R |
| GET | `/producers` | P |
| GET | `/producers/manage` | A |
| GET | `/producers/sustainability-attributes` | P |
| GET | `/producers/manage/statistics` | A |
| GET | `/producers/:producerId` | P |
| GET | `/producers/:producerId/manage` | A |
| GET | `/producers/:producerId/products` | P |
| GET | `/producers/:producerId/products/manage` | R |
| GET | `/producers/:producerId/products/:productId` | R |
| GET | `/producers/:producerId/profile` | R |
| GET | `/producers/:producerId/statistics` | R |
| PATCH | `/producers/:producerId/profile` | R |
| PATCH | `/producers/:producerId/password` | R |
| PATCH | `/producers/:producerId/manage` | A |
| PATCH | `/producers/:producerId/status` | A |
| DELETE | `/producers/:producerId` | A |
| DELETE | `/producers/:producerId/products/:productId` | R |
| PATCH | `/producers/:producerId/products/:productId` | R |

### Products

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/products` | P |
| GET | `/products/best-sellers` | P |
| GET | `/products/sustainability-attributes` | P |
| GET | `/products/:productId` | P |
| GET | `/products/:productId/green-footprint` | P |
| GET | `/products/:productId/reviews` | P |
| GET | `/products/:productId/related` | P |

### Admin returns

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/returns` | A |
| GET | `/returns/:returnId` | A |
| PATCH | `/returns/:returnId/status` | A |

### Customer returns

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/returns` | C |
| GET | `/customers/:customerId/returns/:returnId` | C |
| POST | `/customers/:customerId/returns` | C |

### Reviews

| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/customers/:customerId/reviews` | C |
| POST | `/customers/:customerId/reviews` | C |
| PATCH | `/customers/:customerId/reviews/:reviewId` | C |

### Stock notifications

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/customers/:customerId/stock-notifications` | C |
| GET | `/customers/:customerId/stock-notifications` | C |
| DELETE | `/customers/:customerId/stock-notifications/:notificationId` | C |

## Versionado y Docker Hub

La versión de la aplicación se declara en `package.json` y se utiliza automáticamente en Swagger / OpenAPI. Para la Entrega Final se establece la versión `4.0.0`, con tag Git `v4.0.0` e imagen Docker `sebackend/ecotienda-backend:4.0.0`. La imagen definitiva se construye a partir del código correspondiente al tag Git, después de completar el flujo de integración entre develop, QA y main.

**Repositorio Docker Hub:** https://hub.docker.com/r/sebackend/ecotienda-backend/tags

```bash
docker pull sebackend/ecotienda-backend:4.0.0
```

El despliegue debe verificar HTTPS, CORS, cookies, proxy confiable, audiencias Google, SMTP, persistencia de archivos y logs, disponibilidad de PostgreSQL y migraciones sobre el esquema correcto. El aprovisionamiento independiente de un administrador fuera del seed requiere definición antes de operar con datos reales.

## Documentación técnica

[Wiki de BuenOrigen Backend](https://github.com/bootcamp-uchile-2026/grupo-2-backend/wiki). Los contratos HTTP vigentes se consultan en Swagger/OpenAPI de la instancia ejecutada.

### Validación de integración

Para verificar la integración Web y Mobile, utilizar una instancia con migraciones aplicadas y datos autorizados. Comprobar el registro/login, sesión y logout, catálogo y URL de imágenes, acceso por rol y propiedad, carrito con variantes, preview/confirmación con `expectedTotal`, historial, cancelaciones y devoluciones, notificaciones SMTP y contratos OpenAPI. Verificar también los errores 400, 401, 403, 404, 409 y 429 según la operación, así como la trazabilidad mediante `x-request-id`. Las pruebas de concurrencia deben comprobar que no se vende dos veces la última unidad disponible. Las validaciones locales no sustituyen la comprobación del funcionamiento efectivo de la API y su integración con Web y Mobile en producción.

## Equipo

Proyecto desarrollado por el equipo **BuenOrigen**, en el marco del Bootcamp de Desarrollo Backend del Departamento de Ciencias de la Computación de la Universidad de Chile.

**Repositorio:** https://github.com/bootcamp-uchile-2026/grupo-2-backend
