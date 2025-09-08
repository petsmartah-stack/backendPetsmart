import { Producto } from "@prisma/client";
export type ProductoDTO = Producto;

export interface CreateProductoDTO extends ProductoDTO {
    stockInicial: {
        idSucursal: number;
        cantidad: number;
    }[];
};