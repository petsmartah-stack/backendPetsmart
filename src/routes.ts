import { Router } from "express";
import {
  register,
  getUser,
  login,
  userMe,
  getUsers,
  updateUser,
  deleteUser,
  logout,
} from "./controllers/usuario";
import { getSucursal } from "./controllers/sucursal";
import {
  deleteCategoria,
  getCategoria,
  postCategoria,
  putCategoria,
} from "./controllers/categorias";
import { authenticateToken } from "./middleware/authMiddleware";
import {
  deleteMarca,
  getMarca,
  postMarca,
  putMarca,
} from "./controllers/marca";
import {
  createCliente,
  deleteCliente,
  getCliente,
  getClienteMascotas,
  getClientes,
  updateCliente,
} from "./controllers/cliente";
import {
  createProveedor,
  deleteProveedor,
  getProveedor,
  getProveedores,
  updateProveedor,
} from "./controllers/proveedor";
import { upload } from "./middleware/multer";

import {
  createProducto,
  deleteProducto,
  getProducto,
  getProductoConLotes,
  getProductoList,
  updateProducto,
} from "./controllers/producto";
import {
  deleteServicios,
  getServicios,
  postServicios,
  putServicios,
} from "./controllers/servicio";
import {
  deleteExtras,
  getExtras,
  postExtras,
  putExtras,
} from "./controllers/extra";
import {
  createCorte,
  deleteCorte,
  getAllCortes,
  getCorteById,
  updateCorte,
} from "./controllers/corte";
import {
  deleteAgenda,
  enviarRecordatorioAgenda,
  getAgenda,
  getAgendaToday,
  postAgenda,
  putAgenda,
} from "./controllers/agenda";
import {
  createCompra,
  deleteCompra,
  getAllCompra,
  getCompraById,
  updateCompra,
} from "./controllers/compra";
import { obtenerArqueo } from "./controllers/arqueo";
import {
  deleteGastos,
  getGastos,
  getGastosPeluqueria,
  postGastosPeluqueria,
  postGastosTienda,
  putGastosPeluqueria,
  putGastosTienda,
} from "./controllers/gastos";
import { eliminarVenta, getAllVentas, saveVenta, updateVenta } from "./controllers/ventas";
import { UnidadesController } from "./controllers/unidades";
import { deleteVentaRegateo, getAllVentasRegateo, getProductRegateo, postProductRegateo, saveVentaRegateo, updateVentaRegateo } from "./controllers/ventaRegateo";
import * as ComprobanteController from "./controllers/comprobante";

const userRouter = Router();

userRouter.get("/user", getUser);
userRouter.post("/login", login);

userRouter.get("/comprobante/:token", ComprobanteController.descargarComprobante);

//arqueo
userRouter.get("/arqueo", obtenerArqueo);
userRouter.post("/registro", register);
userRouter.use(authenticateToken);

userRouter.post("/comprobante/generar/:ventaId", ComprobanteController.generarComprobante);

//usuario
userRouter.get("/usuario", getUsers);
userRouter.put("/usuario/:id", updateUser);
userRouter.delete("/usuario/:id", deleteUser);

userRouter.get("/sucursal", getSucursal);

//cliente
userRouter.get("/cliente", getClientes);
userRouter.post("/cliente", createCliente);
userRouter.get("/cliente/:id", getCliente);
userRouter.put("/cliente/:id", updateCliente);
userRouter.delete("/cliente/:id", deleteCliente);
userRouter.get("/clienteMascota", getClienteMascotas);

//proveedor
userRouter.get("/proveedor", getProveedores);
userRouter.post("/proveedor", createProveedor);
userRouter.get("/proveedor/:id", getProveedor);
userRouter.put("/proveedor/:id", updateProveedor);
userRouter.delete("/proveedor/:id", deleteProveedor);

//categorias
userRouter.get("/categoria", getCategoria);
userRouter.post("/categoria", postCategoria);
userRouter.put("/categoria/:id", putCategoria);
userRouter.delete("/categoria/:id", deleteCategoria);

//marcas
userRouter.get("/marca", getMarca);
userRouter.post("/marca", postMarca);
userRouter.put("/marca/:id", putMarca);
userRouter.delete("/marca/:id", deleteMarca);

//compras
userRouter.get("/compras", getAllCompra);
userRouter.get("/compras/:id", getCompraById);
userRouter.post("/compras", createCompra);
userRouter.put("/compras/:id", updateCompra);
userRouter.delete("/compras/:id", deleteCompra);

userRouter.get("/me", authenticateToken, userMe);
userRouter.get("/logout", logout);

//producto
userRouter.post("/producto", upload.single("foto"), createProducto);
userRouter.get("/producto", getProducto);
userRouter.get("/productoLote/:id", getProductoConLotes);
userRouter.get("/producto/:id", getProducto);
userRouter.delete("/producto/:id", deleteProducto);
userRouter.put("/producto/:id", upload.single("foto"), updateProducto);
userRouter.get("/productoList", getProductoList);

//----------------------------------------------Corte-----------------------------------------------

//Servicio
userRouter.get("/servicio", getServicios);
userRouter.post("/servicio", postServicios);
userRouter.put("/servicio/:id", putServicios);
userRouter.delete("/servicio/:id", deleteServicios);

//Extras
userRouter.get("/extra", getExtras);
userRouter.post("/extra", postExtras);
userRouter.put("/extra/:id", putExtras);
userRouter.delete("/extra/:id", deleteExtras);

//corte
userRouter.post("/corte", createCorte);
userRouter.get("/corte/:id", getCorteById);
userRouter.put("/corte/:id", updateCorte);
userRouter.get("/corte", getAllCortes);
userRouter.delete("/corte/:id", deleteCorte);

//agendas
userRouter.get("/agenda", getAgenda);
userRouter.get("/agendaToday", getAgendaToday);
userRouter.post("/agenda", postAgenda);
userRouter.put("/agenda/:id", putAgenda);
userRouter.delete("/agenda/:id", deleteAgenda);



//gastos
userRouter.get("/gasto", getGastos);
userRouter.get("/gastoPeluqueria", getGastosPeluqueria);
userRouter.post("/gasto", postGastosTienda);
userRouter.post("/gastoPeluqueria", postGastosPeluqueria);
userRouter.put("/gasto/:id", putGastosTienda);
userRouter.put("/gastoPeluqueria/:id", putGastosPeluqueria);
userRouter.delete("/gasto/:id", deleteGastos);

// ventas
userRouter.get("/ventas", getAllVentas);
userRouter.post("/ventas", saveVenta);
userRouter.put("/ventas/:id", updateVenta);
userRouter.delete("/ventas/:id", eliminarVenta);

// unidades
userRouter.post("/unidades", UnidadesController.createUnidad);
userRouter.get("/unidades", UnidadesController.listUnidad);

// productos regateo y ventas regateo
userRouter.post('/productoRegateo/:id', postProductRegateo);
userRouter.get('/productoRegateo', getProductRegateo);
userRouter.get('/ventaRegateo', getAllVentasRegateo);
userRouter.post('/ventaRegateo', saveVentaRegateo);
userRouter.put('/ventaRegateo/:id', updateVentaRegateo);
userRouter.delete('/ventaRegateo/:id', deleteVentaRegateo);

export { userRouter };