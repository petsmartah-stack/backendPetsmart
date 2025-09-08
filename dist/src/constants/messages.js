"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Messages = void 0;
exports.Messages = {
    register: {
        400: "Todos los campos son requeridos",
        409: "Usuario ya existe",
        200: "Usuario creado exitosamente",
        500: "Error al crear usuario"
    },
    error: {
        400: "Todos los campos son requeridos",
        409: "Usuario ya existe",
        200: "Usuario creado exitosamente",
        500: "Error interno del servidor"
    },
    login: {
        400: "Usuario y contraseña son requeridos",
        401: "Usuario no encontrado",
        403: "Contraseña incorrecta"
    },
    usuario: {
        200: "Usuarios obtenidos correctamente",
        DELETE: "Usuario eliminado correctamente",
        UPDATE: "Usuario actualizado correctamente",
    },
    sucursal: {
        400: "Todos los campos son requeridos",
        409: "Sucursal ya existe",
        201: "Sucursal creada exitosamente",
        500: "Error interno del servidor",
        200: "Sucursales obtenidos correctamente",
        404: "Sucursal no encontrada",
        error: "Error al obtener sucursal"
    },
    categoria: {
        400: "Todos los campos son requeridos",
        409: "Categoria ya existe",
        PUT: "Categoria modificada correctamente",
        DELETE: "Categoria eliminada correctamente",
        201: "Categoria creada exitosamente",
        500: "Error interno del servidor",
        200: "Categorias obtenidos correctamente",
        404: "Categoria no encontrada",
        error: "Error al obtener categoria"
    },
    marca: {
        400: "Todos los campos son requeridos",
        GET: "Marcas obtenidas correctamente",
        POST: "Marca creada correctamente",
        PUT: "Marca modificada correctamente",
        DELETE: "Marca eliminada correctamente",
        201: "Categoria creada exitosamente",
        500: "Error interno del servidor",
        200: "Categorias obtenidos correctamente",
        404: "Categoria no encontrada",
        error: "Error al obtener marca"
    },
    cliente: {
        400: "Todos los campos son requeridos",
        GET: "Clientes obtenidos correctamente",
        GETUNIQUET: "Cliente encontrado",
        POST: "Cliente creado correctamente",
        PUT: "Cliente modificado correctamente",
        DELETE: "Cliente eliminado correctamente",
        error: "Error al obtener cliente"
    },
    proveedor: {
        400: "Todos los campos son requeridos",
        GET: "Proveedores obtenidos correctamente",
        GETUNIQUET: "Proveedor encontrado",
        POST: "Proveedor creado correctamente",
        PUT: "Proveedor modificado correctamente",
        DELETE: "Proveedor eliminado correctamente",
        error: "Error al obtener sucursal"
    },
    producto: {
        400: "Todos los campos son requeridos",
        GET: "Productos obtenidos correctamente",
        GETUNIQUET: "Producto encontrado",
        POST: "Producto creado correctamente",
        PUT: "Producto modificado correctamente",
        DELETE: "Producto eliminado correctamente",
        error: "Error al obtener sucursal"
    },
    mascota: {
        400: "Todos los campos son requeridos",
        GET: "Mascotas obtenidas correctamente",
        GETUNIQUET: "Mascota encontrada",
        POST: "Mascota creada correctamente",
        PUT: "Mascota modificada correctamente",
        DELETE: "Mascota eliminada correctamente",
    },
    servicios: {
        GET: "Servicios obtenidos correctamente",
        GETUNIQUET: "Servicio encontrado",
        POST: "Servicio creado correctamente",
        PUT: "Servicio modificado correctamente",
        DELETE: "Servicio eliminado correctamente",
    },
    extras: {
        GET: "Extras obtenidos correctamente",
        GETUNIQUET: "Extra encontrado",
        POST: "Extra creado correctamente",
        PUT: "Extra modificado correctamente",
        DELETE: "Extra eliminado correctamente",
    },
    cortes: {
        GET: "Cortes obtenidos correctamente",
        GETUNIQUET: "Corte encontrado",
        POST: "Corte creado correctamente",
        PUT: "Corte modificado correctamente",
        DELETE: "Corte eliminado correctamente",
    },
    agendas: {
        GET: "Citas obtenidas correctamente",
        GETUNIQUET: "Cita encontrado",
        POST: "Cita creado correctamente",
        PUT: "Cita modificado correctamente",
        DELETE: "Cita eliminado correctamente",
    },
    compras: {
        GET: "Compras obtenidos correctamente",
        GETUNIQUET: "Compra encontrado",
        POST: "Compra creada correctamente",
        PUT: "Compra modificada correctamente",
        DELETE: "Compra eliminado correctamente",
    },
    gastos: {
        GET: "Gastos obtenidos correctamente",
        GETUNIQUET: "Gasto encontrado",
        POST: "Gasto creado correctamente",
        PUT: "Gasto modificado correctamente",
        DELETE: "Gasto eliminado correctamente",
    },
    Presentacion: {
        GET: "Presentaciones obtenidos correctamente",
        GETUNIQUET: "Presentacion encontrado",
        POST: "Presentacion creado correctamente",
        PUT: "Presentacion modificado correctamente",
        DELETE: "Presentacion eliminado correctamente",
    },
};
