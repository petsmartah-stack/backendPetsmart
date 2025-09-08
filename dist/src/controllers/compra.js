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
exports.deleteCompra = exports.updateCompra = exports.createCompra = exports.getCompraById = exports.getAllCompra = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getAllCompra = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const compra = yield prismaInstans_1.default.compra.findMany({
            orderBy: {
                fecha: 'desc'
            },
            include: {
                proveedor: true,
                DetalleCompra: {
                    include: {
                        producto: true
                    }
                }
            },
        });
        const response = {
            data: compra,
            message: messages_1.Messages.compras.GET,
            status: 200
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al obtener compras:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.getAllCompra = getAllCompra;
const getCompraById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const compra = yield prismaInstans_1.default.compra.findUnique({
            where: { id: Number(id) },
            include: {
                proveedor: true,
                DetalleCompra: {
                    include: {
                        producto: true
                    }
                }
            },
        });
        if (!compra) {
            res.status(404).json({ message: "Compra no encontrado." });
            return;
        }
        const response = {
            data: compra,
            status: 200,
            message: messages_1.Messages.compras.GETUNIQUET
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al obtener corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.getCompraById = getCompraById;
const createCompra = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { idProveedor, metodoPago, total, productos, idSucursal = 1 } = req.body;
        if (!idProveedor || !total || !productos || productos.length === 0) {
            res.json({ message: "Faltan datos necesarios." });
        }
        const nuevaCompra = yield prismaInstans_1.default.compra.create({
            data: {
                fecha: new Date,
                idProveedor: Number(idProveedor),
                metodoPago,
                total: Number(total),
                DetalleCompra: {
                    create: productos.map((item) => {
                        var _a;
                        return ({
                            idProducto: Number(item.idProducto),
                            cantidad: Number(item.cantidad),
                            precioUnitario: Number(item.precioUnitario),
                            subTotal: Number(item.subTotal),
                            detalle: (_a = item.detalle) !== null && _a !== void 0 ? _a : "",
                            fechaVencimiento: item.fechaVencimiento ? new Date(item.fechaVencimiento) : null,
                        });
                    }),
                },
            },
            include: {
                DetalleCompra: true
            }
        });
        for (const detalleCompra of nuevaCompra.DetalleCompra) {
            const numeroLote = `COMP-${nuevaCompra.id}-PROD-${detalleCompra.idProducto}`;
            const nuevoLote = yield prismaInstans_1.default.lote.create({
                data: {
                    numeroLote,
                    idProducto: detalleCompra.idProducto,
                    idSucursal: Number(idSucursal),
                    cantidadInicial: detalleCompra.cantidad,
                    cantidadActual: detalleCompra.cantidad,
                    fechaVence: detalleCompra.fechaVencimiento,
                    precioCompra: detalleCompra.precioUnitario,
                    fechaIngreso: new Date(),
                }
            });
            yield prismaInstans_1.default.detalleCompra.update({
                where: { id: detalleCompra.id },
                data: { idLote: nuevoLote.id }
            });
            const stockExistente = yield prismaInstans_1.default.stock.findFirst({
                where: {
                    idProducto: detalleCompra.idProducto,
                    idSucursal: Number(idSucursal)
                },
            });
            if (stockExistente) {
                yield prismaInstans_1.default.stock.update({
                    where: { id: stockExistente.id },
                    data: {
                        cantidad: {
                            increment: detalleCompra.cantidad,
                        },
                    },
                });
            }
            else {
                yield prismaInstans_1.default.stock.create({
                    data: {
                        idProducto: detalleCompra.idProducto,
                        idSucursal: Number(idSucursal),
                        cantidad: detalleCompra.cantidad,
                    },
                });
            }
        }
        const compraCompleta = yield prismaInstans_1.default.compra.findUnique({
            where: { id: nuevaCompra.id },
            include: {
                DetalleCompra: {
                    include: {
                        lote: true,
                        producto: {
                            select: { nombre: true }
                        }
                    }
                },
                proveedor: {
                    select: { nombre: true }
                }
            }
        });
        const response = {
            data: compraCompleta,
            message: messages_1.Messages.compras.POST,
            status: 200
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error("Error al crear compra:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.createCompra = createCompra;
const updateCompra = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { idProveedor, metodoPago, total, productos, idSucursal = 1 } = req.body;
    try {
        const compraExistente = yield prismaInstans_1.default.compra.findUnique({
            where: { id: Number(id) },
            include: {
                DetalleCompra: {
                    include: { lote: true }
                }
            }
        });
        if (!compraExistente) {
            res.status(404).json({ message: "Compra no encontrada" });
            return;
        }
        if (productos && Array.isArray(productos)) {
            // 1. Revertir stock y eliminar lotes de la compra anterior
            for (const detalleAnterior of compraExistente.DetalleCompra) {
                // Eliminar el lote asociado (esto también ajusta el stock)
                if (detalleAnterior.lote) {
                    // Reducir stock por la cantidad del lote eliminado
                    const stockExistente = yield prismaInstans_1.default.stock.findFirst({
                        where: {
                            idProducto: detalleAnterior.idProducto,
                            idSucursal: 1
                        }
                    });
                    if (stockExistente) {
                        yield prismaInstans_1.default.stock.update({
                            where: { id: stockExistente.id },
                            data: {
                                cantidad: {
                                    decrement: detalleAnterior.lote.cantidadActual
                                }
                            }
                        });
                    }
                    // Eliminar el lote
                    yield prismaInstans_1.default.lote.delete({
                        where: { id: detalleAnterior.lote.id }
                    });
                }
            }
            // 2. Eliminar detalles anteriores
            yield prismaInstans_1.default.detalleCompra.deleteMany({
                where: { idCompra: Number(id) }
            });
            // 3. Actualizar la compra con nuevos detalles
            const compraActualizada = yield prismaInstans_1.default.compra.update({
                where: { id: Number(id) },
                data: {
                    idProveedor: idProveedor !== undefined ? Number(idProveedor) : compraExistente.idProveedor,
                    metodoPago: metodoPago !== null && metodoPago !== void 0 ? metodoPago : compraExistente.metodoPago,
                    total: total !== undefined ? Number(total) : compraExistente.total,
                    DetalleCompra: {
                        create: productos.map((item) => {
                            var _a;
                            return ({
                                idProducto: Number(item.idProducto),
                                cantidad: Number(item.cantidad),
                                precioUnitario: Number(item.precioUnitario),
                                subTotal: Number(item.subTotal),
                                detalle: (_a = item.detalle) !== null && _a !== void 0 ? _a : "",
                                fechaVencimiento: item.fechaVencimiento ? new Date(item.fechaVencimiento) : null,
                            });
                        })
                    }
                },
                include: {
                    DetalleCompra: true
                }
            });
            // 4. Crear nuevos lotes y actualizar stock
            for (const detalleCompra of compraActualizada.DetalleCompra) {
                // Crear nuevo lote
                const numeroLote = `COMP-${compraActualizada.id}-PROD-${detalleCompra.idProducto}-UPD-${Date.now()}`;
                const nuevoLote = yield prismaInstans_1.default.lote.create({
                    data: {
                        numeroLote,
                        idSucursal: Number(idSucursal),
                        idProducto: detalleCompra.idProducto,
                        cantidadInicial: detalleCompra.cantidad,
                        cantidadActual: detalleCompra.cantidad,
                        fechaVence: detalleCompra.fechaVencimiento,
                        precioCompra: detalleCompra.precioUnitario,
                        fechaIngreso: new Date(),
                    }
                });
                // Conectar lote con detalle
                yield prismaInstans_1.default.detalleCompra.update({
                    where: { id: detalleCompra.id },
                    data: { idLote: nuevoLote.id }
                });
                // Actualizar stock
                const stockExistente = yield prismaInstans_1.default.stock.findFirst({
                    where: {
                        idProducto: detalleCompra.idProducto,
                        idSucursal: 1
                    }
                });
                if (stockExistente) {
                    yield prismaInstans_1.default.stock.update({
                        where: { id: stockExistente.id },
                        data: {
                            cantidad: {
                                increment: detalleCompra.cantidad
                            }
                        }
                    });
                }
                else {
                    yield prismaInstans_1.default.stock.create({
                        data: {
                            idProducto: detalleCompra.idProducto,
                            idSucursal: 1,
                            cantidad: detalleCompra.cantidad
                        }
                    });
                }
            }
            // 5. Obtener respuesta completa
            const compraFinal = yield prismaInstans_1.default.compra.findUnique({
                where: { id: Number(id) },
                include: {
                    DetalleCompra: {
                        include: {
                            lote: true,
                            producto: {
                                select: { nombre: true }
                            }
                        }
                    },
                    proveedor: {
                        select: { nombre: true }
                    }
                }
            });
            const response = {
                data: compraFinal,
                message: messages_1.Messages.compras.PUT,
                status: 200
            };
            res.status(200).json(response);
        }
        else {
            const compraActualizada = yield prismaInstans_1.default.compra.update({
                where: { id: Number(id) },
                data: {
                    idProveedor: idProveedor !== undefined ? Number(idProveedor) : compraExistente.idProveedor,
                    metodoPago: metodoPago !== null && metodoPago !== void 0 ? metodoPago : compraExistente.metodoPago,
                    total: total !== undefined ? Number(total) : compraExistente.total,
                },
                include: {
                    DetalleCompra: {
                        include: {
                            lote: true,
                            producto: {
                                select: { nombre: true }
                            }
                        }
                    }
                }
            });
            const response = {
                data: compraActualizada,
                message: messages_1.Messages.compras.PUT,
                status: 200
            };
            res.status(200).json(response);
        }
    }
    catch (error) {
        console.error("Error al actualizar compra:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
});
exports.updateCompra = updateCompra;
const deleteCompra = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const compraId = Number(id);
        yield prismaInstans_1.default.detalleCompra.deleteMany({
            where: {
                idCompra: compraId
            }
        });
        const compraEliminada = yield prismaInstans_1.default.compra.delete({
            where: {
                id: compraId
            }
        });
        const response = {
            data: compraEliminada.id,
            status: 200,
            message: messages_1.Messages.compras.DELETE
        };
        res.json(response);
    }
    catch (error) {
        console.error("Error al eliminar compra:", error);
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.deleteCompra = deleteCompra;
