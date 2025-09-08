import { Request, Response } from "express";
import { ApiResponse } from "../interfaces/apiResponse";

export const UnidadesController = {
  createUnidad: async (req: Request, res: Response): Promise<void> => {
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
  listUnidad: async (req: Request, res: Response): Promise<void> => {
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
