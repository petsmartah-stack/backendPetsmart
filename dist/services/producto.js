"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.productoService = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const UPLOAD_DIR = path_1.default.join(__dirname, "../../public/images");
if (!fs_1.default.existsSync(UPLOAD_DIR)) {
    fs_1.default.mkdirSync(UPLOAD_DIR, { recursive: true });
}
const saveImagen = (file) => {
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path_1.default.join(UPLOAD_DIR, fileName);
    fs_1.default.writeFileSync(filePath, file.buffer);
    return fileName;
};
exports.productoService = {
    create: async (data, file) => {
        const { nombre, codigoBarra, descripcion, idCategoria, idMarca, stockInicial } = data;
        if (!nombre || !codigoBarra || !descripcion || !idCategoria || !idMarca || !stockInicial) {
            throw new Error("Datos requeridos faltantes");
        }
        const foto = file ? saveImagen(file) : "";
    },
    getAll: async () => {
        return prismaInstans_1.default.producto.findMany({
            include: { categoria: true, marca: true, Stock: true },
        });
    },
};
