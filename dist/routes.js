"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = void 0;
const express_1 = require("express");
const usuario_1 = require("./controllers/usuario");
const sucursal_1 = require("./controllers/sucursal");
const categorias_1 = require("./controllers/categorias");
const authMiddleware_1 = require("./middleware/authMiddleware");
const marca_1 = require("./controllers/marca");
const cliente_1 = require("./controllers/cliente");
const proveedor_1 = require("./controllers/proveedor");
const multer_1 = require("./middleware/multer");
const producto_1 = require("./controllers/producto");
const servicio_1 = require("./controllers/servicio");
const extra_1 = require("./controllers/extra");
const corte_1 = require("./controllers/corte");
const agenda_1 = require("./controllers/agenda");
const compra_1 = require("./controllers/compra");
const arqueo_1 = require("./controllers/arqueo");
const gastos_1 = require("./controllers/gastos");
const ventas_1 = require("./controllers/ventas");
const unidades_1 = require("./controllers/unidades");
const ventaRegateo_1 = require("./controllers/ventaRegateo");
const ComprobanteController = __importStar(require("./controllers/comprobante"));
const userRouter = (0, express_1.Router)();
exports.userRouter = userRouter;
userRouter.get("/user", usuario_1.getUser);
userRouter.post("/login", usuario_1.login);
userRouter.get("/comprobante/:token", ComprobanteController.descargarComprobante);
//arqueo
userRouter.get("/arqueo", arqueo_1.obtenerArqueo);
userRouter.post("/registro", usuario_1.register);
userRouter.use(authMiddleware_1.authenticateToken);
userRouter.post("/comprobante/generar/:ventaId", ComprobanteController.generarComprobante);
//usuario
userRouter.get("/usuario", usuario_1.getUsers);
userRouter.put("/usuario/:id", usuario_1.updateUser);
userRouter.delete("/usuario/:id", usuario_1.deleteUser);
userRouter.get("/sucursal", sucursal_1.getSucursal);
//cliente
userRouter.get("/cliente", cliente_1.getClientes);
userRouter.post("/cliente", cliente_1.createCliente);
userRouter.get("/cliente/:id", cliente_1.getCliente);
userRouter.put("/cliente/:id", cliente_1.updateCliente);
userRouter.delete("/cliente/:id", cliente_1.deleteCliente);
userRouter.get("/clienteMascota", cliente_1.getClienteMascotas);
//proveedor
userRouter.get("/proveedor", proveedor_1.getProveedores);
userRouter.post("/proveedor", proveedor_1.createProveedor);
userRouter.get("/proveedor/:id", proveedor_1.getProveedor);
userRouter.put("/proveedor/:id", proveedor_1.updateProveedor);
userRouter.delete("/proveedor/:id", proveedor_1.deleteProveedor);
//categorias
userRouter.get("/categoria", categorias_1.getCategoria);
userRouter.post("/categoria", categorias_1.postCategoria);
userRouter.put("/categoria/:id", categorias_1.putCategoria);
userRouter.delete("/categoria/:id", categorias_1.deleteCategoria);
//marcas
userRouter.get("/marca", marca_1.getMarca);
userRouter.post("/marca", marca_1.postMarca);
userRouter.put("/marca/:id", marca_1.putMarca);
userRouter.delete("/marca/:id", marca_1.deleteMarca);
//compras
userRouter.get("/compras", compra_1.getAllCompra);
userRouter.get("/compras/:id", compra_1.getCompraById);
userRouter.post("/compras", compra_1.createCompra);
userRouter.put("/compras/:id", compra_1.updateCompra);
userRouter.delete("/compras/:id", compra_1.deleteCompra);
userRouter.get("/me", authMiddleware_1.authenticateToken, usuario_1.userMe);
userRouter.get("/logout", usuario_1.logout);
//producto
userRouter.post("/producto", multer_1.upload.single("foto"), producto_1.createProducto);
userRouter.get("/producto", producto_1.getProducto);
userRouter.get("/productoLote/:id", producto_1.getProductoConLotes);
userRouter.get("/producto/:id", producto_1.getProducto);
userRouter.delete("/producto/:id", producto_1.deleteProducto);
userRouter.put("/producto/:id", multer_1.upload.single("foto"), producto_1.updateProducto);
userRouter.get("/productoList", producto_1.getProductoList);
//----------------------------------------------Corte-----------------------------------------------
//Servicio
userRouter.get("/servicio", servicio_1.getServicios);
userRouter.post("/servicio", servicio_1.postServicios);
userRouter.put("/servicio/:id", servicio_1.putServicios);
userRouter.delete("/servicio/:id", servicio_1.deleteServicios);
//Extras
userRouter.get("/extra", extra_1.getExtras);
userRouter.post("/extra", extra_1.postExtras);
userRouter.put("/extra/:id", extra_1.putExtras);
userRouter.delete("/extra/:id", extra_1.deleteExtras);
//corte
userRouter.post("/corte", corte_1.createCorte);
userRouter.get("/corte/:id", corte_1.getCorteById);
userRouter.put("/corte/:id", corte_1.updateCorte);
userRouter.get("/corte", corte_1.getAllCortes);
userRouter.delete("/corte/:id", corte_1.deleteCorte);
//agendas
userRouter.get("/agenda", agenda_1.getAgenda);
userRouter.get("/agendaToday", agenda_1.getAgendaToday);
userRouter.post("/agenda", agenda_1.postAgenda);
userRouter.put("/agenda/:id", agenda_1.putAgenda);
userRouter.delete("/agenda/:id", agenda_1.deleteAgenda);
//gastos
userRouter.get("/gasto", gastos_1.getGastos);
userRouter.get("/gastoPeluqueria", gastos_1.getGastosPeluqueria);
userRouter.post("/gasto", gastos_1.postGastosTienda);
userRouter.post("/gastoPeluqueria", gastos_1.postGastosPeluqueria);
userRouter.put("/gasto/:id", gastos_1.putGastosTienda);
userRouter.put("/gastoPeluqueria/:id", gastos_1.putGastosPeluqueria);
userRouter.delete("/gasto/:id", gastos_1.deleteGastos);
// ventas
userRouter.get("/ventas", ventas_1.getAllVentas);
userRouter.post("/ventas", ventas_1.saveVenta);
userRouter.put("/ventas/:id", ventas_1.updateVenta);
userRouter.delete("/ventas/:id", ventas_1.eliminarVenta);
// unidades
userRouter.post("/unidades", unidades_1.UnidadesController.createUnidad);
userRouter.get("/unidades", unidades_1.UnidadesController.listUnidad);
// productos regateo y ventas regateo
userRouter.post('/productoRegateo/:id', ventaRegateo_1.postProductRegateo);
userRouter.get('/productoRegateo', ventaRegateo_1.getProductRegateo);
userRouter.get('/ventaRegateo', ventaRegateo_1.getAllVentasRegateo);
userRouter.post('/ventaRegateo', ventaRegateo_1.saveVentaRegateo);
userRouter.put('/ventaRegateo/:id', ventaRegateo_1.updateVentaRegateo);
userRouter.delete('/ventaRegateo/:id', ventaRegateo_1.deleteVentaRegateo);
