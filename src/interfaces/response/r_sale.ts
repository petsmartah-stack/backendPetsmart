import { ApiResponse } from "../apiResponse";

export interface ClienteVenta {
  id: number;
  nombre: string;
  telefono: string;
  correo: string | null;
}

export interface ProductoVendido {
  idProducto: number;
  nombre: string;
  cantidad: number;
  unidadVenta: string;
  precioUnitario: number;
  subTotal: number;
  cantidadConvertida: number;
  unidadBase: string;
}

export interface VentaDetalleResponse {
  id:number;
  fecha: Date;
  total: number;
  tipoPago: string;
  descuento?: number;
  tipoDescuento?: string;
  cliente: ClienteVenta;
  productos: ProductoVendido[];
}

export type VentaApiResponse = ApiResponse<{ venta: VentaDetalleResponse }>;
