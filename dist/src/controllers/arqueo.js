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
exports.obtenerArqueo = void 0;
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const obtenerArqueo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { tipo, fecha, mes, anio, idSucursal } = req.query;
        // Validación de parámetros
        if (!tipo || !idSucursal) {
            res.status(400).json({ error: 'Tipo de consulta e ID de sucursal son requeridos' });
            return;
        }
        const sucursalId = Number(idSucursal);
        if (isNaN(sucursalId)) {
            res.status(400).json({ error: 'ID de sucursal debe ser un número válido' });
            return;
        }
        // Función para crear fecha local sin problemas de zona horaria
        const crearFechaLocal = (fechaStr) => {
            const [year, month, day] = fechaStr.split('-').map(Number);
            return new Date(year, month - 1, day); // month - 1 porque los meses en Date van de 0-11
        };
        // Cálculo de fechas
        let fechaInicio;
        let fechaFin;
        if (tipo === 'dia') {
            if (!fecha) {
                res.status(400).json({ error: 'Fecha es requerida para consulta diaria' });
                return;
            }
            // Crear fecha local para evitar problemas de zona horaria
            const fechaLocal = crearFechaLocal(fecha);
            // Inicio del día: 00:00:00
            fechaInicio = new Date(fechaLocal.getFullYear(), fechaLocal.getMonth(), fechaLocal.getDate(), 0, 0, 0, 0);
            // Fin del día: 23:59:59.999
            fechaFin = new Date(fechaLocal.getFullYear(), fechaLocal.getMonth(), fechaLocal.getDate(), 23, 59, 59, 999);
        }
        else if (tipo === 'mes') {
            if (!mes || !anio) {
                res.status(400).json({ error: 'Mes y año son requeridos para consulta mensual' });
                return;
            }
            const mesNum = Number(mes);
            const anioNum = Number(anio);
            if (isNaN(mesNum) || isNaN(anioNum) || mesNum < 1 || mesNum > 12) {
                res.status(400).json({ error: 'Mes y año deben ser números válidos' });
                return;
            }
            // Primer día del mes a las 00:00:00
            fechaInicio = new Date(anioNum, mesNum - 1, 1, 0, 0, 0, 0);
            // Último día del mes a las 23:59:59.999
            fechaFin = new Date(anioNum, mesNum, 0, 23, 59, 59, 999);
        }
        else {
            res.status(400).json({ error: 'Tipo de consulta debe ser "dia" o "mes"' });
            return;
        }
        // ===================== VENTAS =====================
        const ventas = yield prismaInstans_1.default.venta.findMany({
            where: {
                fecha: { gte: fechaInicio, lte: fechaFin },
                idSucursal: sucursalId,
            },
            include: {
                DetalleVenta: {
                    include: {
                        producto: true,
                    },
                },
            },
        });
        const totalVentas = ventas.reduce((sum, venta) => sum + Number(venta.total), 0);
        const totalDescuentos = ventas.reduce((sum, venta) => sum + Number(venta.descuento || 0), 0);
        // Detalle de productos vendidos
        const productosVendidos = {};
        ventas.forEach(venta => {
            venta.DetalleVenta.forEach(detalle => {
                const nombre = detalle.producto.nombre;
                const cantidad = Number(detalle.cantidad);
                const subtotal = Number(detalle.subTotal);
                if (!productosVendidos[nombre]) {
                    productosVendidos[nombre] = { cantidad: 0, subtotal: 0 };
                }
                productosVendidos[nombre].cantidad += cantidad;
                productosVendidos[nombre].subtotal += subtotal;
            });
        });
        // ===================== SERVICIOS (CORTES) =====================
        const servicios = yield prismaInstans_1.default.corte.findMany({
            where: {
                fecha: { gte: fechaInicio, lte: fechaFin }
            },
        });
        const totalServicios = servicios.reduce((sum, corte) => sum + Number(corte.costoTotal), 0);
        // ===================== COMPRAS =====================
        const compras = yield prismaInstans_1.default.compra.findMany({
            where: {
                fecha: { gte: fechaInicio, lte: fechaFin }
            },
            include: {
                DetalleCompra: {
                    include: {
                        producto: true,
                    },
                },
            },
        });
        const totalCompras = compras.reduce((sum, compra) => sum + Number(compra.total), 0);
        // Detalle de productos comprados
        const productosComprados = {};
        compras.forEach(compra => {
            compra.DetalleCompra.forEach(detalle => {
                const nombre = detalle.producto.nombre;
                const cantidad = Number(detalle.cantidad);
                const subtotal = Number(detalle.subTotal);
                if (!productosComprados[nombre]) {
                    productosComprados[nombre] = { cantidad: 0, subtotal: 0 };
                }
                productosComprados[nombre].cantidad += cantidad;
                productosComprados[nombre].subtotal += subtotal;
            });
        });
        // ===================== GASTOS =====================
        const gastos = yield prismaInstans_1.default.gasto.findMany({
            where: {
                fecha: { gte: fechaInicio, lte: fechaFin },
                idSucursal: sucursalId,
            },
        });
        const totalGastos = gastos.reduce((sum, gasto) => sum + Number(gasto.monto), 0);
        // ===================== CÁLCULOS FINALES =====================
        const ingresos = totalVentas + totalServicios;
        const egresos = totalCompras + totalGastos;
        const balance = ingresos - egresos;
        // Formatear números a 2 decimales
        const formatearNumero = (num) => Math.round(num * 100) / 100;
        // Formatear fechas para mostrar en la respuesta (en formato local)
        const formatearFecha = (fecha) => {
            return fecha.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).split('/').reverse().join('-'); // Convierte de DD/MM/YYYY a YYYY-MM-DD
        };
        res.json({
            periodo: {
                tipo: tipo,
                fechaInicio: formatearFecha(fechaInicio),
                fechaFin: formatearFecha(fechaFin),
                sucursal: sucursalId
            },
            resumen: {
                ingresos: formatearNumero(ingresos),
                egresos: formatearNumero(egresos),
                balance: formatearNumero(balance),
                utilidad: balance > 0 ? formatearNumero(balance) : 0,
                perdida: balance < 0 ? formatearNumero(Math.abs(balance)) : 0,
            },
            detalleIngresos: {
                ventas: formatearNumero(totalVentas),
                descuentos: formatearNumero(totalDescuentos),
                servicios: formatearNumero(totalServicios),
            },
            detalleEgresos: {
                compras: formatearNumero(totalCompras),
                gastos: formatearNumero(totalGastos),
            },
            productos: {
                vendidos: productosVendidos,
                comprados: productosComprados,
            },
            estadisticas: {
                cantidadVentas: ventas.length,
                cantidadServicios: servicios.length,
                cantidadCompras: compras.length,
                cantidadGastos: gastos.length,
            }
        });
    }
    catch (error) {
        console.error('Error al obtener arqueo:', error);
        res.status(500).json({
            error: 'Error interno del servidor',
            message: error instanceof Error ? error.message : 'Error desconocido'
        });
    }
});
exports.obtenerArqueo = obtenerArqueo;
