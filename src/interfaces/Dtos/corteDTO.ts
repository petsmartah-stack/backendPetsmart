export interface CorteDTO {
    mascota: {
      nombre: string;
      raza?: string;
      tamaño: "GRANDE" | "MEDIANO" | "PEQUEÑO";
    };
    idCliente: string; 
    corte: {
      servicioId: string | number;
      extrasIds: (string | number)[];
      costoTotal: string; 
    };
  }
  