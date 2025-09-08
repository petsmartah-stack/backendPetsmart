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
exports.deleteProducto = exports.createProducto = exports.updateProducto = exports.getProductoConLotes = exports.getProductoId = exports.getProducto = exports.getProductoList = void 0;
const messages_1 = require("../constants/messages");
const client_1 = require("@prisma/client");
const supabaseClient_1 = require("../utils/supabaseClient");
const crypto_1 = __importDefault(require("crypto"));
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
function makeFileName(originalName) {
    const ext = originalName.split('.').pop();
    const id = crypto_1.default.randomBytes(8).toString('hex');
    const ts = Date.now();
    const safeName = originalName.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9.\-_]/g, '');
    return `images/${ts}-${id}-${safeName}`;
}
function uploadBufferToSupabase(buffer, path, mimeType) {
    return __awaiter(this, void 0, void 0, function* () {
        const { error } = yield supabaseClient_1.supabase.storage
            .from(supabaseClient_1.SUPABASE_BUCKET)
            .upload(path, buffer, { contentType: mimeType });
        if (error)
            throw error;
        const { data } = supabaseClient_1.supabase.storage.from(supabaseClient_1.SUPABASE_BUCKET).getPublicUrl(path);
        return data.publicUrl;
    });
}
function extractPathFromSupabaseUrl(url) {
    if (!url)
        return null;
    try {
        const u = new URL(url);
        const parts = u.pathname.split('/'); // ['', 'storage','v1','object','public','<bucket>','<path...>']
        const idx = parts.indexOf(supabaseClient_1.SUPABASE_BUCKET);
        if (idx === -1)
            return null;
        const pathParts = parts.slice(idx + 1);
        return pathParts.join('/');
    }
    catch (e) {
        return null;
    }
}
const getProductoList = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const productos = yield prismaInstans_1.default.producto.findMany({
            where: {
                activo: true
            },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: {
                        sucursal: true
                    }
                },
                Lote: {
                    where: {
                        cantidadActual: { gt: 0 }
                    },
                    orderBy: {
                        fechaVence: 'desc'
                    }
                }
            }
        });
        if (!productos || productos.length === 0) {
            res.json({
                message: 'No se encontraron productos',
                data: productos,
                status: 200
            });
            return;
        }
        const response = productos.map((producto) => {
            var _a, _b, _c, _d, _e, _f, _g;
            const stockTotal = producto.Stock.reduce((total, stock) => total + stock.cantidad, 0);
            const cantidadStock = ((_a = producto.Stock[0]) === null || _a === void 0 ? void 0 : _a.cantidad) || 0;
            const proximaFechaVence = producto.Lote.length > 0
                ? producto.Lote[0].fechaVence
                : null;
            const diasParaVencer = proximaFechaVence
                ? Math.ceil((new Date(proximaFechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                : null;
            const precioPromedioCompra = producto.Lote.length > 0
                ? producto.Lote.reduce((total, lote) => total + (Number(lote.precioCompra) * lote.cantidadActual), 0) / producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
                : null;
            let prioridadCompra = 0; // 0 = mayor prioridad
            let motivoPrioridad = '';
            let colorPrioridad = '';
            if (stockTotal === 0) {
                prioridadCompra = 0; // SIN STOCK - máxima prioridad
                motivoPrioridad = 'Sin stock';
                colorPrioridad = 'danger';
            }
            else if (stockTotal <= 3) {
                prioridadCompra = 1; // STOCK CRÍTICO
                motivoPrioridad = 'Stock crítico';
                colorPrioridad = 'warning';
            }
            else if (stockTotal <= 10) {
                prioridadCompra = 2; // STOCK BAJO
                motivoPrioridad = 'Stock bajo';
                colorPrioridad = 'info';
            }
            else if (diasParaVencer && diasParaVencer <= 7) {
                prioridadCompra = 3; // PRÓXIMO A VENCER (necesita rotación)
                motivoPrioridad = 'Próximo a vencer';
                colorPrioridad = 'warning';
            }
            else if (diasParaVencer && diasParaVencer <= 30) {
                prioridadCompra = 4; // VENCIMIENTO MEDIO
                motivoPrioridad = 'Vence pronto';
                colorPrioridad = 'info';
            }
            else if (producto.Lote.length === 0) {
                prioridadCompra = 5; // SIN COMPRAS PREVIAS
                motivoPrioridad = 'Sin compras previas';
                colorPrioridad = 'secondary';
            }
            else {
                prioridadCompra = 6; // STOCK NORMAL
                motivoPrioridad = 'Stock normal';
                colorPrioridad = 'success';
            }
            return {
                id: producto.id,
                nombre: producto.nombre,
                codigoBarra: producto.codigoBarra,
                descripcion: producto.descripcion,
                foto: producto.foto,
                idCategoria: producto.idCategoria,
                idMarca: producto.idMarca,
                // ✅ Stock y cantidades
                cantidad: cantidadStock,
                stockTotal: stockTotal,
                sucursal: ((_c = (_b = producto.Stock[0]) === null || _b === void 0 ? void 0 : _b.sucursal) === null || _c === void 0 ? void 0 : _c.nombre) || 'Petshop',
                // ✅ Precios (útil para sugerir precio de compra)
                precioVentaBase: producto.precioVentaBase,
                precioPromedioCompra: precioPromedioCompra ? Number(precioPromedioCompra.toFixed(2)) : null,
                ultimoPrecioCompra: producto.Lote.length > 0
                    ? Number(producto.Lote[producto.Lote.length - 1].precioCompra)
                    : null,
                // ✅ Información para la compra
                prioridadCompra,
                motivoPrioridad,
                colorPrioridad,
                diasParaVencer,
                proximaFechaVence,
                // ✅ Sugerencias para la compra
                cantidadSugerida: stockTotal === 0 ? 20 :
                    stockTotal <= 3 ? 15 :
                        stockTotal <= 10 ? 10 : 5,
                // ✅ Relaciones
                categoria: {
                    id: (_d = producto === null || producto === void 0 ? void 0 : producto.categoria) === null || _d === void 0 ? void 0 : _d.id,
                    nombre: (_e = producto === null || producto === void 0 ? void 0 : producto.categoria) === null || _e === void 0 ? void 0 : _e.nombre
                },
                marca: {
                    id: (_f = producto === null || producto === void 0 ? void 0 : producto.marca) === null || _f === void 0 ? void 0 : _f.id,
                    nombre: (_g = producto === null || producto === void 0 ? void 0 : producto.marca) === null || _g === void 0 ? void 0 : _g.nombre
                },
                Stock: producto.Stock.map((stock) => {
                    var _a;
                    return ({
                        id: stock.id,
                        idSucursal: stock.idSucursal,
                        cantidad: stock.cantidad,
                        sucursal: (_a = stock.sucursal) === null || _a === void 0 ? void 0 : _a.nombre
                    });
                }),
                // ✅ Información adicional para el comprador
                totalLotesDisponibles: producto.Lote.length,
                necesitaCompraUrgente: stockTotal <= 3,
                noHaCompradoAntes: producto.Lote.length === 0,
                // ✅ Historial resumido (últimas 3 compras)
                ultimasCompras: producto.Lote.map(lote => ({
                    id: lote.id,
                    fechaVence: lote.fechaVence,
                    precioCompra: lote.precioCompra,
                    fechaIngreso: lote.fechaIngreso,
                    cantidadActual: lote.cantidadActual,
                    cantidadInicial: lote.cantidadInicial
                }))
            };
        });
        const productosOrdenados = response.sort((a, b) => {
            if (a.prioridadCompra !== b.prioridadCompra) {
                return a.prioridadCompra - b.prioridadCompra;
            }
            if (a.stockTotal !== b.stockTotal) {
                return a.stockTotal - b.stockTotal;
            }
            if (a.diasParaVencer && b.diasParaVencer) {
                return a.diasParaVencer - b.diasParaVencer;
            }
            return a.nombre.localeCompare(b.nombre);
        });
        const respuesta = {
            data: productosOrdenados,
            message: "Productos traídos correctamente",
            status: 200
        };
        res.json(respuesta);
    }
    catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
});
exports.getProductoList = getProductoList;
const getProducto = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const productos = yield prismaInstans_1.default.producto.findMany({
            where: {
                activo: true
            },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: {
                        sucursal: true
                    }
                },
                // ✅ Incluir lotes para calcular métricas importantes
                Lote: {
                    where: {
                        cantidadActual: { gt: 0 } // Solo lotes con stock disponible
                    },
                    orderBy: {
                        fechaVence: 'asc' // Ordenar por fecha de vencimiento
                    }
                }
            },
            orderBy: {
                id: 'desc'
            }
        });
        if (!productos || productos.length === 0) {
            res.json({
                message: 'No se encontraron productos',
                data: productos,
                status: 200
            });
            return;
        }
        const response = productos.map((producto) => {
            var _a, _b, _c, _d, _e, _f, _g;
            // ✅ Calcular precio promedio de compra basado en lotes disponibles
            const precioPromedioCompra = producto.Lote.length > 0
                ? producto.Lote.reduce((total, lote) => total + (Number(lote.precioCompra) * lote.cantidadActual), 0) / producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
                : null;
            // ✅ Calcular valor total del inventario
            const valorInventario = producto.Lote.reduce((total, lote) => total + (Number(lote.precioCompra) * lote.cantidadActual), 0);
            // ✅ Próxima fecha de vencimiento (lote más próximo a vencer)
            const proximaFechaVence = producto.Lote.length > 0
                ? producto.Lote[0].fechaVence
                : null;
            // ✅ Verificar si hay productos próximos a vencer (30 días)
            const lotesProximosAVencer = producto.Lote.filter(lote => {
                if (!lote.fechaVence)
                    return false;
                const diasRestantes = Math.ceil((new Date(lote.fechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                return diasRestantes <= 30 && diasRestantes > 0;
            });
            // ✅ Margen de ganancia potencial
            const margenGanancia = precioPromedioCompra
                ? ((Number(producto.precioVentaBase) - precioPromedioCompra) / precioPromedioCompra * 100).toFixed(2)
                : null;
            // ✅ Estado del producto basado en stock y vencimientos
            let estadoProducto = 'normal';
            const stockTotal = producto.Stock.reduce((total, stock) => total + stock.cantidad, 0);
            if (stockTotal === 0) {
                estadoProducto = 'sin_stock';
            }
            else if (stockTotal <= 5) {
                estadoProducto = 'stock_bajo';
            }
            else if (lotesProximosAVencer.length > 0) {
                estadoProducto = 'proximo_vencer';
            }
            return {
                // ✅ Información básica del producto
                id: producto.id,
                nombre: producto.nombre,
                codigoBarra: producto.codigoBarra,
                descripcion: producto.descripcion,
                foto: producto.foto,
                activo: producto.activo,
                medida: producto.medida,
                unidadMedida: producto.unidadMedida,
                // ✅ Categorización
                idCategoria: producto.idCategoria,
                idMarca: producto.idMarca,
                categoria: {
                    id: (_a = producto === null || producto === void 0 ? void 0 : producto.categoria) === null || _a === void 0 ? void 0 : _a.id,
                    nombre: (_b = producto === null || producto === void 0 ? void 0 : producto.categoria) === null || _b === void 0 ? void 0 : _b.nombre
                },
                marca: {
                    id: (_c = producto === null || producto === void 0 ? void 0 : producto.marca) === null || _c === void 0 ? void 0 : _c.id,
                    nombre: (_d = producto === null || producto === void 0 ? void 0 : producto.marca) === null || _d === void 0 ? void 0 : _d.nombre
                },
                // ✅ Precios y costos
                precioVentaBase: producto.precioVentaBase,
                precioPromedioCompra: precioPromedioCompra ? Number(precioPromedioCompra.toFixed(2)) : null,
                margenGanancia: margenGanancia ? `${margenGanancia}%` : null,
                valorInventario: Number(valorInventario.toFixed(2)),
                // ✅ Información de stock
                cantidad: ((_e = producto.Stock[0]) === null || _e === void 0 ? void 0 : _e.cantidad) || 0,
                stockTotal: stockTotal,
                sucursal: ((_g = (_f = producto.Stock[0]) === null || _f === void 0 ? void 0 : _f.sucursal) === null || _g === void 0 ? void 0 : _g.nombre) || 'Petshop',
                Stock: producto.Stock.map((stock) => {
                    var _a;
                    return ({
                        id: stock.id,
                        idSucursal: stock.idSucursal,
                        cantidad: stock.cantidad,
                        sucursal: (_a = stock.sucursal) === null || _a === void 0 ? void 0 : _a.nombre
                    });
                }),
                // ✅ Información de lotes y vencimientos
                totalLotesDisponibles: producto.Lote.length,
                proximaFechaVence: proximaFechaVence,
                diasParaVencer: proximaFechaVence
                    ? Math.ceil((new Date(proximaFechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                    : null,
                cantidadProximaAVencer: lotesProximosAVencer.reduce((total, lote) => total + lote.cantidadActual, 0),
                // ✅ Estado y alertas para el CRUD
                estadoProducto: estadoProducto,
                alertas: {
                    sinStock: stockTotal === 0,
                    stockBajo: stockTotal > 0 && stockTotal <= 5,
                    proximoVencer: lotesProximosAVencer.length > 0,
                    sinCompras: producto.Lote.length === 0 // Producto creado pero nunca comprado
                },
                // ✅ Métricas para dashboard (opcional)
                metricas: {
                    totalLotes: producto.Lote.length,
                    lotesConStock: producto.Lote.filter(l => l.cantidadActual > 0).length,
                    cantidadPorVencer: lotesProximosAVencer.reduce((total, lote) => total + lote.cantidadActual, 0),
                    loteConMayorStock: producto.Lote.length > 0
                        ? producto.Lote.reduce((max, lote) => lote.cantidadActual > max.cantidadActual ? lote : max)
                        : null
                },
                // ✅ Últimas compras (para referencia rápida)
                ultimasCompras: producto.Lote.slice(0, 3).map(lote => ({
                    numeroLote: lote.numeroLote,
                    cantidad: lote.cantidadInicial,
                    cantidadActual: lote.cantidadActual,
                    precioCompra: lote.precioCompra,
                    fechaIngreso: lote.fechaIngreso,
                    fechaVence: lote.fechaVence
                }))
            };
        });
        const respuesta = {
            data: response,
            message: "Productos traidos correctamente",
            status: 200,
            meta: {
                total: productos.length,
                productosSinStock: response.filter(p => p.estadoProducto === 'sin_stock').length,
                productosStockBajo: response.filter(p => p.estadoProducto === 'stock_bajo').length,
                productosProximosVencer: response.filter(p => p.estadoProducto === 'proximo_vencer').length,
                valorTotalInventario: response.reduce((total, p) => total + p.valorInventario, 0)
            }
        };
        res.json(respuesta);
    }
    catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
});
exports.getProducto = getProducto;
const getProductoId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    try {
        const { id } = req.params;
        const producto = yield prismaInstans_1.default.producto.findUnique({
            where: {
                id: Number(id)
            },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: {
                        sucursal: true
                    }
                }
            }
        });
        if (!producto) {
            res.status(404).json({ message: 'No se encontró el producto' });
            return;
        }
        const response = {
            id: producto.id,
            nombre: producto.nombre,
            codigoBarra: producto.codigoBarra,
            descripcion: producto.descripcion,
            foto: producto.foto,
            precioVentaBase: producto.precioVentaBase,
            cantidad: (_a = producto.Stock[0]) === null || _a === void 0 ? void 0 : _a.cantidad,
            sucursal: ((_c = (_b = producto.Stock[0]) === null || _b === void 0 ? void 0 : _b.sucursal) === null || _c === void 0 ? void 0 : _c.nombre) || 'Petshop',
            categoria: {
                id: (_d = producto === null || producto === void 0 ? void 0 : producto.categoria) === null || _d === void 0 ? void 0 : _d.id,
                nombre: (_e = producto === null || producto === void 0 ? void 0 : producto.categoria) === null || _e === void 0 ? void 0 : _e.nombre
            },
            marca: {
                id: (_f = producto === null || producto === void 0 ? void 0 : producto.marca) === null || _f === void 0 ? void 0 : _f.id,
                nombre: (_g = producto === null || producto === void 0 ? void 0 : producto.marca) === null || _g === void 0 ? void 0 : _g.nombre
            },
            Stock: producto.Stock.map((stock) => ({
                id: stock.id,
                idSucursal: stock.idSucursal,
                cantidad: stock.cantidad
            }))
        };
        const respuesta = {
            data: response,
            message: "Producto traído correctamente",
            status: 200
        };
        res.json(respuesta);
    }
    catch (error) {
        console.error('Error al obtener el producto:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
});
exports.getProductoId = getProductoId;
const getProductoConLotes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const producto = yield prismaInstans_1.default.producto.findUnique({
            where: { id: parseInt(id) },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: { sucursal: true }
                },
                Lote: {
                    where: { cantidadActual: { gt: 0 } },
                    orderBy: { fechaVence: 'asc' }
                }
            }
        });
        if (!producto) {
            res.status(404).json({ message: 'Producto no encontrado' });
            return;
        }
        // Calcular métricas basadas en lotes
        const precioPromedioCompra = producto.Lote.length > 0
            ? producto.Lote.reduce((total, lote) => total + (Number(lote.precioCompra) * lote.cantidadActual), 0) / producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
            : null;
        const valorInventario = producto.Lote.reduce((total, lote) => total + (Number(lote.precioCompra) * lote.cantidadActual), 0);
        res.status(200).json({
            status: 200,
            data: Object.assign(Object.assign({}, producto), { precioPromedioCompra,
                valorInventario, cantidadTotalLotes: producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0), lotesProximosAVencer: producto.Lote.filter(lote => {
                    if (!lote.fechaVence)
                        return false;
                    const diasRestantes = Math.ceil((new Date(lote.fechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return diasRestantes <= 30 && diasRestantes > 0;
                }) })
        });
    }
    catch (error) {
        console.error('Error al obtener producto con lotes:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
});
exports.getProductoConLotes = getProductoConLotes;
const updateProducto = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const { id } = req.params;
        const { nombre, codigoBarra, descripcion, idCategoria, idMarca, precioVentaBase, } = req.body;
        const file = req.file;
        const productoExistente = yield prismaInstans_1.default.producto.findUnique({
            where: { id: parseInt(id) },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: {
                        sucursal: true
                    }
                },
                Lote: {
                    where: {
                        cantidadActual: { gt: 0 }
                    },
                    orderBy: {
                        fechaVence: "asc"
                    }
                }
            }
        });
        if (!productoExistente) {
            res.json({
                status: 404,
                message: 'Producto no encontrado'
            });
            return;
        }
        let rutaImagen = productoExistente.foto;
        if (file) {
            const filename = makeFileName(file.originalname);
            const publicUrl = yield uploadBufferToSupabase(file.buffer, filename, file.mimetype);
            rutaImagen = publicUrl;
            const previousPath = extractPathFromSupabaseUrl(productoExistente.foto);
            if (previousPath) {
                try {
                    yield supabaseClient_1.supabase.storage.from(supabaseClient_1.SUPABASE_BUCKET).remove([previousPath]);
                }
                catch (e) {
                    console.warn('No se pudo eliminar archivo anterior de Supabase:', e);
                }
            }
        }
        const productoActualizado = yield prismaInstans_1.default.producto.update({
            where: { id: parseInt(id) },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: {
                        sucursal: true
                    }
                },
                Lote: {
                    where: {
                        cantidadActual: {
                            gt: 0
                        }
                    },
                    orderBy: {
                        fechaVence: 'asc'
                    }
                }
            },
            data: {
                nombre,
                codigoBarra,
                descripcion,
                idCategoria: parseInt(idCategoria),
                idMarca: parseInt(idMarca),
                precioVentaBase: parseFloat(precioVentaBase),
                foto: rutaImagen
            }
        });
        const stockActual = productoActualizado.Stock[0];
        const precioPromedioCompra = productoActualizado.Lote.length > 0
            ? productoActualizado.Lote.reduce((total, lote) => total + (Number(lote.precioCompra) * lote.cantidadActual), 0) / productoActualizado.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
            : 0;
        const proximaFechaVence = productoActualizado.Lote.length > 0
            ? productoActualizado.Lote[0].fechaVence
            : null;
        res.status(200).json({
            status: 200,
            data: {
                id: productoActualizado.id,
                nombre: productoActualizado.nombre,
                codigoBarra: productoActualizado.codigoBarra,
                idCategoria: productoActualizado.idCategoria,
                idMarca: productoActualizado.idMarca,
                descripcion: productoActualizado.descripcion,
                foto: productoActualizado.foto,
                sucursal: 'Petshop',
                categoria: {
                    id: (_a = productoActualizado === null || productoActualizado === void 0 ? void 0 : productoActualizado.categoria) === null || _a === void 0 ? void 0 : _a.id,
                    nombre: (_b = productoActualizado === null || productoActualizado === void 0 ? void 0 : productoActualizado.categoria) === null || _b === void 0 ? void 0 : _b.nombre,
                },
                marca: {
                    id: (_c = productoActualizado === null || productoActualizado === void 0 ? void 0 : productoActualizado.marca) === null || _c === void 0 ? void 0 : _c.id,
                    nombre: (_d = productoActualizado === null || productoActualizado === void 0 ? void 0 : productoActualizado.marca) === null || _d === void 0 ? void 0 : _d.nombre
                },
                Stock: [
                    {
                        id: stockActual === null || stockActual === void 0 ? void 0 : stockActual.id,
                        idSucursal: stockActual === null || stockActual === void 0 ? void 0 : stockActual.idSucursal,
                        cantidad: stockActual === null || stockActual === void 0 ? void 0 : stockActual.cantidad
                    }
                ],
                precioVentaBase: productoActualizado.precioVentaBase,
                precioPromedioCompra: precioPromedioCompra,
                proximaFechaVence: proximaFechaVence,
                totalLotesDisponibles: productoActualizado.Lote.length,
                lotes: productoActualizado.Lote.map(lote => ({
                    id: lote.id,
                    numeroLote: lote.numeroLote,
                    cantidadActual: lote.cantidadActual,
                    precioCompra: lote.precioCompra,
                    fechaVence: lote.fechaVence
                })),
                cantidad: stockActual === null || stockActual === void 0 ? void 0 : stockActual.cantidad,
            },
            message: 'Producto actualizado exitosamente'
        });
    }
    catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({
            status: 500,
            message: 'Error del servidor'
        });
    }
});
exports.updateProducto = updateProducto;
const createProducto = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { nombre, codigoBarra, descripcion, idCategoria, idMarca, precioVentaBase, cantidad, unidadMedida, medida } = req.body;
        const file = req.file;
        if (!file) {
            res.json({ message: "La imagen es requerida", status: 401 });
            return;
        }
        const filename = makeFileName(file.originalname);
        const publicUrl = yield uploadBufferToSupabase(file.buffer, filename, file.mimetype);
        const nuevaRutaImagen = publicUrl;
        const nuevoProducto = yield prismaInstans_1.default.producto.create({
            data: {
                nombre,
                codigoBarra: codigoBarra || null,
                descripcion,
                idCategoria: idCategoria ? parseInt(idCategoria) : null,
                idMarca: idMarca ? parseInt(idMarca) : null,
                precioVentaBase: parseFloat(precioVentaBase),
                foto: nuevaRutaImagen,
                unidadMedida: unidadMedida || null,
                medida: medida ? Number(medida) : null,
            },
            include: {
                categoria: true,
                marca: true,
                Stock: {
                    include: {
                        sucursal: true
                    }
                }
            }
        });
        const nuevoStock = yield prismaInstans_1.default.stock.create({
            data: {
                idProducto: nuevoProducto.id,
                idSucursal: 1,
                cantidad: parseInt(cantidad)
            }
        });
        const primerLote = yield prismaInstans_1.default.lote.create({
            data: {
                numeroLote: `INICIAL-${nuevoProducto.id}`,
                idProducto: nuevoProducto.id,
                idSucursal: 1,
                cantidadInicial: parseInt(cantidad),
                cantidadActual: parseInt(cantidad),
                precioCompra: new client_1.Prisma.Decimal(0),
                fechaIngreso: new Date()
            }
        });
        res.status(201).json({
            status: 200,
            data: {
                id: nuevoProducto.id,
                nombre: nuevoProducto.nombre,
                codigoBarra: nuevoProducto.codigoBarra,
                foto: nuevoProducto.foto,
                descripcion: nuevoProducto.descripcion,
                sucursal: ((_b = (_a = nuevoProducto.Stock[0]) === null || _a === void 0 ? void 0 : _a.sucursal) === null || _b === void 0 ? void 0 : _b.nombre) || 'Petshop',
                idMarca: nuevoProducto.idMarca,
                idCategoria: nuevoProducto.idCategoria,
                precioVentaBase: nuevoProducto.precioVentaBase,
                unidadMedida: nuevoProducto.unidadMedida,
                medida: nuevoProducto.medida,
                stock: nuevoStock.cantidad,
                categoria: nuevoProducto.categoria
                    ? { id: nuevoProducto.categoria.id, nombre: nuevoProducto.categoria.nombre }
                    : null,
                marca: nuevoProducto.marca
                    ? { id: nuevoProducto.marca.id, nombre: nuevoProducto.marca.nombre }
                    : null,
                Stock: [
                    { id: nuevoStock.id, idSucursal: nuevoStock.idSucursal, cantidad: nuevoStock.cantidad }
                ],
                precioPromedioCompra: primerLote.precioCompra,
                proximaFechaVence: primerLote.fechaVence || null,
                totalLotesDisponibles: 1,
                lotes: [{
                        id: primerLote.id,
                        numeroLote: primerLote.numeroLote,
                        cantidadInicial: primerLote.cantidadInicial,
                        cantidadActual: primerLote.cantidadActual,
                        fechaIngreso: primerLote.fechaIngreso,
                        precioCompra: primerLote.precioCompra
                    }],
            },
            message: 'Producto creado exitosamente'
        });
    }
    catch (error) {
        console.error('Error al crear producto y stock:', error);
        res.status(500).json({ message: 'Error del servidor', error: error });
    }
});
exports.createProducto = createProducto;
const deleteProducto = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prismaInstans_1.default.producto.update({
            where: {
                id: Number(id)
            },
            data: {
                activo: false
            }
        });
        const response = {
            message: "Producto eliminado",
            status: 200,
            data: Number(id)
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            error: error,
            messages: messages_1.Messages.error[500]
        });
    }
});
exports.deleteProducto = deleteProducto;
