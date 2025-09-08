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
exports.UnidadesController = void 0;
exports.UnidadesController = {
    createUnidad: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        // try {
        //   const unidad = await prisma.unidad.create({
        //     data: req.body,
        //   });
        //   if (!unidad) {
        //     res.status(404).json("no se pudo registrar en la bd ");
        //     return;
        //   }
        //   const response: ApiResponse<unidad> = {
        //     data: unidad,
        //     message: "Unidad creada exitosamente",
        //     status: 200,
        //   };
        //   res.status(200).json(response);
        // } catch (error) {
        //   console.error(error, error);
        //   res.status(500).json({ messages: "" });
        // }
    }),
    listUnidad: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        //   try {
        //     const unidad = await prisma.unidad.findMany({});
        //     if (!unidad) {
        //       res.status(404).json("no se pudo listar en la bd ");
        //       return;
        //     }
        //     const response: ApiResponse<unidad[]> = {
        //       data: unidad,
        //       message: "Unidad listado correcto",
        //       status: 200,
        //     };
        //     res.status(200).json(response);
        //   } catch (error) {
        //     console.error(error, error);
        //     res.status(500).json({ messages: "" });
        //   }
    }),
};
