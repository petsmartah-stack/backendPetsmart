import { Response, Request } from "express";
import { ApiResponse } from "../interfaces/apiResponse";
import { generarComprobanteVenta } from "../services/comprobante";
import prisma from "../utils/prismaInstans";

export const postProductRegateo = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id, idSucursal = 1 } = req.params;

        const producto = await prisma.producto.findUnique({
            where: {
                id: Number(id)
            }
        });

        if (!producto) {
            res.json({
                status: 404,
                message: "Producto no encontrado"
            })
            return
        }
        if (producto.medida == null || producto.unidadMedida == null) {
            res.json({
                status: 400,
                message: "El producto no tiene medida o unidad definida"
            });
            return;
        }

        const gramos = producto.unidadMedida === "Gramos" ? producto.medida : producto?.medida * 1000;
        const stock = await prisma.stock.findUnique({
            where: {
                idProducto_idSucursal: { idProducto: producto.id, idSucursal: Number(idSucursal) }
            }
        })
        if (!stock || stock.cantidad <= 0) {
            res.json({ status: 400, message: "No hay stock disponible" });
            return;
        }
        let cantidadRestar = 1;
        let lotes = await prisma.lote.findMany({
            where: { idProducto: producto.id, idSucursal: Number(idSucursal), cantidadActual: { gt: 0 } },
            orderBy: { fechaIngreso: "asc" }
        });

        for (let lote of lotes) {
            if (cantidadRestar <= 0) break;

            if (lote.cantidadActual >= cantidadRestar) {
                await prisma.lote.update({
                    where: { id: lote.id },
                    data: { cantidadActual: { decrement: cantidadRestar } }
                });
                cantidadRestar = 0;
            } else {
                await prisma.lote.update({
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
        await prisma.stock.update({
            where: { idProducto_idSucursal: { idProducto: producto.id, idSucursal: Number(idSucursal) } },
            data: { cantidad: { decrement: 1 } }
        });
        const existente = await prisma.productoRegateo.findFirst({
            where: { nombre: producto.nombre }
        });
        let productoRegateo;

        if (existente) {
            productoRegateo = await prisma.productoRegateo.update({
                where: { id: existente.id },
                data: { medida: (existente.medida ?? 0) + gramos }
            });
        } else {
            productoRegateo = await prisma.productoRegateo.create({
                data: {
                    descripcion: producto.descripcion,
                    foto: producto.foto,
                    nombre: producto.nombre,
                    medida: gramos
                }
            });
        }
        const response: ApiResponse<any> = {
            data: productoRegateo,
            message: 'Producto agregado correctamente',
            status: 200
        }
        res.status(200).json(response);
    } catch (error) {
        console.error("Error al crear producto:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};

export const getProductRegateo = async (req: Request, res: Response): Promise<void> => {
    try {
        const productoRegateo = await prisma.productoRegateo.findMany({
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

        const productosConFoto = productoRegateo.map((producto) => ({
            ...producto,
            foto: producto.foto
        }));

        const response: ApiResponse<any> = {
            data: productosConFoto,
            message: "Productos obtenidos correctamente",
            status: 200
        };

        res.status(200).json(response);
    } catch (error) {
        console.error("Error al obtener productos:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};

export const getAllVentasRegateo = async (_req: Request, res: Response): Promise<void> => {
    try {
        const venta = await prisma.venta.findMany({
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
        const response: ApiResponse<any> = {
            data: venta,
            message: 'Ventas recuperadas correctamente',
            status: 200
        }
        res.status(200).json(response);
    } catch (error) {
        console.error("Error al obtener compras:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const saveVentaRegateo = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            idCliente,
            idSucursal,
            tipoPago,
            usuarioId,
            total,
            descuento = 0,
            tipoDescuento = null,
            productos,
            generarComprobante = false
        } = req.body;

        if (!idCliente || !idSucursal || !tipoPago || !usuarioId || !total || !productos || productos.length === 0) {
            res.status(400).json({ message: "Faltan datos necesarios." });
            return;
        }

        for (const producto of productos) {
            const productoRegateo = await prisma.productoRegateo.findUnique({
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

        const nuevaVenta = await prisma.venta.create({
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
                    create: productos.map((item: any) => ({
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
            await prisma.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: {
                        decrement: detalle.cantidadVenta
                    }
                }
            });
        }

        const ventaCompleta = await prisma.venta.findUnique({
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
        if (generarComprobante) {
            try {
                comprobante = await generarComprobanteVenta(nuevaVenta.id);
            } catch (comprobanteError) {
                console.error('Error generando comprobante (venta exitosa):', comprobanteError);
            }
        }
        const response: ApiResponse<any> = {
            data: generarComprobante ? {
                ...ventaCompleta,
                comprobante: comprobante
            } : ventaCompleta,
            message: "Se realizó la venta con éxito",
            status: 200
        };

        res.status(201).json(response);

    } catch (error) {
        console.error("Error al crear ventaRegateo:", error);
        res.status(500).json({ message: "Error en el servidor", error });
    }
};
export const updateVentaRegateo = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const {
            idCliente,
            idSucursal,
            tipoPago,
            usuarioId,
            total,
            descuento = 0,
            tipoDescuento = null,
            productos
        } = req.body;

        const ventaExistente = await prisma.venta.findUnique({
            where: { id: Number(id) },
            include: { VentaRegateo: true }
        });

        if (!ventaExistente) {
            res.status(404).json({ message: "Venta no encontrada." });
            return;
        }

        for (const detalle of ventaExistente.VentaRegateo) {
            await prisma.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: { increment: detalle.cantidadVenta }
                }
            });
        }

        for (const producto of productos) {
            const productoRegateo = await prisma.productoRegateo.findUnique({
                where: { id: Number(producto.idProductoRegateo) }
            });

            if (!productoRegateo) {
                res.status(404).json({ message: `Producto Regateo con ID ${producto.idProductoRegateo} no encontrado.` });
                return;
            }

            if (!productoRegateo.medida || productoRegateo.medida < producto.cantidadVenta) {
                res.status(400).json({
                    message: `Stock insuficiente para el producto ${productoRegateo.nombre}. Disponible: ${productoRegateo.medida ?? 0}`
                });
                return;
            }
        }

        await prisma.ventaRegateo.deleteMany({
            where: { idVenta: Number(id) }
        });

        const ventaActualizada = await prisma.venta.update({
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
                    create: productos.map((item: any) => ({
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
            await prisma.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: { decrement: detalle.cantidadVenta }
                }
            });
        }

        res.status(200).json({ status: 200, message: "Venta actualizada con éxito", data: ventaActualizada });

    } catch (error) {
        console.error("Error al actualizar ventaRegateo:", error);
        res.status(500).json({ message: "Error en el servidor", error });
    }
};

export const deleteVentaRegateo = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const ventaExistente = await prisma.venta.findUnique({
            where: { id: Number(id) },
            include: { VentaRegateo: true }
        });

        if (!ventaExistente) {
            res.status(404).json({ message: "Venta no encontrada." });
            return;
        }

        for (const detalle of ventaExistente.VentaRegateo) {
            await prisma.productoRegateo.update({
                where: { id: detalle.idProductoRegateo },
                data: {
                    medida: { increment: detalle.cantidadVenta }
                }
            });
        }
        await prisma.venta.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({ message: "Venta eliminada con éxito", status: 200, data: ventaExistente.id });

    } catch (error) {
        console.error("Error al eliminar ventaRegateo:", error);
        res.status(500).json({ message: "Error en el servidor", error });
    }
};
