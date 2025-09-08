import path from "path"
import fs from "fs"
import { CreateProductoDTO } from "../interfaces/Dtos/productoDTO";
import prisma from "../utils/prismaInstans";
const UPLOAD_DIR = path.join(__dirname, "../../public/images");

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const saveImagen = (file: Express.Multer.File): string => {
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(UPLOAD_DIR, fileName);
    fs.writeFileSync(filePath, file.buffer);
    return fileName;
};
export const productoService = {
    create: async (data: any, file: Express.Multer.File) => {
        const { nombre, codigoBarra, descripcion, idCategoria, idMarca, stockInicial } = data as CreateProductoDTO;
        if (!nombre || !codigoBarra || !descripcion || !idCategoria || !idMarca || !stockInicial) {
            throw new Error("Datos requeridos faltantes");
        }
        const foto = file ? saveImagen(file) : "";


    },
    getAll: async () => {
        return prisma.producto.findMany({
            include: { categoria: true, marca: true, Stock: true },
        });
    },
}