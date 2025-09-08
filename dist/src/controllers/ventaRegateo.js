"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteVentaRegateo = exports.updateVentaRegateo = exports.saveVentaRegateo = exports.getAllVentasRegateo = exports.getProductRegateo = exports.postProductRegateo = void 0;
const comprobante_1 = require("../services/comprobante");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const postProductRegateo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id, idSucursal = 1 } = req.params;
        const producto = yield prismaInstans_1.default.producto.findUnique({
            where: {
                id: Number(id)
            }
        });
        if (!producto) {
            res.json({
                status: 404,
                message: "Producto no encontrado"
            });
            return;
        }
        if (producto.medida == null || producto.unidadMedida == null) {
            res.json({
                status: 400,
                message: "El producto no tiene medida o unidad definida"
            });
            return;
        }
        const gramos = producto.unidadMedida === "Gramos" ? producto.medida : (producto === null || producto === void 0 ? void 0 : producto.medida) * 1000;
        const stock = yield prismaInstans_1.default.stock.findUnique({
            where: {
                idProducto_idSucursal: { idProducto: producto.id, idSucursal: Number(idSucursal) }
            }
        });
        if (!stock || stock.cantidad <= 0) {
            res.json({ status: 400, message: "No hay stock disponible" });
            return;
        }
        let cantidadRestar = 1;
        let lotes = yield prismaInstans_1.default.lote.findMany({
            where: { idProducto: producto.id, idSucursal: Number(idSucursal), cantidadActual: { gt: 0 } },
            orderBy: { fechaIngreso: "asc" }
        });
        for (let lote of lotes) {
            if (cantidadRestar <= 0)
                break;
            if (lote.cantidadActual >= cantidadRestar) {
                yield prismaInstans_1.default.lote.update({
                    where: { id: lote.id },
                    data: { cantidadActual: { decrement: cantidadRestar } }
                });
                cantidadRestar = 0;
            }
            else {
                yield prismaInstans_1.default.lote.update({
                    where: { id: lote.id },
                    data: { cantidadActual: 0 }
                });
                cantidadRestar -= lote.cantidadActual;
            }
        }
        if (cantidadRestar > 0) {
            res.json({ status: 400, message: "Stock insuficiente en lotes" });
            return;
        }
        yield prismaInstans_1.default.stock.update({
            where: { idProducto_idSucursal: { idProducto: producto.id, idSucursal: Number(idSucursal) } },
            data: { cantidad: { decrement: 1 } }
        });
        const existente = yield prismaInstans_1.default.productoRegateo.findFirst({
            where: { nombre: producto.nombre }
        });
        let productoRegateo;
        if (existente) {
            productoRegateo = yield prismaInstans_1.default.productoRegateo.update({
                where: { id: existente.id },
                data: { medida: ((_a = existente.medida) !== null && _a !== void 0 ? _a : 0) + gramos }
            });
        }
        else {
            productoRegateo = yield prismaInstans_1.default.productoRegateo.create({
                data: {
                    descripcion: producto.descripcion,
                    foto: producto.foto,
                    nombre: producto.nombre,
                    medida: gramos
                }
            });
        }
        const response = {
            data: productoRegateo,
            message: 'Producto agregado correctamente',
            status: 200
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al crear producto:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.postProductRegateo = postProductRegateo;
const getProductRegateo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const productoRegateo = yield prismaInstans_1.default.productoRegateo.findMany({
            orderBy: {
                id: 'desc'
            }
        });
        if (!productoRegateo || productoRegateo.length === 0) {
            res.json({
                status: 404,
                message: "Productos no encontrados"
            });
            return;
        }
        const productosConFoto = productoRegateo.map((producto) => (Object.assign(Object.assign({}, producto), { foto: producto.foto })));
        const response = {
            data: productosConFoto,
            message: "Productos obtenidos correctamente",
            status: 200
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al obtener productos:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.getProductRegateo = getProductRegateo;
const getAllVentasRegateo = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const venta = yield prismaInstans_1.default.venta.findMany({
            where: {
                VentaRegateo: {
                    some: {}
                }
            },
            orderBy: {
                fecha: 'desc'
            },
            include: {
                cliente: true,
                VentaRegateo: {
                    include: {
                        productoRegateo: true
                    }
                }
            },
        });
        const response = {
            data: venta,
            message: 'Ventas recuperadas correctamente',
            status: 200
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al obtener compras:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.getAllVentasRegateo = getAllVentasRegateo;
const saveVentaRegateo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { idCliente, idSucursal, tipoPago, usuarioId, total, descuento = 0, tipoDescuento = null, productos } = req.body;
        if (!idCliente || !idSucursal || !tipoPago || !usuarioId || !total || !productos || productos.length === 0) {
            res.status(400).json({ message: "Faltan datos necesarios." });
            return;
        }
        for (const producto of productos) {
            const productoRegateo = yield prismaInstans_1.default.productoRegateo.findUnique({
                where: { id: Number(producto.idProductoRegateo) }
            });
            if (!productoRegateo) {
                res.status(404).json({ message: `Producto Regateo con ID ${producto.idProductoRegateo} no encontrado.` });
                return;
            }
            if (!productoRegateo.medida || productoRegateo.medida <= 0) {
                res.status(400).json({ message: `Ya no queda stock para el producto ${productoRegateo.nombre}` });
                return;
            }
            if (productoRegateo.medida < producto.cantidadVenta) {
                res.status(400).json({
                    message: `Stock insuficiente para el producto ${productoRegateo.nombre}. Disponible: ${productoRegateo.medida}`
                });
                return;
            }
        }
        const nuevaVenta = yield prismaInstans_1.default.venta.create({
            data: {
                fecha: new Date(),
                total: Number(total),
                idSucursal: Number(idSucursal),
                idCliente: Number(idCliente),
                tipoPago,
                descuento: descuento ? Number(descuento) : null,
                tipoDescuento,
                usuarioId: Number(usuarioId),
                VentaRegateo: {
                    create: productos.map((item) => ({
                        idProductoRegateo: Number(item.idProductoRegateo),
                        cantidadVenta: Number(item.cantidadVenta),
                        precioUnitario: Number(item.precioUnitario),
                        subTotal: Number(item.subTotal),
                    }))
                }
            },
            include: {
                VentaRegateo: {
                    include: {
                        productoRegateo: true
                    }
                }
            }
        });
        for (const detalle of nuevaVenta.VentaRegateo) {
            yield prismaInstans_1.default.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: {
                        decrement: detalle.cantidadVenta
                    }
                }
            });
        }
        const ventaCompleta = yield prismaInstans_1.default.venta.findUnique({
            where: { id: nuevaVenta.id },
            include: {
                VentaRegateo: {
                    include: {
                        productoRegateo: {
                            select: {
                                nombre: true,
                                descripcion: true,
                                foto: true,
                                medida: true
                            }
                        }
                    }
                },
                cliente: {
                    select: { nombre: true, correo: true, telefono: true }
                },
                sucursal: {
                    select: { nombre: true, direcion: true }
                },
                Usuario: {
                    select: { nombre: true }
                }
            }
        });
        let comprobante = null;
        try {
            comprobante = yield (0, comprobante_1.generarComprobanteVenta)(nuevaVenta.id);
        }
        catch (comprobanteError) {
            console.error('Error generando comprobante (venta exitosa):', comprobanteError);
        }
        const response = {
            data: Object.assign(Object.assign({}, ventaCompleta), { comprobante: comprobante }),
            message: "Se realizó la venta con éxito",
            status: 200
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error("Error al crear ventaRegateo:", error);
        res.status(500).json({ message: "Error en el servidor", error });
    }
});
exports.saveVentaRegateo = saveVentaRegateo;
const updateVentaRegateo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        const { idCliente, idSucursal, tipoPago, usuarioId, total, descuento = 0, tipoDescuento = null, productos } = req.body;
        const ventaExistente = yield prismaInstans_1.default.venta.findUnique({
            where: { id: Number(id) },
            include: { VentaRegateo: true }
        });
        if (!ventaExistente) {
            res.status(404).json({ message: "Venta no encontrada." });
            return;
        }
        for (const detalle of ventaExistente.VentaRegateo) {
            yield prismaInstans_1.default.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: { increment: detalle.cantidadVenta }
                }
            });
        }
        for (const producto of productos) {
            const productoRegateo = yield prismaInstans_1.default.productoRegateo.findUnique({
                where: { id: Number(producto.idProductoRegateo) }
            });
            if (!productoRegateo) {
                res.status(404).json({ message: `Producto Regateo con ID ${producto.idProductoRegateo} no encontrado.` });
                return;
            }
            if (!productoRegateo.medida || productoRegateo.medida < producto.cantidadVenta) {
                res.status(400).json({
                    message: `Stock insuficiente para el producto ${productoRegateo.nombre}. Disponible: ${(_a = productoRegateo.medida) !== null && _a !== void 0 ? _a : 0}`
                });
                return;
            }
        }
        yield prismaInstans_1.default.ventaRegateo.deleteMany({
            where: { idVenta: Number(id) }
        });
        const ventaActualizada = yield prismaInstans_1.default.venta.update({
            where: { id: Number(id) },
            data: {
                idCliente: Number(idCliente),
                idSucursal: Number(idSucursal),
                tipoPago,
                usuarioId: Number(usuarioId),
                total: Number(total),
                descuento: descuento ? Number(descuento) : null,
                tipoDescuento,
                VentaRegateo: {
                    create: productos.map((item) => ({
                        idProductoRegateo: Number(item.idProductoRegateo),
                        cantidadVenta: Number(item.cantidadVenta),
                        precioUnitario: Number(item.precioUnitario),
                        subTotal: Number(item.subTotal),
                    }))
                }
            },
            include: {
                VentaRegateo: { include: { productoRegateo: true } }
            }
        });
        for (const detalle of ventaActualizada.VentaRegateo) {
            yield prismaInstans_1.default.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: { decrement: detalle.cantidadVenta }
                }
            });
        }
        res.status(200).json({ status: 200, message: "Venta actualizada con éxito", data: ventaActualizada });
    }
    catch (error) {
        console.error("Error al actualizar ventaRegateo:", error);
        res.status(500).json({ message: "Error en el servidor", error });
    }
});
exports.updateVentaRegateo = updateVentaRegateo;
const deleteVentaRegateo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const ventaExistente = yield prismaInstans_1.default.venta.findUnique({
            where: { id: Number(id) },
            include: { VentaRegateo: true }
        });
        if (!ventaExistente) {
            res.status(404).json({ message: "Venta no encontrada." });
            return;
        }
        for (const detalle of ventaExistente.VentaRegateo) {
            yield prismaInstans_1.default.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: { increment: detalle.cantidadVenta }
                }
            });
        }
        yield prismaInstans_1.default.venta.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ message: "Venta eliminada con éxito", status: 200, data: ventaExistente.id });
    }
    catch (error) {
        console.error("Error al eliminar ventaRegateo:", error);
        res.status(500).json({ message: "Error en el servidor", error });
    }
});
exports.deleteVentaRegateo = deleteVentaRegateo;
