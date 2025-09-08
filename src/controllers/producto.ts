import { Request, Response } from "express";
import { productoService } from "../services/producto";
import { Messages } from "../constants/messages";
import { Prisma } from "@prisma/client";
import { ApiResponse } from "../interfaces/apiResponse";
import { ProductoDTO } from "../interfaces/Dtos/productoDTO";
import { supabase, SUPABASE_BUCKET } from "../utils/supabaseClient";
import crypto from 'crypto'
import prisma from "../utils/prismaInstans";

function makeFileName(originalName: string) {
    const ext = originalName.split('.').pop();
    const id = crypto.randomBytes(8).toString('hex');
    const ts = Date.now();
    const safeName = originalName.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9.\-_]/g, '');
    return `images/${ts}-${id}-${safeName}`;
}

async function uploadBufferToSupabase(buffer: Buffer, path: string, mimeType?: string) {
    const { error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(path, buffer, { contentType: mimeType });

    if (error) throw error;

    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
    return data.publicUrl;
}

function extractPathFromSupabaseUrl(url?: string) {
    if (!url) return null;
    try {
        const u = new URL(url);
        const parts = u.pathname.split('/'); // ['', 'storage','v1','object','public','<bucket>','<path...>']
        const idx = parts.indexOf(SUPABASE_BUCKET);
        if (idx === -1) return null;
        const pathParts = parts.slice(idx + 1);
        return pathParts.join('/');
    } catch (e) {
        return null;
    }
}

export const getProductoList = async (req: Request, res: Response): Promise<void> => {
    try {
        const productos = await prisma.producto.findMany({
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
            const stockTotal = producto.Stock.reduce((total, stock) => total + stock.cantidad, 0);
            const cantidadStock = producto.Stock[0]?.cantidad || 0;

            const proximaFechaVence = producto.Lote.length > 0
                ? producto.Lote[0].fechaVence
                : null;

            const diasParaVencer = proximaFechaVence
                ? Math.ceil((new Date(proximaFechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                : null;

            const precioPromedioCompra = producto.Lote.length > 0
                ? producto.Lote.reduce((total, lote) =>
                    total + (Number(lote.precioCompra) * lote.cantidadActual), 0
                ) / producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
                : null;

            let prioridadCompra = 0; // 0 = mayor prioridad
            let motivoPrioridad = '';
            let colorPrioridad = '';

            if (stockTotal === 0) {
                prioridadCompra = 0; // SIN STOCK - máxima prioridad
                motivoPrioridad = 'Sin stock';
                colorPrioridad = 'danger';
            } else if (stockTotal <= 3) {
                prioridadCompra = 1; // STOCK CRÍTICO
                motivoPrioridad = 'Stock crítico';
                colorPrioridad = 'warning';
            } else if (stockTotal <= 10) {
                prioridadCompra = 2; // STOCK BAJO
                motivoPrioridad = 'Stock bajo';
                colorPrioridad = 'info';
            } else if (diasParaVencer && diasParaVencer <= 7) {
                prioridadCompra = 3; // PRÓXIMO A VENCER (necesita rotación)
                motivoPrioridad = 'Próximo a vencer';
                colorPrioridad = 'warning';
            } else if (diasParaVencer && diasParaVencer <= 30) {
                prioridadCompra = 4; // VENCIMIENTO MEDIO
                motivoPrioridad = 'Vence pronto';
                colorPrioridad = 'info';
            } else if (producto.Lote.length === 0) {
                prioridadCompra = 5; // SIN COMPRAS PREVIAS
                motivoPrioridad = 'Sin compras previas';
                colorPrioridad = 'secondary';
            } else {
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
                sucursal: producto.Stock[0]?.sucursal?.nombre || 'Petshop',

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
                    id: producto?.categoria?.id,
                    nombre: producto?.categoria?.nombre
                },
                marca: {
                    id: producto?.marca?.id,
                    nombre: producto?.marca?.nombre
                },
                Stock: producto.Stock.map((stock) => ({
                    id: stock.id,
                    idSucursal: stock.idSucursal,
                    cantidad: stock.cantidad,
                    sucursal: stock.sucursal?.nombre
                })),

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

        const respuesta: ApiResponse<any> = {
            data: productosOrdenados,
            message: "Productos traídos correctamente",
            status: 200
        };

        res.json(respuesta);
    } catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};
export const getProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const productos = await prisma.producto.findMany({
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
            // ✅ Calcular precio promedio de compra basado en lotes disponibles
            const precioPromedioCompra = producto.Lote.length > 0
                ? producto.Lote.reduce((total, lote) =>
                    total + (Number(lote.precioCompra) * lote.cantidadActual), 0
                ) / producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
                : null;

            // ✅ Calcular valor total del inventario
            const valorInventario = producto.Lote.reduce((total, lote) =>
                total + (Number(lote.precioCompra) * lote.cantidadActual), 0);

            // ✅ Próxima fecha de vencimiento (lote más próximo a vencer)
            const proximaFechaVence = producto.Lote.length > 0
                ? producto.Lote[0].fechaVence
                : null;

            // ✅ Verificar si hay productos próximos a vencer (30 días)
            const lotesProximosAVencer = producto.Lote.filter(lote => {
                if (!lote.fechaVence) return false;
                const diasRestantes = Math.ceil(
                    (new Date(lote.fechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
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
            } else if (stockTotal <= 5) {
                estadoProducto = 'stock_bajo';
            } else if (lotesProximosAVencer.length > 0) {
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
                    id: producto?.categoria?.id,
                    nombre: producto?.categoria?.nombre
                },
                marca: {
                    id: producto?.marca?.id,
                    nombre: producto?.marca?.nombre
                },

                // ✅ Precios y costos
                precioVentaBase: producto.precioVentaBase,
                precioPromedioCompra: precioPromedioCompra ? Number(precioPromedioCompra.toFixed(2)) : null,
                margenGanancia: margenGanancia ? `${margenGanancia}%` : null,
                valorInventario: Number(valorInventario.toFixed(2)),

                // ✅ Información de stock
                cantidad: producto.Stock[0]?.cantidad || 0,
                stockTotal: stockTotal,
                sucursal: producto.Stock[0]?.sucursal?.nombre || 'Petshop',
                Stock: producto.Stock.map((stock) => ({
                    id: stock.id,
                    idSucursal: stock.idSucursal,
                    cantidad: stock.cantidad,
                    sucursal: stock.sucursal?.nombre
                })),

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

        const respuesta: any = {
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
    } catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};
export const getProductoId = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const producto = await prisma.producto.findUnique({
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
            cantidad: producto.Stock[0]?.cantidad,
            sucursal: producto.Stock[0]?.sucursal?.nombre || 'Petshop',
            categoria: {
                id: producto?.categoria?.id,
                nombre: producto?.categoria?.nombre
            },
            marca: {
                id: producto?.marca?.id,
                nombre: producto?.marca?.nombre
            },
            Stock: producto.Stock.map((stock) => ({
                id: stock.id,
                idSucursal: stock.idSucursal,
                cantidad: stock.cantidad
            }))
        };

        const respuesta: ApiResponse<any> = {
            data: response,
            message: "Producto traído correctamente",
            status: 200
        };

        res.json(respuesta);
    } catch (error) {
        console.error('Error al obtener el producto:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};
export const getProductoConLotes = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const producto = await prisma.producto.findUnique({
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
            ? producto.Lote.reduce((total, lote) =>
                total + (Number(lote.precioCompra) * lote.cantidadActual), 0
            ) / producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
            : null;

        const valorInventario = producto.Lote.reduce((total, lote) =>
            total + (Number(lote.precioCompra) * lote.cantidadActual), 0);

        res.status(200).json({
            status: 200,
            data: {
                ...producto,
                precioPromedioCompra,
                valorInventario,
                cantidadTotalLotes: producto.Lote.reduce((total, lote) => total + lote.cantidadActual, 0),
                lotesProximosAVencer: producto.Lote.filter(lote => {
                    if (!lote.fechaVence) return false;
                    const diasRestantes = Math.ceil(
                        (new Date(lote.fechaVence).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                    );
                    return diasRestantes <= 30 && diasRestantes > 0;
                }),
            }
        });
    } catch (error) {
        console.error('Error al obtener producto con lotes:', error);
        res.status(500).json({ message: 'Error del servidor' });
    }
};
export const updateProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const {
            nombre,
            codigoBarra,
            descripcion,
            idCategoria,
            idMarca,
            precioVentaBase,
        } = req.body;
        const file = req.file as Express.Multer.File | undefined;

        const productoExistente = await prisma.producto.findUnique({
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
            const publicUrl = await uploadBufferToSupabase(file.buffer, filename, file.mimetype);
            rutaImagen = publicUrl;

            const previousPath = extractPathFromSupabaseUrl(productoExistente.foto);
            if (previousPath) {
                try {
                    await supabase.storage.from(SUPABASE_BUCKET).remove([previousPath]);
                } catch (e) {
                    console.warn('No se pudo eliminar archivo anterior de Supabase:', e);
                }
            }
        }

        const productoActualizado = await prisma.producto.update({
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
            ? productoActualizado.Lote.reduce((total, lote) =>
                total + (Number(lote.precioCompra) * lote.cantidadActual), 0
            ) / productoActualizado.Lote.reduce((total, lote) => total + lote.cantidadActual, 0)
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
                    id: productoActualizado?.categoria?.id,
                    nombre: productoActualizado?.categoria?.nombre,
                },
                marca: {
                    id: productoActualizado?.marca?.id,
                    nombre: productoActualizado?.marca?.nombre
                },
                Stock: [
                    {
                        id: stockActual?.id,
                        idSucursal: stockActual?.idSucursal,
                        cantidad: stockActual?.cantidad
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
                cantidad: stockActual?.cantidad,
            },
            message: 'Producto actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({
            status: 500,
            message: 'Error del servidor'
        });
    }
};
export const createProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            nombre,
            codigoBarra,
            descripcion,
            idCategoria,
            idMarca,
            precioVentaBase,
            cantidad,
            unidadMedida,
            medida
        } = req.body;

        const file = req.file as Express.Multer.File | undefined;

        if (!file) {
            res.json({ message: "La imagen es requerida", status: 401 });
            return
        }
        const filename = makeFileName(file.originalname);
        const publicUrl = await uploadBufferToSupabase(file.buffer, filename, file.mimetype);

        const nuevaRutaImagen = publicUrl;
        const nuevoProducto = await prisma.producto.create({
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


        const nuevoStock = await prisma.stock.create({
            data: {
                idProducto: nuevoProducto.id,
                idSucursal: 1,
                cantidad: parseInt(cantidad)
            }
        });
        const primerLote = await prisma.lote.create({
            data: {
                numeroLote: `INICIAL-${nuevoProducto.id}`,
                idProducto: nuevoProducto.id,
                idSucursal: 1,
                cantidadInicial: parseInt(cantidad),
                cantidadActual: parseInt(cantidad),
                precioCompra: new Prisma.Decimal(0),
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
                sucursal: nuevoProducto.Stock[0]?.sucursal?.nombre || 'Petshop',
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
    } catch (error) {
        console.error('Error al crear producto y stock:', error);
        res.status(500).json({ message: 'Error del servidor', error: error });
    }
};
export const deleteProducto = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        await prisma.producto.update({
            where: {
                id: Number(id)
            },
            data: {
                activo: false
            }

        })
        const response = {
            message: "Producto eliminado",
            status: 200,
            data: Number(id)
        }
        res.json(response);
    } catch (error) {
        res.json({
            error: error,
            messages: Messages.error[500]
        })
    }
}