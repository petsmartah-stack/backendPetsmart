import { Response, Request } from "express";
import { ApiResponse } from "../interfaces/apiResponse";
import { Messages } from "../constants/messages";
import { generarComprobanteDetalleVenta } from "../services/comprobante";
import prisma from "../utils/prismaInstans";

export const getAllVentas = async (_req: Request, res: Response): Promise<void> => {
  try {
    const compra = await prisma.venta.findMany({
      where: {
        DetalleVenta: {
          some: {}
        }
      },
      orderBy: {
        fecha: 'desc'
      },
      include: {
        cliente: true,
        DetalleVenta: {
          include: {
            producto: true
          }
        }
      },
    });
    const response: ApiResponse<any> = {
      data: compra,
      message: 'Ventas recuperadas correctamente',
      status: 200
    }
    res.status(200).json(response);
  } catch (error) {
    console.error("Error al obtener compras:", error);
    res.status(500).json({ message: "Error interno del servidor", error });
  }
};
export const saveVenta = async (req: Request, res: Response): Promise<void> => {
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
    console.log(productos)
    for (const producto of productos) {
      if (producto.idLote) {
        const loteEspecifico = await prisma.lote.findFirst({
          where: {
            id: Number(producto.idLote),
            idProducto: Number(producto.idProducto),
            idSucursal: Number(idSucursal),
            cantidadActual: { gte: producto.cantidad }
          }
        });

        if (!loteEspecifico) {
          res.status(400).json({
            message: `Lote específico no disponible o sin stock suficiente para el producto ID: ${producto.idProducto}`
          });
          return;
        }
      } else {
        const stockDisponible = await prisma.stock.findFirst({
          where: {
            idProducto: Number(producto.idProducto),
            idSucursal: Number(idSucursal)
          }
        });

        if (!stockDisponible || stockDisponible.cantidad < producto.cantidad) {
          res.status(400).json({
            message: `Stock insuficiente para el producto ID: ${producto.idProducto}. Stock disponible: ${stockDisponible?.cantidad || 0}`
          });
          return;
        }
      }
    }

    // Crear la venta principal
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
        DetalleVenta: {
          create: productos.map((item: any) => ({
            idProducto: Number(item.idProducto),
            cantidad: Number(item.cantidad),
            precioUnitario: Number(item.precioUnitario),
            subTotal: Number(item.subTotal),
          })),
        },
      },
      include: {
        DetalleVenta: true
      }
    });

    for (const detalleVenta of nuevaVenta.DetalleVenta) {
      const productoOriginal = productos.find((p: any) => Number(p.idProducto) === detalleVenta.idProducto);

      if (productoOriginal?.idLote) {
        const loteEspecifico = await prisma.lote.findUnique({
          where: { id: Number(productoOriginal.idLote) }
        });

        if (!loteEspecifico || loteEspecifico.cantidadActual < detalleVenta.cantidad) {
          throw new Error(`Lote específico no disponible para el producto ID: ${detalleVenta.idProducto}`);
        }

        await prisma.detalleVentaLote.create({
          data: {
            idDetalleVenta: detalleVenta.id,
            idLote: loteEspecifico.id,
            cantidad: detalleVenta.cantidad
          }
        });

        await prisma.lote.update({
          where: { id: loteEspecifico.id },
          data: {
            cantidadActual: {
              decrement: detalleVenta.cantidad
            }
          }
        });

      } else {
        let cantidadPendiente = detalleVenta.cantidad;

        const lotesDisponibles = await prisma.lote.findMany({
          where: {
            idProducto: detalleVenta.idProducto,
            idSucursal: Number(idSucursal),
            cantidadActual: { gt: 0 }
          },
          orderBy: [
            {
              id: 'asc'
            }
            /* { fechaVence: { sort: 'asc', nulls: 'last' } },
            { fechaIngreso: 'asc' } */
          ]
        });

        if (lotesDisponibles.length === 0) {
          throw new Error(`No hay lotes disponibles para el producto ID: ${detalleVenta.idProducto}`);
        }

        for (const lote of lotesDisponibles) {
          if (cantidadPendiente <= 0) break;

          const cantidadAUsar = Math.min(cantidadPendiente, lote.cantidadActual);

          await prisma.detalleVentaLote.create({
            data: {
              idDetalleVenta: detalleVenta.id,
              idLote: lote.id,
              cantidad: cantidadAUsar
            }
          });

          await prisma.lote.update({
            where: { id: lote.id },
            data: {
              cantidadActual: { decrement: cantidadAUsar }
            }
          });

          cantidadPendiente -= cantidadAUsar;
        }

        if (cantidadPendiente > 0) {
          throw new Error(`No hay suficiente stock disponible para el producto ID: ${detalleVenta.idProducto}`);
        }
      }

      await prisma.stock.update({
        where: {
          idProducto_idSucursal: {
            idProducto: detalleVenta.idProducto,
            idSucursal: Number(idSucursal)
          }
        },
        data: {
          cantidad: { decrement: detalleVenta.cantidad }
        }
      });
    }

    // Obtener la venta completa con todas las relaciones
    const ventaCompleta = await prisma.venta.findUnique({
      where: { id: nuevaVenta.id },
      include: {
        DetalleVenta: {
          include: {
            producto: {
              select: {
                nombre: true,
                codigoBarra: true,
                descripcion: true,
                precioVentaBase: true
              }
            },
            DetalleVentaLote: {
              include: {
                lote: {
                  select: {
                    numeroLote: true,
                    fechaVence: true,
                    precioCompra: true
                  }
                }
              }
            }
          }
        },
        cliente: {
          select: {
            nombre: true,
            correo: true,
            telefono: true
          }
        },
        sucursal: {
          select: {
            nombre: true,
            direcion: true
          }
        },
        Usuario: {
          select: {
            nombre: true
          }
        }
      }
    });
    let comprobante = null;
    if (generarComprobante) {
      try {
        comprobante = await generarComprobanteDetalleVenta(nuevaVenta.id);
      } catch (comprobanteError) {
        console.error('Error generando comprobante (venta exitosa):', comprobanteError);
      }
    }

    const response: ApiResponse<any> = {
      data: generarComprobante
        ? {
          ...ventaCompleta,
          comprobante
        }
        : ventaCompleta,
      message: "Se realizo la venta con exito",
      status: 200
    };

    res.status(201).json(response);

  } catch (error) {
    console.error("Error al crear venta:", error);

  }
};
export const getStockDisponible = async (req: Request, res: Response): Promise<void> => {
  try {
    const { idProducto, idSucursal } = req.params;

    const stock = await prisma.stock.findFirst({
      where: {
        idProducto: Number(idProducto),
        idSucursal: Number(idSucursal)
      },
      include: {
        producto: {
          select: {
            nombre: true,
            precioVentaBase: true
          }
        }
      }
    });

    if (!stock) {
      res.status(404).json({ message: "Stock no encontrado" });
      return;
    }

    // Obtener lotes disponibles
    const lotes = await prisma.lote.findMany({
      where: {
        idProducto: Number(idProducto),
        idSucursal: Number(idSucursal),
        cantidadActual: {
          gt: 0
        }
      },
      select: {
        numeroLote: true,
        cantidadActual: true,
        fechaVence: true,
        precioCompra: true
      },
      orderBy: [
        { fechaVence: { sort: 'asc', nulls: 'last' } },
        { fechaIngreso: 'asc' }
      ]
    });

    const response: ApiResponse<any> = {
      data: {
        stock: stock.cantidad,
        producto: stock.producto,
        lotes
      },
      message: "Stock obtenido correctamente",
      status: 200
    };

    res.status(200).json(response);

  } catch (error) {
    console.error("Error al obtener stock:", error);
    res.status(500).json({
      message: "Error interno del servidor",
      error: error
    });
  }
};
export const updateVenta = async (req: Request, res: Response): Promise<void> => {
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

    if (!id) {
      res.status(400).json({ message: "ID de venta requerido." });
      return;
    }

    // Validar que no se esté intentando guardar sin productos
    if (!productos || productos.length === 0) {
      res.status(400).json({
        message: "No se puede actualizar una venta sin productos. Si desea eliminar todos los productos, considere eliminar la venta completa."
      });
      return;
    }

    // Verificar si la venta existe
    const ventaExistente = await prisma.venta.findUnique({
      where: { id: Number(id) },
      include: {
        DetalleVenta: {
          include: {
            DetalleVentaLote: true
          }
        }
      }
    });

    if (!ventaExistente) {
      res.status(404).json({ message: "Venta no encontrada." });
      return;
    }

    if (!idCliente || !idSucursal || !tipoPago || !usuarioId || !total) {
      res.status(400).json({ message: "Faltan datos necesarios." });
      return;
    }

    // Revertir el stock de la venta anterior
    for (const detalle of ventaExistente.DetalleVenta) {
      // Restaurar cantidades en lotes
      for (const detalleVentaLote of detalle.DetalleVentaLote) {
        await prisma.lote.update({
          where: { id: detalleVentaLote.idLote },
          data: {
            cantidadActual: { increment: detalleVentaLote.cantidad }
          }
        });
      }

      // Restaurar stock general
      await prisma.stock.update({
        where: {
          idProducto_idSucursal: {
            idProducto: detalle.idProducto,
            idSucursal: ventaExistente.idSucursal
          }
        },
        data: {
          cantidad: { increment: detalle.cantidad }
        }
      });
    }

    // Eliminar detalles anteriores
    await prisma.detalleVentaLote.deleteMany({
      where: {
        idDetalleVenta: {
          in: ventaExistente.DetalleVenta.map(d => d.id)
        }
      }
    });

    await prisma.detalleVenta.deleteMany({
      where: { idVenta: Number(id) }
    });

    // Validar stock de forma optimizada (solo productos nuevos o con aumento de cantidad)
    for (const producto of productos) {
      const cantidadOriginal = ventaExistente.DetalleVenta.find(
        d => d.idProducto === Number(producto.idProducto)
      )?.cantidad || 0;

      // Solo validar si la nueva cantidad es mayor a la original o es un producto nuevo
      const cantidadAdicional = Number(producto.cantidad) - cantidadOriginal;

      if (cantidadAdicional > 0) {
        if (producto.idLote) {
          const loteEspecifico = await prisma.lote.findFirst({
            where: {
              id: Number(producto.idLote),
              idProducto: Number(producto.idProducto),
              idSucursal: Number(idSucursal),
              cantidadActual: { gte: cantidadAdicional }
            }
          });

          if (!loteEspecifico) {
            res.status(400).json({
              message: `Lote específico no disponible o sin stock suficiente para aumentar la cantidad del producto ID: ${producto.idProducto}. Cantidad adicional requerida: ${cantidadAdicional}`
            });
            return;
          }
        } else {
          const stockDisponible = await prisma.stock.findFirst({
            where: {
              idProducto: Number(producto.idProducto),
              idSucursal: Number(idSucursal)
            }
          });

          if (!stockDisponible || stockDisponible.cantidad < cantidadAdicional) {
            res.status(400).json({
              message: `Stock insuficiente para aumentar la cantidad del producto ID: ${producto.idProducto}. Stock disponible: ${stockDisponible?.cantidad || 0}, cantidad adicional requerida: ${cantidadAdicional}`
            });
            return;
          }
        }
      }

      // Para productos completamente nuevos (no estaban en la venta original)
      if (cantidadOriginal === 0) {
        if (producto.idLote) {
          const loteEspecifico = await prisma.lote.findFirst({
            where: {
              id: Number(producto.idLote),
              idProducto: Number(producto.idProducto),
              idSucursal: Number(idSucursal),
              cantidadActual: { gte: Number(producto.cantidad) }
            }
          });

          if (!loteEspecifico) {
            res.status(400).json({
              message: `Lote específico no disponible o sin stock suficiente para el nuevo producto ID: ${producto.idProducto}`
            });
            return;
          }
        } else {
          const stockDisponible = await prisma.stock.findFirst({
            where: {
              idProducto: Number(producto.idProducto),
              idSucursal: Number(idSucursal)
            }
          });

          if (!stockDisponible || stockDisponible.cantidad < Number(producto.cantidad)) {
            res.status(400).json({
              message: `Stock insuficiente para el nuevo producto ID: ${producto.idProducto}. Stock disponible: ${stockDisponible?.cantidad || 0}, cantidad requerida: ${producto.cantidad}`
            });
            return;
          }
        }
      }
    }

    // Actualizar la venta principal
    const ventaActualizada = await prisma.venta.update({
      where: { id: Number(id) },
      data: {
        total: Number(total),
        idSucursal: Number(idSucursal),
        idCliente: Number(idCliente),
        tipoPago,
        descuento: descuento ? Number(descuento) : null,
        tipoDescuento,
        usuarioId: Number(usuarioId),
        DetalleVenta: {
          create: productos.map((item: any) => ({
            idProducto: Number(item.idProducto),
            cantidad: Number(item.cantidad),
            precioUnitario: Number(item.precioUnitario),
            subTotal: Number(item.subTotal),
          })),
        },
      },
      include: {
        DetalleVenta: true
      }
    });

    // Procesar nuevos detalles de venta (misma lógica que saveVenta)
    for (const detalleVenta of ventaActualizada.DetalleVenta) {
      const productoOriginal = productos.find((p: any) => Number(p.idProducto) === detalleVenta.idProducto);

      if (productoOriginal?.idLote) {
        const loteEspecifico = await prisma.lote.findUnique({
          where: { id: Number(productoOriginal.idLote) }
        });

        if (!loteEspecifico || loteEspecifico.cantidadActual < detalleVenta.cantidad) {
          throw new Error(`Lote específico no disponible para el producto ID: ${detalleVenta.idProducto}`);
        }

        await prisma.detalleVentaLote.create({
          data: {
            idDetalleVenta: detalleVenta.id,
            idLote: loteEspecifico.id,
            cantidad: detalleVenta.cantidad
          }
        });

        await prisma.lote.update({
          where: { id: loteEspecifico.id },
          data: {
            cantidadActual: { decrement: detalleVenta.cantidad }
          }
        });

      } else {
        let cantidadPendiente = detalleVenta.cantidad;

        const lotesDisponibles = await prisma.lote.findMany({
          where: {
            idProducto: detalleVenta.idProducto,
            idSucursal: Number(idSucursal),
            cantidadActual: { gt: 0 }
          },
          orderBy: [
            { fechaVence: { sort: 'asc', nulls: 'last' } },
            { fechaIngreso: 'asc' }
          ]
        });

        if (lotesDisponibles.length === 0) {
          throw new Error(`No hay lotes disponibles para el producto ID: ${detalleVenta.idProducto}`);
        }

        for (const lote of lotesDisponibles) {
          if (cantidadPendiente <= 0) break;

          const cantidadAUsar = Math.min(cantidadPendiente, lote.cantidadActual);

          await prisma.detalleVentaLote.create({
            data: {
              idDetalleVenta: detalleVenta.id,
              idLote: lote.id,
              cantidad: cantidadAUsar
            }
          });

          await prisma.lote.update({
            where: { id: lote.id },
            data: {
              cantidadActual: { decrement: cantidadAUsar }
            }
          });

          cantidadPendiente -= cantidadAUsar;
        }

        if (cantidadPendiente > 0) {
          throw new Error(`No hay suficiente stock disponible para el producto ID: ${detalleVenta.idProducto}`);
        }
      }

      await prisma.stock.update({
        where: {
          idProducto_idSucursal: {
            idProducto: detalleVenta.idProducto,
            idSucursal: Number(idSucursal)
          }
        },
        data: {
          cantidad: { decrement: detalleVenta.cantidad }
        }
      });
    }

    // Obtener la venta completa actualizada
    const ventaCompleta = await prisma.venta.findUnique({
      where: { id: ventaActualizada.id },
      include: {
        DetalleVenta: {
          include: {
            producto: {
              select: {
                nombre: true,
                codigoBarra: true,
                descripcion: true,
                precioVentaBase: true
              }
            },
            DetalleVentaLote: {
              include: {
                lote: {
                  select: {
                    numeroLote: true,
                    fechaVence: true,
                    precioCompra: true
                  }
                }
              }
            }
          }
        },
        cliente: {
          select: {
            nombre: true,
            correo: true,
            telefono: true
          }
        },
        sucursal: {
          select: {
            nombre: true,
            direcion: true
          }
        },
        Usuario: {
          select: {
            nombre: true
          }
        }
      }
    });

    const response: ApiResponse<any> = {
      data: ventaCompleta,
      message: "Venta actualizada con éxito",
      status: 200
    };

    res.status(200).json(response);

  } catch (error) {
    console.error("Error al actualizar venta:", error);
    res.status(500).json({
      message: "Error interno del servidor al actualizar la venta",
      status: 500
    });
  }
};
export const eliminarVenta = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({ message: "ID de venta requerido." });
      return;
    }

    const ventaExistente = await prisma.venta.findUnique({
      where: { id: Number(id) },
      include: {
        DetalleVenta: {
          include: {
            DetalleVentaLote: true
          }
        }
      }
    });

    if (!ventaExistente) {
      res.status(404).json({ message: "Venta no encontrada." });
      return;
    }

    for (const detalle of ventaExistente.DetalleVenta) {
      for (const detalleVentaLote of detalle.DetalleVentaLote) {
        await prisma.lote.update({
          where: { id: detalleVentaLote.idLote },
          data: {
            cantidadActual: { increment: detalleVentaLote.cantidad }
          }
        });
      }

      await prisma.stock.update({
        where: {
          idProducto_idSucursal: {
            idProducto: detalle.idProducto,
            idSucursal: ventaExistente.idSucursal
          }
        },
        data: {
          cantidad: { increment: detalle.cantidad }
        }
      });
    }

    await prisma.detalleVentaLote.deleteMany({
      where: {
        idDetalleVenta: {
          in: ventaExistente.DetalleVenta.map(d => d.id)
        }
      }
    });

    await prisma.detalleVenta.deleteMany({
      where: { idVenta: Number(id) }
    });

    await prisma.venta.delete({
      where: { id: Number(id) }
    });

    const response: ApiResponse<null> = {
      data: ventaExistente.id,
      message: "Venta eliminada con éxito",
      status: 200
    };

    res.status(200).json(response);

  } catch (error) {
    console.error("Error al eliminar venta:", error);
    res.status(500).json({
      message: "Error interno del servidor al eliminar la venta",
      status: 500
    });
  }
};