import { convertir } from "../utils/conver";
import prisma from "../utils/prismaInstans";

interface ResultadoValidacion {
  ok: boolean;
  errores?: string[];
  detalles?: {
    idProducto: number;
    cantidadConvertida: number;
    unidad: string;
  }[];
}
export const validarStockDetalle = async (
  detalle: {
    idProducto: number;
    cantidad_venta: number;
    unidad_venta: string;
  }[],
  idSucursal: number
): Promise<ResultadoValidacion> => {
  const errores: string[] = [];
  const detallesConvertidos: ResultadoValidacion["detalles"] = [];

  for (const item of detalle) {
    const stock = await prisma.stock.findFirst({
      where: {
        idProducto: item.idProducto,
        idSucursal: idSucursal,
      },
      include: {
        producto: {
          select: {
            
          },
        },
      },
    });

    if (!stock) {
      errores.push(
        `No se encontró stock para el producto ID ${item.idProducto} en la sucursal ${idSucursal}`
      );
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
