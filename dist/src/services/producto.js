"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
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
    create: (data, file) => __awaiter(void 0, void 0, void 0, function* () {
        const { nombre, codigoBarra, descripcion, idCategoria, idMarca, stockInicial } = data;
        if (!nombre || !codigoBarra || !descripcion || !idCategoria || !idMarca || !stockInicial) {
            throw new Error("Datos requeridos faltantes");
        }
        const foto = file ? saveImagen(file) : "";
    }),
    getAll: () => __awaiter(void 0, void 0, void 0, function* () {
        return prismaInstans_1.default.producto.findMany({
            include: { categoria: true, marca: true, Stock: true },
        });
    }),
};
