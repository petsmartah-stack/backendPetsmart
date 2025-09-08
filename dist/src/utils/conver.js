"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.convertir = void 0;
const UNIDADES = {
    GRAMO: 1,
    GRAMOS: 1,
    KILOGRAMOS: 1000,
    MG: 0.001,
    LIBRA: 453.592,
    KILOS: 1000,
    CAJA: 1,
    BOLSA: 1,
};
const UNIDADES_ABSOLUTAS = new Set([
    "CAJA",
    "BOLSA",
    "JUGUETE",
    "UNIDAD",
    "PIEZA",
]);
const convertir = (cantidad_venta, unidadBase, unidadVenta) => {
    console.log(unidadBase);
    console.log(unidadVenta);
    if (!unidadBase || !unidadVenta) {
        throw new Error("Unidad base o de venta no definida");
    }
    const unidadBaseUpper = unidadBase.toUpperCase();
    const unidadVentaUpper = unidadVenta.toUpperCase();
    const esAbsoluta = UNIDADES_ABSOLUTAS.has(unidadBaseUpper);
    if (esAbsoluta) {
        if (unidadBaseUpper !== unidadVentaUpper) {
            throw new Error(`Unidad de venta '${unidadVenta}' incompatible con unidad absoluta '${unidadBase}'`);
        }
        if (!Number.isInteger(cantidad_venta)) {
            throw new Error(`No se puede vender en fracciones de una unidad absoluta (${unidadBase})`);
        }
        return {
            cantidad: cantidad_venta,
            unidad: unidadBase,
        };
    }
    const base = UNIDADES[unidadBaseUpper];
    const venta = UNIDADES[unidadVentaUpper];
    if (!base || !venta) {
        throw new Error(`Unidad no reconocida: ${unidadBase} o ${unidadVenta}`);
    }
    const cantidadConvertida = (cantidad_venta * venta) / base;
    return {
        cantidad: cantidadConvertida,
        unidad: unidadBase,
    };
};
exports.convertir = convertir;
/*
interface responseConvertir {
  cantidad: number;
  unidad: string;
}

const UNIDADES: Record<string, number> = {
  GRAMO: 1,
  GRAMOS: 1,
  KILO: 1000,
  KILOS: 1000,
  KILOGRAMO: 1000,
  KILOGRAMOS: 1000,
  MG: 0.001,
  LIBRA: 453.592,
  CAJA: 1,
  BOLSA: 1,
};

const UNIDADES_ABSOLUTAS = new Set([
  "CAJA",
  "BOLSA",
  "JUGUETE",
  "UNIDAD",
  "PIEZA",
]);

export const convertir = (
  cantidad_venta: number,
  unidadBase: string,
  unidadVenta: string
): responseConvertir => {
  console.log(unidadBase);
  console.log(unidadVenta);

  if (!unidadBase || !unidadVenta) {
    throw new Error("Unidad base o de venta no definida");
  }

  const unidadBaseUpper = unidadBase.toUpperCase();
  const unidadVentaUpper = unidadVenta.toUpperCase();

  const esAbsoluta = UNIDADES_ABSOLUTAS.has(unidadBaseUpper);

  if (esAbsoluta) {
    if (unidadBaseUpper !== unidadVentaUpper) {
      throw new Error(
        `Unidad de venta '${unidadVenta}' incompatible con unidad absoluta '${unidadBase}'`
      );
    }
    if (!Number.isInteger(cantidad_venta)) {
      throw new Error(
        `No se puede vender en fracciones de una unidad absoluta (${unidadBase})`
      );
    }
    return {
      cantidad: cantidad_venta,
      unidad: unidadBase,
    };
  }

  const base = UNIDADES[unidadBaseUpper];
  const venta = UNIDADES[unidadVentaUpper];

  if (!base || !venta) {
    throw new Error(`Unidad no reconocida: ${unidadBase} o ${unidadVenta}`);
  }

  const cantidadConvertida = (cantidad_venta * venta) / base;

  return {
    cantidad: cantidadConvertida,
    unidad: unidadBase,
  };
}; */ 
