"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validarStockDetalle = void 0;
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const validarStockDetalle = async (detalle, idSucursal) => {
    const errores = [];
    const detallesConvertidos = [];
    for (const item of detalle) {
        const stock = await prismaInstans_1.default.stock.findFirst({
            where: {
                idProducto: item.idProducto,
                idSucursal: idSucursal,
            },
            include: {
                producto: {
                    select: {},
                },
            },
        });
        if (!stock) {
            errores.push(`No se encontró stock para el producto ID ${item.idProducto} en la sucursal ${idSucursal}`);
            continue;
        }
        const CANTIDAD_STOCK_DISPONIBLE = stock.cantidad;
        const UNIDAD_VENTA = item.unidad_venta;
        const CANTIDAD_VENTA = item.cantidad_venta;
    }
    if (errores.length > 0) {
        return { ok: false, errores };
    }
    return {
        ok: true,
        detalles: detallesConvertidos,
    };
};
exports.validarStockDetalle = validarStockDetalle;
