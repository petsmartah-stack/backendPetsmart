import { Request, Response } from "express";
import { CompraDTO } from "../interfaces/Dtos/compraDTO";
import { ApiResponse } from "../interfaces/apiResponse";
import { Messages } from "../constants/messages";
import prisma from "../utils/prismaInstans";

export const getAllCompra = async (_req: Request, res: Response): Promise<void> => {
    try {
        const compra = await prisma.compra.findMany({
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
        const response: ApiResponse<any> = {
            data: compra,
            message: Messages.compras.GET,
            status: 200
        }
        res.status(200).json(response);
    } catch (error) {
        console.error("Error al obtener compras:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const getCompraById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const compra = await prisma.compra.findUnique({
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
        const response: ApiResponse<any> = {
            data: compra,
            status: 200,
            message: Messages.compras.GETUNIQUET
        }
        res.status(200).json(response);
    } catch (error) {
        console.error("Error al obtener corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const createCompra = async (req: Request, res: Response): Promise<void> => {
    try {
        const { idProveedor, metodoPago, total, productos, idSucursal = 1 } = req.body;

        if (!idProveedor || !total || !productos || productos.length === 0) {
            res.json({ message: "Faltan datos necesarios." });
        }

        const nuevaCompra = await prisma.compra.create({
            data: {
                fecha: new Date,
                idProveedor: Number(idProveedor),
                metodoPago,
                total: Number(total),
                DetalleCompra: {
                    create: productos.map((item: any) => ({
                        idProducto: Number(item.idProducto),
                        cantidad: Number(item.cantidad),
                        precioUnitario: Number(item.precioUnitario),
                        subTotal: Number(item.subTotal),
                        detalle: item.detalle ?? "",
                        fechaVencimiento: item.fechaVencimiento ? new Date(item.fechaVencimiento) : null,
                    })),
                },
            },
            include: {
                DetalleCompra: true
            }
        });

        for (const detalleCompra of nuevaCompra.DetalleCompra) {
            const numeroLote = `COMP-${nuevaCompra.id}-PROD-${detalleCompra.idProducto}`;
            const nuevoLote = await prisma.lote.create({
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
            await prisma.detalleCompra.update({
                where: { id: detalleCompra.id },
                data: { idLote: nuevoLote.id }
            });
            const stockExistente = await prisma.stock.findFirst({
                where: {
                    idProducto: detalleCompra.idProducto,
                    idSucursal: Number(idSucursal)
                },
            });
            if (stockExistente) {
                await prisma.stock.update({
                    where: { id: stockExistente.id },
                    data: {
                        cantidad: {
                            increment: detalleCompra.cantidad,
                        },
                    },
                });
            } else {
                await prisma.stock.create({
                    data: {
                        idProducto: detalleCompra.idProducto,
                        idSucursal: Number(idSucursal),
                        cantidad: detalleCompra.cantidad,
                    },
                });
            }
        }
        const compraCompleta = await prisma.compra.findUnique({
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
        const response: ApiResponse<any> = {
            data: compraCompleta,
            message: Messages.compras.POST,
            status: 200
        };
        res.status(201).json(response);
    } catch (error) {
        console.error("Error al crear compra:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const updateCompra = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { idProveedor, metodoPago, total, productos, idSucursal = 1 } = req.body;

    try {
        const compraExistente = await prisma.compra.findUnique({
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
                    const stockExistente = await prisma.stock.findFirst({
                        where: {
                            idProducto: detalleAnterior.idProducto,
                            idSucursal: 1
                        }
                    });

                    if (stockExistente) {
                        await prisma.stock.update({
                            where: { id: stockExistente.id },
                            data: {
                                cantidad: {
                                    decrement: detalleAnterior.lote.cantidadActual
                                }
                            }
                        });
                    }

                    // Eliminar el lote
                    await prisma.lote.delete({
                        where: { id: detalleAnterior.lote.id }
                    });
                }
            }

            // 2. Eliminar detalles anteriores
            await prisma.detalleCompra.deleteMany({
                where: { idCompra: Number(id) }
            });

            // 3. Actualizar la compra con nuevos detalles
            const compraActualizada = await prisma.compra.update({
                where: { id: Number(id) },
                data: {
                    idProveedor: idProveedor !== undefined ? Number(idProveedor) : compraExistente.idProveedor,
                    metodoPago: metodoPago ?? compraExistente.metodoPago,
                    total: total !== undefined ? Number(total) : compraExistente.total,
                    DetalleCompra: {
                        create: productos.map((item: any) => ({
                            idProducto: Number(item.idProducto),
                            cantidad: Number(item.cantidad),
                            precioUnitario: Number(item.precioUnitario),
                            subTotal: Number(item.subTotal),
                            detalle: item.detalle ?? "",
                            fechaVencimiento: item.fechaVencimiento ? new Date(item.fechaVencimiento) : null,
                        }))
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
                const nuevoLote = await prisma.lote.create({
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
                await prisma.detalleCompra.update({
                    where: { id: detalleCompra.id },
                    data: { idLote: nuevoLote.id }
                });

                // Actualizar stock
                const stockExistente = await prisma.stock.findFirst({
                    where: {
                        idProducto: detalleCompra.idProducto,
                        idSucursal: 1
                    }
                });

                if (stockExistente) {
                    await prisma.stock.update({
                        where: { id: stockExistente.id },
                        data: {
                            cantidad: {
                                increment: detalleCompra.cantidad
                            }
                        }
                    });
                } else {
                    await prisma.stock.create({
                        data: {
                            idProducto: detalleCompra.idProducto,
                            idSucursal: 1,
                            cantidad: detalleCompra.cantidad
                        }
                    });
                }
            }

            // 5. Obtener respuesta completa
            const compraFinal = await prisma.compra.findUnique({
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

            const response: ApiResponse<any> = {
                data: compraFinal,
                message: Messages.compras.PUT,
                status: 200
            };
            res.status(200).json(response);
        } else {
            const compraActualizada = await prisma.compra.update({
                where: { id: Number(id) },
                data: {
                    idProveedor: idProveedor !== undefined ? Number(idProveedor) : compraExistente.idProveedor,
                    metodoPago: metodoPago ?? compraExistente.metodoPago,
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

            const response: ApiResponse<any> = {
                data: compraActualizada,
                message: Messages.compras.PUT,
                status: 200
            };
            res.status(200).json(response);
        }
    } catch (error) {
        console.error("Error al actualizar compra:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const deleteCompra = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const compraId = Number(id);

        await prisma.detalleCompra.deleteMany({
            where: {
                idCompra: compraId
            }
        });

        const compraEliminada = await prisma.compra.delete({
            where: {
                id: compraId
            }
        });

        const response: ApiResponse<CompraDTO> = {
            data: compraEliminada.id,
            status: 200,
            message: Messages.compras.DELETE
        };

        res.json(response);
    } catch (error) {
        console.error("Error al eliminar compra:", error);
        res.status(500).json({ message: Messages.error[500] });
    }
};
