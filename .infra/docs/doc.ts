type state =
  | "LLENO"
  | "MEDIO"
  | "VACIO"
  | "AGOTADO"
  | "DISPONIBLE"
  | "NO DISPONIBLE";

interface producto {
  id: number;
  nombre: string;
  descripcion: string;
  codigoBarra: string;
  foto: string;
  estado: state;
  categoria: {
    id: number;
    nombre: string;
  };
  Stock: {
    id: number;
    cantidad: number;
    idSucursal: number;
  }[];
  Marca: {
    id: number;
    nombre: string;
  };
  Presentacion: {
    id: number;
    item: string;
    cantidad: number;
    unidad: string;
  }[];
  precioCompra: number;
  precioVenta: number;
}
