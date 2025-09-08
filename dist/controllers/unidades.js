"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnidadesController = void 0;
exports.UnidadesController = {
    createUnidad: async (req, res) => {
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
    },
    listUnidad: async (req, res) => {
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
    },
};
