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
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        yield prisma.servicio.deleteMany();
        const servicios = [
            {
                tipo: client_1.TipoCorte.BASICO,
                tamaño: client_1.Tamaño.PEQUEÑO,
                precio: 60,
                descripcion: "Baño, corte rapado, corte carita, corte de uñas, limpieza de orejas",
            },
            {
                tipo: client_1.TipoCorte.BASICO,
                tamaño: client_1.Tamaño.MEDIANO,
                precio: 90,
                descripcion: "Baño, corte rapado, corte carita, corte de uñas, limpieza de orejas",
            },
            {
                tipo: client_1.TipoCorte.BASICO,
                tamaño: client_1.Tamaño.GRANDE,
                precio: 150,
                descripcion: "Baño, corte rapado, corte carita, corte de uñas, limpieza de orejas",
            },
            {
                tipo: client_1.TipoCorte.PREMIUM,
                tamaño: client_1.Tamaño.PEQUEÑO,
                precio: 50,
                descripcion: "Baño, corte, corte carita, limpieza de orejas, hidratación básica",
            },
            {
                tipo: client_1.TipoCorte.PREMIUM,
                tamaño: client_1.Tamaño.MEDIANO,
                precio: 110,
                descripcion: "Baño, corte, corte carita, limpieza de orejas, hidratación básica",
            },
            {
                tipo: client_1.TipoCorte.PREMIUM,
                tamaño: client_1.Tamaño.GRANDE,
                precio: 180,
                descripcion: "Baño, corte, corte carita, limpieza de orejas, hidratación básica",
            },
            {
                tipo: client_1.TipoCorte.PLUSPREMIUM,
                tamaño: client_1.Tamaño.PEQUEÑO,
                precio: 100,
                descripcion: "Baño, corte, corte carita, corte de uñas, limpieza de orejas, hidratación básica",
            },
            {
                tipo: client_1.TipoCorte.PLUSPREMIUM,
                tamaño: client_1.Tamaño.MEDIANO,
                precio: 130,
                descripcion: "Baño, corte, corte carita, corte de uñas, limpieza de orejas, hidratación básica",
            },
            {
                tipo: client_1.TipoCorte.PLUSPREMIUM,
                tamaño: client_1.Tamaño.GRANDE,
                precio: 220,
                descripcion: "Baño, corte, corte carita, corte de uñas, limpieza de orejas, hidratación básica",
            },
        ];
        yield prisma.servicio.createMany({ data: servicios });
        yield prisma.extra.deleteMany();
        // Extras
        const extras = [
            { nombre: "Cepillado de dientes", precio: 15, descripcion: null },
            { nombre: "Hidratación de pelaje", precio: 30, descripcion: null },
            { nombre: "Depilación auditiva", precio: 25, descripcion: null },
            { nombre: "Corte de uñas", precio: 15, descripcion: null },
            {
                nombre: "Extracción de glándulas",
                precio: 15,
                descripcion: "Bajo receta veterinaria",
            },
            {
                nombre: "Secado especial",
                precio: 30,
                descripcion: "En caso de perros que no porten sonido",
            },
        ];
        yield prisma.extra.createMany({ data: extras });
        const sucursal = [
            { nombre: 'Petshop', telefono: 68548545, direcion: "av.America entre primera circumbalacion" },
            { nombre: 'Petshop 2', telefono: 72240050, direcion: "av.Libertador entre primera circumbalacion" },
        ];
        yield prisma.sucursal.createMany({ data: sucursal });
        yield prisma.usuario.deleteMany();
        const usuario = [
            { nombre: 'Josh', rol: "ADMIN", usuario: "admin", password: "$2b$10$5uC0DbVR73xR.VfQiBc3ceNp9XgJmJk3/UiSfvA/b1xhr3BN83/sy", superadmin: true, telefono: "68548022", idSucursal: 1 },
            { nombre: 'Jose', rol: "CAJERO", usuario: "joseCaja", password: "$2b$10$5uC0DbVR73xR.VfQiBc3ceNp9XgJmJk3/UiSfvA/b1xhr3BN83/sy", superadmin: false, telefono: "68858475", idSucursal: 1 },
            { nombre: 'Daniel', rol: "CORTE", usuario: "joseCorte", password: "$2b$10$5uC0DbVR73xR.VfQiBc3ceNp9XgJmJk3/UiSfvA/b1xhr3BN83/sy", superadmin: false, telefono: "68858475", idSucursal: 1 }
        ];
        yield prisma.usuario.createMany({ data: usuario });
    });
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
