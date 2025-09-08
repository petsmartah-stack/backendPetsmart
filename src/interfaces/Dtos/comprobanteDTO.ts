export interface ComprobanteDTO {
  id: number;
  idVenta: number;
  fileName: string;
  filePath: string;
  token: string;
  createdAt: Date;
  expiresAt: Date;
}

export interface ComprobanteResponseDTO {
  downloadLink: string;
  expiresAt: Date;
  fileName: string;
}

export interface VentaConRelacionesDTO {
  id: number;
  fecha: Date;
  total: number;
  tipoPago: string;
  descuento?: number;
  tipoDescuento?: string;
  cliente: {
    nombre: string;
    telefono: string;
    ci?: string;
    correo?: string;
  };
  sucursal: {
    nombre: string;
  };
  Usuario: {
    nombre: string;
  };
  VentaRegateo: Array<{
    cantidadVenta: number;
    precioUnitario: number;
    subTotal: number;
    productoRegateo: {
      nombre: string;
      descripcion: string;
    };
  }>;
}
export interface VentaConDetalleVentaDTO {
    id: number;
    fecha: Date;
    total: number;
    descuento?: number;
    tipoDescuento?: string;
    tipoPago: string;
    cliente: {
        nombre: string;
        telefono: string;
        ci?: string;
        correo?: string;
    };
    sucursal: {
        nombre: string;
        direcion: string;
    };
    Usuario: {
        nombre: string;
    };
    DetalleVenta: {
        cantidad: number;
        precioUnitario: number;
        subTotal: number;
        producto: {
            nombre: string;
            descripcion?: string;
            codigoBarra?: string;
            precioVentaBase: number;
        };
    }[];
}

export interface CorteConRelacionesDTO {
    id: number;
    fecha: Date;
    costoTotal: number;
    mascota: {
        id: number;
        nombre: string;
        raza: string;
        tamaño: string;
        cliente: {
            id: number;
            nombre: string;
            telefono: string;
            ci?: string;
            correo?: string;
        };
    };
    servicio?: {
        id: number;
        tipo: string;
        descripcion?: string;
        precio: number;
    };
    extras?: Array<{
        id: number;
        extra: {
            id: number;
            nombre: string;
            descripcion?: string;
            precio: number;
        };
    }>;
}

export interface ComprobanteCorteResponseDTO {
    downloadLink: string;
    expiresAt: Date;
    fileName: string;
}