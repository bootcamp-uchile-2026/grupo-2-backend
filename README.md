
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
- Jest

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
| Artículos | Consulta y administración de contenidos. |
| Archivos | Almacenamiento y consulta de imágenes. |

La API incorpora validaciones de entrada, manejo de errores HTTP y autorización según los roles definidos para la aplicación.

### Puntos Verdes y sustentabilidad

BuenOrigen contempla un sistema de beneficios asociado a la compra de productos sustentables.

Entre las principales reglas de negocio se encuentran:

- Asignación de 80 Puntos Verdes de bienvenida.
- Acumulación de 100 Puntos Verdes por kilogramo de CO₂e evitado, acreditados cuando el pedido se encuentra entregado.
- Equivalencia de 1 Punto Verde a $1 CLP.
- Canje máximo del 20 % del subtotal elegible.
- Consulta de información de sustentabilidad de los productos.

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
npm install
```

## Configuración

El repositorio incluye un archivo `.env.example` con las variables de entorno necesarias.

Crear el archivo `.env`:

```bash
cp .env.example .env
```

Configurar las variables correspondientes a PostgreSQL, JWT y almacenamiento de archivos.

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de la aplicación. |
| `DB_HOST` | Servidor de PostgreSQL. |
| `DB_PORT` | Puerto de PostgreSQL. |
| `DB_USERNAME` | Usuario de la base de datos. |
| `DB_PASSWORD` | Contraseña de PostgreSQL. |
| `DB_DATABASE` | Nombre de la base de datos. |
| `JWT_SECRET` | Clave utilizada para firmar los tokens JWT. |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token. |
| `BASE_ARCHIVOS` | Directorio de almacenamiento de archivos. |
| `CORS_ORIGINS` | Orígenes autorizados, separados por comas. |
| `COOKIE_SECURE` | Restringe la cookie de autenticación a conexiones seguras. |
| `COOKIE_SAME_SITE` | Política SameSite de la cookie: lax, strict o none. |

**Importante:** no publicar archivos `.env` ni credenciales reales en GitHub.

## Ejecución local

Con PostgreSQL disponible y las variables de entorno configuradas, iniciar el servidor:

```bash
npm run start:dev
```

La API estará disponible en:

http://localhost:3000

## Scripts disponibles

Los siguientes comandos están definidos en `package.json`.

### Desarrollo y compilación

| Comando | Descripción |
|---|---|
| `npm run start` | Inicia la aplicación. |
| `npm run start:dev` | Inicia el servidor en desarrollo con recarga automática. |
| `npm run start:debug` | Inicia la aplicación en modo depuración. |
| `npm run build` | Compila el proyecto. |
| `npm run start:prod` | Ejecuta la versión compilada. |

### Calidad y pruebas

| Comando | Descripción |
|---|---|
| `npm run format` | Aplica formato al código mediante Prettier. |
| `npm run lint` | Ejecuta ESLint con corrección automática. |
| `npm run test` | Ejecuta las pruebas unitarias. |
| `npm run test:watch` | Ejecuta las pruebas en modo observación. |
| `npm run test:cov` | Genera un reporte de cobertura. |
| `npm run test:e2e` | Ejecuta las pruebas end-to-end. |

### Base de datos y migraciones

| Comando | Descripción |
|---|---|
| `npm run migration:show` | Consulta el estado de las migraciones. |
| `npm run migration:run` | Ejecuta las migraciones pendientes. |
| `npm run migration:revert` | Revierte la última migración ejecutada. |
| `npm run migration:show:prod` | Consulta las migraciones de la versión compilada. |
| `npm run migration:run:prod` | Ejecuta las migraciones de la versión compilada. |
| `npm run migration:generate -- <ruta>` | Genera una migración a partir de cambios en las entidades. |

Los comandos de migraciones requieren una conexión válida con PostgreSQL. Los scripts de producción requieren los archivos compilados y la configuración correspondiente.

## Base de datos

BuenOrigen utiliza **PostgreSQL y TypeORM** para administrar las entidades, relaciones y persistencia de información.

El modelo de datos contempla usuarios, clientes, productores, productos, categorías, carritos, pedidos, devoluciones, valoraciones y otros componentes del comercio electrónico.

Las migraciones se encuentran en:

`src/database/migrations`

El estado actual del proyecto contiene 26 migraciones de TypeORM, incluyendo la creación de las tablas, la incorporación de datos iniciales y ajustes posteriores del modelo.

Para consultar el estado de las migraciones:

```bash
npm run migration:show
```

Para ejecutar las migraciones pendientes:

```bash
npm run migration:run
```

Antes de ejecutar las migraciones, PostgreSQL debe estar disponible y las variables de entorno deben estar configuradas.

La ejecución sobre una base de datos existente debe considerar la conservación de los datos almacenados.

## Modelo Entidad-Relación

El modelo de datos de BuenOrigen se encuentra implementado mediante entidades TypeORM y migraciones de PostgreSQL.

Las migraciones estructurales actuales contemplan **36 tablas**, organizadas para gestionar usuarios, productos, compras, devoluciones, valoraciones y sustentabilidad.

El siguiente diagrama Mermaid presenta una vista general de las tablas y sus principales relaciones, utilizando cardinalidades simplificadas para facilitar la lectura.

```mermaid
erDiagram
    users ||--o| customers : tiene
    users ||--o| producers : tiene
    users ||--o{ articles : escribe
    users ||--o{ returns : procesa
    users ||--o{ user_sessions : tiene

    files ||--o{ users : perfil
    files ||--o{ producers : imagenes
    files ||--o{ categories : imagen
    files ||--o{ articles : portada
    files ||--o| product_images : archivo

    producers ||--o{ products : publica
    categories o|--o{ producers : clasifica
    producers ||--o{ producer_sustainability_attributes : posee
    sustainability_attributes ||--o{ producer_sustainability_attributes : clasifica
    categories o|--o{ products : clasifica
    products ||--o{ product_images : imagenes

    products ||--o| food_details : alimentos
    products ||--o| personal_care_details : cuidado_personal
    products ||--o| garden_details : jardin
    products ||--o| home_cleaning_details : limpieza
    products ||--o| wellness_details : bienestar
    products ||--o| clothing_details : ropa
    products ||--o| pet_details : mascotas
    products ||--o| craft_details : artesania

    products ||--o{ product_sustainability_attributes : tiene
    products ||--o{ product_materials : contiene
    products ||--o{ product_variants : tiene

    products {
        int id PK
        int producer_id FK
        int category_id FK
        varchar name
        text description
        int price
        numeric co2_avoided
        text production_process
        enum publication_status
        timestamptz deleted_at
    }

    product_variants {
        int id PK
        int product_id FK
        varchar size
        varchar color
        int stock
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    stock_notifications {
        int id PK
        int customer_id FK
        int product_id FK
        int product_variant_id FK
        enum status
        timestamptz created_at
        timestamptz notified_at
        timestamptz cancelled_at
    }

    cart_items {
        int id PK
        int cart_id FK
        int product_id FK
        int product_variant_id FK
        int quantity
    }

    orders {
        int id PK
        int customer_id FK
        int address_id FK
        enum status
        enum payment_method
        enum payment_status
        enum delivery_method
        int shipping_cost
        varchar customer_email
        varchar shipping_carrier
        varchar tracking_number
    }

    order_items {
        int id PK
        int order_id FK
        int product_id FK
        int product_variant_id FK
        varchar product_size
        varchar product_color
        int quantity
        int original_unit_price
        int unit_price
        int green_point_discount
        varchar product_category_name
        jsonb product_details
        uuid primary_image_file_id FK
    }

    order_reports {
        int id PK
        int order_id FK
        enum reason
        text description
        uuid evidence_file_id FK,UK
        enum status
        text admin_notes
        int resolved_by FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz resolved_at
    }

    order_status_history {
        int id PK
        int order_id FK
        enum previous_status
        enum new_status
        int changed_by_user_id FK
        timestamptz created_at
    }

    product_materials {
        int id PK
        int product_id FK
        varchar name
        int display_order
    }
    sustainability_attributes ||--o{ product_sustainability_attributes : define

    sustainability_attributes {
        int id PK
        varchar name UK
        text description
        enum classification
        boolean is_active
    }

    product_sustainability_attributes {
        int product_id PK,FK
        int sustainability_attribute_id PK,FK
    }


    customers ||--o| carts : posee
    customers ||--o{ addresses : registra
    customers ||--o{ orders : realiza
    customers ||--o{ reviews : escribe
    customers ||--o{ favorites : guarda
    customers ||--o{ green_point_movements : registra
    customers ||--o{ stock_notifications : solicita
    products ||--o{ stock_notifications : genera
    product_variants o|--o{ stock_notifications : especifica

    carts ||--o{ cart_items : contiene
    products ||--o{ cart_items : seleccionado
    product_variants ||--o{ cart_items : seleccionada

    addresses ||--o{ orders : utilizada
    orders ||--o{ order_items : contiene
    orders ||--o{ order_status_history : registra
    orders ||--o{ order_reports : reportado
    files o|--o| order_reports : evidencia
    users o|--o{ order_reports : resuelve
    users ||--o{ order_status_history : modifica
    files o|--o{ order_items : imagen_historica
    products ||--o{ order_items : vendido
    product_variants ||--o{ order_items : adquirida

    orders ||--o{ returns : genera
    returns ||--o{ return_items : contiene
    order_items ||--o{ return_items : devuelto

    products ||--o{ reviews : recibe
    products ||--o{ favorites : favorito

    orders ||--o{ green_point_movements : movimientos
    returns ||--o{ green_point_movements : movimientos
    reviews ||--o{ green_point_movements : movimientos
```

### Organización del modelo

El modelo permite:

- Relacionar usuarios con clientes y productores.
- Gestionar sesiones de autenticación Web y Mobile.
- Asociar productos a sus categorías y productores.
- Administrar carritos, pedidos y sus respectivos productos.
- Registrar solicitudes de devolución y valoraciones.
- Gestionar variantes e inventario de productos.
- Registrar notificaciones de reposición por producto o variante.
- Gestionar movimientos de Puntos Verdes.
- Asociar productos y productores con características de sustentabilidad.
- Gestionar imágenes y archivos vinculados a los distintos registros.
- Almacenar información específica según el tipo de producto.

Las entidades se encuentran en `src/models` y las migraciones de la base de datos en `src/database/migrations`.

Para revisar los atributos, claves primarias, claves foráneas y restricciones exactas del modelo, se deben consultar las entidades y migraciones del repositorio.

## Ejecución con Docker

El proyecto incluye un `Dockerfile` y archivos Docker Compose para ejecutar los servicios.

### Iniciar los servicios

Desde la raíz del proyecto, con el archivo `.env` configurado:

```bash
docker compose up -d --build
```

Este comando construye la imagen local del Backend e inicia PostgreSQL y la API.

### Revisar los contenedores

```bash
docker compose ps
```

### Consultar los registros

```bash
docker compose logs -f backend
```

### Detener los servicios

```bash
docker compose down
```

La configuración utiliza un volumen para conservar los datos de PostgreSQL y un directorio para almacenar archivos.

Las migraciones de TypeORM deben ejecutarse por separado, utilizando el procedimiento correspondiente al entorno configurado.

## Swagger / OpenAPI

La API utiliza Swagger para documentar sus endpoints, parámetros, DTO, mecanismos de autenticación y respuestas HTTP.

Con el Backend ejecutándose localmente:

- **Swagger UI:** http://localhost:3000/api
- **OpenAPI JSON:** http://localhost:3000/api-json

Desde Swagger es posible consultar los servicios disponibles y probar las operaciones de la API.

Para utilizar endpoints protegidos se requiere autenticación JWT y los permisos correspondientes.

## Autenticación Web y Mobile

La API utiliza JWT como mecanismo de autenticación, diferenciando su transporte según la plataforma cliente.

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/auth/login/web` | Crea una sesión WEB, entrega el JWT mediante una cookie HttpOnly y devuelve los datos del usuario. |
| POST | `/auth/login/mobile` | Crea una sesión MOBILE y devuelve el JWT y los datos del usuario en formato JSON. |
| POST | `/auth/logout` | Revoca la sesión autenticada actual y elimina la cookie de autenticación. Admite cookie o Bearer Token. |

Ambos endpoints de inicio de sesión responden HTTP 200 cuando las credenciales son válidas, HTTP 400 cuando los datos no cumplen las validaciones, HTTP 401 cuando las credenciales son incorrectas o la cuenta está desactivada y HTTP 429 cuando se supera el límite de solicitudes.

El endpoint anterior `/auth/login` fue eliminado.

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

#### Validación funcional

Se verificaron localmente 14 escenarios representativos, incluyendo creación de sesiones Web y Mobile, persistencia, último acceso, expiración, logout, revocación, protección CSRF y desactivación y reactivación de cuentas.

Todos los escenarios definidos fueron aprobados. La validación del atributo Secure sobre HTTPS queda asociada al despliegue final.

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

El guard se aplica exclusivamente a los endpoints de login.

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

#### Modelo de datos

La migración `AddGoogleAuthentication1798582577243` incorpora:

- Columna `google_sub`, VARCHAR(255), nullable y UNIQUE.
- Modificación de `password_hash` para admitir valores nulos.
- Restricción `chk_users_auth_credentials`: exige al menos un mecanismo de autenticación.
- Restricción `chk_users_google_role`: reserva Google para usuarios CUSTOMER.

El modelo conserva las 29 tablas de negocio y alcanza un total de 14 migraciones.

La reversión de esta migración requiere resolver previamente las cuentas que no poseen contraseña local. Eliminar `google_sub` también implica perder la asociación con Google.

#### Configuración de Google Cloud

Se utiliza un proyecto Google Cloud denominado BuenOrigen, administrado por Backend.

| Variable | Descripción |
| --- | --- |
| `GOOGLE_WEB_CLIENT_ID` | Client ID autorizado para verificar los ID Tokens de Web. |
| `GOOGLE_MOBILE_CLIENT_IDS` | Audiencias autorizadas para Mobile, separadas por comas. |

El método directo no requiere almacenar el Client Secret de Google.

Para desarrollo Web se configuraron los orígenes `http://localhost` y `http://localhost:5173`.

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

#### Validaciones funcionales - Issue #150

Se aprobaron 29 de los 29 escenarios ejecutados localmente por Backend.

| Pruebas | Resultado |
| --- | --- |
| 1-4 | Regresión de autenticación tradicional Web y Mobile. |
| 5-13 | Configuración, validación de DTO, CSRF, throttling y OpenAPI. |
| 14-16 | Registro tradicional, integridad y prevención de duplicados. |
| 17-18 | Rechazo de ID Token inválido y audiencia incorrecta. |
| 19-23 | Privacidad, registro real Google, persistencia, login recurrente y cookie HttpOnly. |
| 24 | Integración Google Mobile pendiente de configuración y validación desde la aplicación móvil. |
| 25-27 | Conflicto de correo, cuenta desactivada y login sin contraseña local. |
| 28 | Registro concurrente: dos solicitudes exitosas, una cuenta y dos sesiones independientes. |
| 29 | Restricciones CHECK y UNIQUE de PostgreSQL. |
| 30 | Trazabilidad de solicitudes sin exposición del ID Token de prueba. |

Las pruebas Web utilizaron ID Tokens reales emitidos por Google. Se verificó la creación de clientes, carritos y movimientos de bienvenida, además de la autorización sobre recursos propios.

Las cuentas personales, sesiones y archivos temporales utilizados durante las pruebas fueron eliminados del ambiente local.

La autenticación Mobile está implementada y documentada. Su integración real permanece pendiente de coordinación con el equipo Mobile y no se contabiliza como una prueba aprobada.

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

#### Persistencia

La migración `AddPasswordResetTokens1798587996385` incorpora la tabla `password_reset_tokens`, con clave foránea a usuarios, índice de usuario y restricción UNIQUE sobre el hash del token.

El modelo alcanza 30 tablas de negocio y 15 migraciones.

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

#### Pruebas locales - Issue #151

Se utilizó Mailpit en Docker para verificar el envío de correos sin depender de un proveedor externo.

Se verificó la recepción de correos, persistencia del hash, expiración, reenvío, invalidación, uso único, validación de DTO, throttling, restablecimiento, revocación de sesiones y autenticación con la nueva contraseña.

La contraseña original de prueba fue restaurada.

La configuración SMTP de producción y la URL definitiva de recuperación quedan pendientes de integración. La respuesta genérica evita revelar directamente la existencia de cuentas, aunque permanece una diferencia temporal asociada al envío SMTP.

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

#### Persistencia

La migración `UpdateSustainabilityAttribute1798590738927` incorpora las columnas `classification` e `is_active` a `sustainability_attributes`.

Se mantienen las relaciones existentes y se amplía el catálogo de siete a once etiquetas, sin crear nuevas tablas.

La migración conserva los 64 productos y las 42 asociaciones existentes en los datos locales de prueba.

El modelo alcanza 30 tablas de negocio y 16 migraciones.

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

#### Persistencia

La migración `AddProductMaterialsAndProductionProcess1798595263013` incorpora:

- La tabla `product_materials`, relacionada con `products`.
- La columna nullable `production_process` en `products`.
- Restricciones de integridad y unicidad para los materiales.
- Ordenamiento explícito mediante `display_order`.

Las operaciones de escritura se ejecutan dentro de las transacciones existentes de creación y actualización de productos.

Se conservan las entidades especializadas por categoría y los datos históricos de las compras.

El modelo alcanza 31 tablas de negocio y 17 migraciones.

## Fortalecimiento de seguridad

Las medidas incorporadas consideran las observaciones del informe de análisis de código y los requerimientos de la entrega final.

### Auditoría de dependencias

Se utilizaron los comandos `npm audit`, `npm audit --omit=dev` y `npm audit fix`.

Resultados de la auditoría del 29 de diciembre de 2026:

| Alcance | Antes | Después |
|---|---:|---:|
| Dependencias de producción | 13 | 0 |
| Auditoría completa | 34 | 19 |
| Vulnerabilidades críticas | 3 | 0 |
| Vulnerabilidades altas | 10 | 0 |
| Vulnerabilidades moderadas | 21 | 19 |

Las vulnerabilidades restantes corresponden a dependencias de desarrollo asociadas a glob, minimatch, NestJS CLI y herramientas de pruebas.

No se utilizó `npm audit fix --force`, debido a que la solución automática propuesta requiere cambios mayores potencialmente incompatibles.

Los resultados corresponden a las vulnerabilidades conocidas reportadas por npm y no garantizan la ausencia de otras vulnerabilidades.

### Validaciones funcionales de seguridad

Se ejecutaron 25 escenarios funcionales numerados, con resultados satisfactorios en el ambiente local.

| Escenarios | Validación |
|---|---|
| 1-7 | Validación de contraseñas, autenticación, roles, propiedad y protección de los DTO de perfil. |
| 8-12 | Cambio de contraseña del cliente, invalidación de sesiones Web y Mobile y nuevo login. |
| 13-16 | Propiedad del productor, cambio de contraseña, invalidación del JWT y nuevo login. |
| 17-21 | Throttling Web y Mobile, HTTP 429, recuperación del acceso y OpenAPI. |
| 22 | Rechazo de manipulación de IP mediante X-Forwarded-For en ambiente local. |
| 23 | Cambio concurrente de contraseña, con respuestas HTTP 204 y 400. |
| 24 | Aceptación de un JWT nuevo emitido durante el mismo segundo del cambio de contraseña. |
| 25 | Regresión de carga, recuperación y eliminación de imágenes tras actualizar Multer. |

Adicionalmente, se verificaron los límites de longitud de las credenciales, la ausencia de X-Powered-By, la persistencia de la fecha de cambio de contraseña, la revocación de sesiones y la restauración de las credenciales de prueba.

La prueba de imágenes comprobó la recuperación mediante su URL pública y la igualdad binaria y SHA-256 respecto del archivo original.

La configuración de proxies confiables detrás de Nginx queda pendiente de validación en el despliegue final.

## Versionado y Docker Hub

El proyecto utiliza versionado semántico para identificar sus versiones estables.

### Versión Hito 3

| Elemento | Referencia |
|---|---|
| Versión de la aplicación | `3.0.1` |
| Tag Git | `v3.0.1` |
| Commit de entrega | `ff7e7ecc18e2b4a9dce57fc59b6f97272ce50749` |
| Imagen Docker | `sebackend/ecotienda-backend:v3.0.1` |

La imagen versionada está publicada en Docker Hub.

Para descargarla:

```bash
docker pull sebackend/ecotienda-backend:v3.0.1
```

El repositorio incluye el archivo `docker-compose.oracle.yml` para configurar el despliegue en servidor mediante la imagen publicada.

La configuración del entorno, PostgreSQL y las migraciones deben verificarse antes de iniciar la aplicación.

## Documentación técnica

La documentación complementaria se encuentra disponible en la Wiki del repositorio:

[Wiki de BuenOrigen Backend](https://github.com/bootcamp-uchile-2026/grupo-2-backend/wiki)

La Wiki contiene información sobre la implementación, configuración, funcionalidades y decisiones técnicas del proyecto.

Los contratos HTTP y las operaciones disponibles se documentan mediante Swagger / OpenAPI.

## Equipo

Proyecto desarrollado por el equipo **BuenOrigen**, en el marco del Bootcamp de Desarrollo Backend del Departamento de Ciencias de la Computación de la Universidad de Chile.

**Repositorio:** https://github.com/bootcamp-uchile-2026/grupo-2-backend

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

En el ambiente local se utiliza ./logs. Para el despliegue en Oracle se propone /home/bootcamp/storage/ecotienda-logs, sujeto a la configuración y permisos del servidor.

Los archivos de logging se excluyen del repositorio Git y del contexto de construcción de la imagen Docker.

### Validaciones realizadas

- Registro de solicitudes HTTP exitosas y rechazadas.
- Registro de solicitudes rechazadas por la protección CSRF.
- Generación, validación y reutilización de Request ID.
- Correlación de los registros de entrada y salida.
- Verificación de ausencia de contraseñas y tokens utilizados en las pruebas.
- Emisión de registros INFO, WARN y ERROR.
- Serialización restrictiva de excepciones.
- Creación de un segundo archivo mediante rotación por tamaño.
- Funcionamiento del logging JSON en Docker.
- Persistencia de registros después de recrear el contenedor Backend.

La rotación diaria se encuentra configurada, aunque no se realizó una prueba de transcurso efectivo de 24 horas.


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

La API entrega directamente las URL relativas de las imágenes junto con sus identificadores UUID.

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

### Persistencia e integridad

La migración UpdateProductPublicationStatus1798598069474 reemplaza is_active por publication_status en products, incorpora deleted_at y permite campos comerciales nulos en borradores.

Las restricciones CHECK de PostgreSQL exigen información comercial completa para estados distintos de DRAFT. El stock se administra mediante product_variants.

Los productos no publicados o eliminados quedan excluidos del catálogo público y no pueden adquirirse mediante checkout.

El modelo conserva 31 tablas de negocio y alcanza 18 migraciones.

### Validaciones realizadas

- Creación y edición progresiva de borradores.
- Validaciones de publicación y transiciones.
- Despublicación, archivo, restauración y republicación.
- Eliminación lógica y autorización por propiedad.
- Filtros administrativos y estadísticas por estado.
- Acceso público y privado a imágenes.
- Bloqueo de acceso estático directo en NestJS.
- Disponibilidad del carrito y bloqueo de previsualización del checkout.
- Regresión de listados públicos y consultas del historial comercial.
- Validaciones de DTO y restricciones PostgreSQL.
- Conservación de los registros existentes tras la migración.

Durante el despliegue final deberá verificarse que Nginx no exponga directamente el almacenamiento de productos.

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

### Persistencia

La migración AddProductVariants1798601124465 incorpora product_variants, modifica las relaciones de carrito y pedidos y elimina la duplicidad de stock, talla y color.

Se incorporan claves foráneas compuestas, índices y restricciones de integridad y unicidad, incluyendo combinaciones con valores nulos.

La reversión se bloquea cuando el modelo anterior no permite representar los datos existentes.

El modelo alcanza 32 tablas de negocio y 19 migraciones.

### Validaciones funcionales - Issue #154

| Grupo | Verificaciones aprobadas |
|---|---:|
| Consultas iniciales y regresión | 20 |
| Administración de variantes | 23 |
| Carrito de compras | 23 |
| Checkout, cancelación y concurrencia | 22 |
| Preparación, entrega y devoluciones | 7 |
| Total | 95 |

Adicionalmente, se verificaron siete restricciones PostgreSQL y el ciclo de ejecución, reversión y reaplicación de la migración.

La prueba concurrente confirmó que solamente una de dos solicitudes pudo adquirir la última unidad disponible.

Se eliminaron los datos temporales y se conservaron los 64 productos originales, 940 unidades de stock, 10 líneas de carrito y 20 líneas de pedidos.

Las validaciones corresponden a escenarios funcionales locales y no constituyen pruebas de carga exhaustivas.

Se aprobaron adicionalmente 14 comprobaciones de contratos OpenAPI y cinco pruebas del servicio de reposición, incluyendo variantes inactivas, límites individuales y agregados, variantes inexistentes y conservación del inventario mediante rollback.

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

### Persistencia

La entidad StockNotificationEntity representa la tabla stock_notifications.

La migración AddStockNotifications1798605115470 incorpora claves foráneas, una restricción de consistencia de estados e índices para las consultas y la prevención de solicitudes pendientes duplicadas.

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

### Validaciones funcionales - Issue #155

- Suscripciones por producto y variante.
- Autenticación, autorización y propiedad de recursos.
- Prevención de solicitudes pendientes duplicadas.
- Solicitudes de suscripción y reposición lanzadas en paralelo.
- Reposición selectiva por talla y color.
- Cancelación de solicitudes y conservación del historial.
- Restricciones de publicación y disponibilidad.
- Reposición mediante actualizaciones de inventario, cancelaciones de pedidos y devoluciones.
- Envío de correos mediante Mailpit.
- Recuperación automática ante interrupciones del servidor SMTP.
- Compilación, arranque de NestJS y documentación Swagger/OpenAPI.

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

### Migraciones

- `UpdatePaymentMethods`: establece los métodos de pago definitivos.
- `AddCheckoutDetails`: incorpora modalidad de entrega y precio original.

La transformación de los métodos antiguos corresponde a datos
ficticios de desarrollo. Su reversión está restringida mientras
existan pedidos. Las migraciones y datos iniciales serán consolidados
conforme al modelo definitivo.

### Validaciones

Se verificaron ambos métodos de pago, el desglose de descuentos,
el canje parcial de Puntos Verdes, las solicitudes inválidas,
la persistencia de pedidos y los contratos Swagger.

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

La migración UpdateOrderManagement elimina el estado obsoleto
PENDING y la preparación individual de productos, incorporando
el historial de estados y los atributos históricos de compra.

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

### Persistencia

La migración UpdateProducerProfiles incorpora los nuevos campos, el ámbito de
los atributos y la tabla intermedia de sustentabilidad de productores.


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
