# Sistema de Inventario y Facturación

Sistema completo de gestión de inventario y facturación desarrollado con Next.js, MySQL y diseño moderno con gradientes de grises y negro.

## Características Principales

- **Autenticación y Roles**: Sistema de login con JWT y dos roles (Administrador y Vendedor)
- **Dashboard en Tiempo Real**: Estadísticas actualizadas automáticamente cada 5 segundos
- **Gestión de Inventario**: Control completo de productos, categorías y stock
- **Sistema de Proveedores**: Gestión de proveedores con calificación y productos asociados
- **Gestión de Compras**: Registro de compras con actualización automática de inventario
- **Sistema de Clientes**: CRUD completo de clientes con información detallada
- **Facturación**: Generación de facturas con cálculo automático de IVA y descarga en PDF
- **Reportes**: Reportes de ventas, inventario y exportación a CSV
- **Alertas de Stock**: Notificaciones automáticas de productos con stock bajo
- **Diseño Moderno**: Interfaz profesional con gradientes de grises y negro

## Roles del Sistema

### Administrador
- Acceso completo al sistema
- Gestión de usuarios
- Gestión de productos, categorías y proveedores
- Registro de compras
- Generación de ventas y facturas
- Visualización de reportes completos
- Gestión de clientes

### Vendedor
- Generación de ventas y facturas
- Gestión de clientes (crear y modificar)
- Visualización de inventario (solo lectura)
- Consulta de reportes de ventas
- Descarga de facturas en PDF

## Requisitos Previos

- **XAMPP** (incluye Apache, MySQL y PHP)
- **Node.js** versión 18 o superior
- **npm** o **yarn**

## Instalación Paso a Paso con XAMPP

### Paso 1: Instalar XAMPP

1. Descarga XAMPP desde [https://www.apachefriends.org](https://www.apachefriends.org)
2. Instala XAMPP en tu computadora
3. Abre el Panel de Control de XAMPP
4. Inicia los servicios **Apache** y **MySQL**

### Paso 2: Crear la Base de Datos

1. Abre tu navegador y ve a [http://localhost/phpmyadmin](http://localhost/phpmyadmin)
2. Haz clic en "Nueva" en el panel izquierdo
3. Nombre de la base de datos: `sistema_inventario`
4. Cotejamiento: `utf8mb4_unicode_ci`
5. Haz clic en "Crear"

### Paso 3: Ejecutar los Scripts SQL

1. En phpMyAdmin, selecciona la base de datos `sistema_inventario`
2. Haz clic en la pestaña "SQL"
3. Abre el archivo `scripts/01-crear-base-datos.sql` con un editor de texto
4. Copia todo el contenido y pégalo en el área de texto de phpMyAdmin
5. Haz clic en "Continuar" para ejecutar el script
6. Repite el proceso con el archivo `scripts/02-datos-iniciales.sql`

**Nota**: Los scripts crearán todas las tablas necesarias y agregarán datos iniciales incluyendo un usuario administrador.

### Paso 4: Configurar el Proyecto

1. Descarga o clona este proyecto en tu computadora
2. Abre una terminal en la carpeta del proyecto
3. Copia el archivo de configuración:
   \`\`\`bash
   copy .env.example .env.local
   \`\`\`
   En Linux/Mac:
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`

4. Abre el archivo `.env.local` y verifica la configuración:
   \`\`\`env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=sistema_inventario
   JWT_SECRET=clave-secreta-super-segura-cambiar-en-produccion
   NODE_ENV=development
   \`\`\`

   **Importante**: 
   - Si configuraste una contraseña para MySQL en XAMPP, agrégala en `DB_PASSWORD`
   - Cambia `JWT_SECRET` por una clave segura y única

### Paso 5: Instalar Dependencias

En la terminal, dentro de la carpeta del proyecto, ejecuta:

\`\`\`bash
npm install
\`\`\`

Este comando instalará todas las dependencias necesarias del proyecto.

### Paso 6: Iniciar el Proyecto

Una vez instaladas las dependencias, inicia el servidor de desarrollo:

\`\`\`bash
npm run dev
\`\`\`

El sistema estará disponible en [http://localhost:3000](http://localhost:3000)

### Paso 7: Iniciar Sesión

Usa las credenciales del administrador creadas en los datos iniciales:

- **Email**: admin@sistema.com
- **Contraseña**: admin123

También hay un usuario vendedor de prueba:

- **Email**: vendedor@sistema.com
- **Contraseña**: vendedor123

**Importante**: Cambia estas contraseñas después del primer inicio de sesión.

## Estructura del Proyecto

\`\`\`
sistema-inventario-facturacion/
├── app/                          # Páginas y rutas de la aplicación
│   ├── api/                      # Endpoints de la API
│   │   ├── autenticacion/        # Login, logout, usuario actual
│   │   ├── categorias/           # CRUD de categorías
│   │   ├── clientes/             # CRUD de clientes
│   │   ├── compras/              # Gestión de compras
│   │   ├── dashboard/            # Estadísticas en tiempo real
│   │   ├── productos/            # CRUD de productos
│   │   ├── proveedores/          # CRUD de proveedores
│   │   ├── reportes/             # Generación de reportes
│   │   ├── usuarios/             # Gestión de usuarios
│   │   └── ventas/               # Gestión de ventas
│   ├── dashboard/                # Páginas del dashboard
│   │   ├── alertas/              # Alertas de stock
│   │   ├── categorias/           # Gestión de categorías
│   │   ├── clientes/             # Gestión de clientes
│   │   ├── compras/              # Registro de compras
│   │   ├── facturas/             # Visualización de facturas
│   │   ├── productos/            # Gestión de productos
│   │   ├── proveedores/          # Gestión de proveedores
│   │   ├── reportes/             # Reportes y exportación
│   │   ├── usuarios/             # Gestión de usuarios (admin)
│   │   ├── ventas/               # Registro de ventas
│   │   └── layout.tsx            # Layout del dashboard
│   ├── iniciar-sesion/           # Página de login
│   └── page.tsx                  # Página principal (redirige)
├── components/                   # Componentes reutilizables
│   ├── dashboard/                # Componentes del dashboard
│   ├── navegacion/               # Barra lateral y encabezado
│   └── ui/                       # Componentes de UI (shadcn)
├── lib/                          # Librerías y utilidades
│   ├── autenticacion/            # JWT y encriptación
│   └── base-datos/               # Conexión a MySQL
├── scripts/                      # Scripts SQL
│   ├── 01-crear-base-datos.sql  # Creación de tablas
│   └── 02-datos-iniciales.sql   # Datos de prueba
├── middleware.ts                 # Protección de rutas
├── .env.example                  # Ejemplo de configuración
└── README.md                     # Este archivo
\`\`\`

## Uso del Sistema

### Gestión de Productos

1. Ve a **Dashboard > Productos**
2. Haz clic en "Nuevo Producto"
3. Completa el formulario con:
   - Nombre del producto
   - Descripción
   - Categoría
   - Precio de compra
   - Precio de venta
   - IVA (%)
   - Stock actual
   - Stock mínimo
4. Haz clic en "Guardar"

### Registro de Compras

1. Ve a **Dashboard > Compras**
2. Haz clic en "Nueva Compra"
3. Selecciona el proveedor
4. Agrega productos con sus cantidades y precios
5. El sistema calculará automáticamente los totales
6. Haz clic en "Registrar Compra"
7. El stock se actualizará automáticamente

### Generación de Ventas

1. Ve a **Dashboard > Ventas > Nueva Venta**
2. Selecciona el cliente (opcional)
3. Agrega productos con sus cantidades
4. El sistema validará el stock disponible
5. Selecciona el método de pago
6. Haz clic en "Registrar Venta"
7. El stock se reducirá automáticamente
8. Se generará una factura con número único

### Visualización de Facturas

1. Ve a **Dashboard > Facturas**
2. Busca la factura por número o cliente
3. Haz clic en "Ver Detalles"
4. Puedes descargar la factura en PDF

### Generación de Reportes

1. Ve a **Dashboard > Reportes**
2. Selecciona el tipo de reporte:
   - Ventas generales
   - Ventas por producto
   - Ventas por vendedor
   - Inventario bajo stock
3. Selecciona el rango de fechas
4. Haz clic en "Generar Reporte"
5. Puedes exportar a CSV

### Gestión de Proveedores

1. Ve a **Dashboard > Proveedores**
2. Crea un nuevo proveedor con su información
3. Haz clic en el proveedor para ver detalles
4. En la sección "Productos del Proveedor":
   - Selecciona múltiples productos con checkboxes
   - Haz clic en "Agregar Productos Seleccionados"
   - Todos los productos se asociarán al proveedor

## Actualizaciones en Tiempo Real

El sistema utiliza SWR (stale-while-revalidate) para mantener los datos actualizados:

- **Dashboard**: Se actualiza cada 5 segundos
- **Productos**: Se actualiza cada 5 segundos
- **Ventas**: Se actualiza cada 5 segundos
- **Alertas de Stock**: Se actualiza cada 5 segundos

Esto permite que múltiples usuarios vean los cambios en tiempo real sin necesidad de recargar la página.

## Solución de Problemas

### Error de Conexión a la Base de Datos

1. Verifica que MySQL esté corriendo en XAMPP
2. Confirma que la base de datos `sistema_inventario` existe
3. Verifica las credenciales en `.env.local`
4. Asegúrate de que el puerto 3306 no esté bloqueado

### Error "Cannot find module"

1. Elimina la carpeta `node_modules`
2. Elimina el archivo `package-lock.json`
3. Ejecuta `npm install` nuevamente

### La página no carga

1. Verifica que el servidor esté corriendo (`npm run dev`)
2. Confirma que el puerto 3000 no esté en uso
3. Revisa la consola del navegador para errores

### No puedo iniciar sesión

1. Verifica que los scripts SQL se hayan ejecutado correctamente
2. Confirma que la tabla `usuarios` tenga datos
3. Revisa que `JWT_SECRET` esté configurado en `.env.local`

## Tecnologías Utilizadas

- **Next.js 15**: Framework de React para aplicaciones web
- **TypeScript**: Tipado estático para JavaScript
- **MySQL**: Base de datos relacional
- **Tailwind CSS v4**: Framework de CSS para diseño
- **shadcn/ui**: Componentes de UI accesibles
- **SWR**: Librería para fetching de datos con caché
- **bcrypt**: Encriptación de contraseñas
- **jsonwebtoken**: Autenticación con JWT
- **jsPDF**: Generación de PDFs para facturas

## Seguridad

- Contraseñas encriptadas con bcrypt
- Autenticación con JWT almacenado en cookies httpOnly
- Validación de permisos en cada endpoint
- Protección de rutas con middleware
- Validación de datos en frontend y backend
- Prevención de SQL injection con consultas parametrizadas

## Mantenimiento

### Backup de la Base de Datos

1. Abre phpMyAdmin
2. Selecciona la base de datos `sistema_inventario`
3. Haz clic en "Exportar"
4. Selecciona "Rápido" y formato "SQL"
5. Haz clic en "Continuar"
6. Guarda el archivo en un lugar seguro

### Actualizar Datos

Para modificar la estructura de la base de datos:

1. Crea un nuevo archivo SQL en la carpeta `scripts/`
2. Nómbralo con un número secuencial (ej: `03-agregar-campo.sql`)
3. Ejecuta el script en phpMyAdmin

## Soporte

Si encuentras algún problema o tienes preguntas:

1. Revisa la sección de "Solución de Problemas"
2. Verifica que todos los pasos de instalación se hayan completado
3. Confirma que XAMPP esté corriendo correctamente

## Licencia

Este proyecto es de código abierto y está disponible para uso educativo y comercial.

---

**Desarrollado con Next.js y MySQL para XAMPP**
