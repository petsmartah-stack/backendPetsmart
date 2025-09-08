import { Request, Response } from "express";
import { ApiResponse } from "../interfaces/apiResponse";
import { MascotaDTO } from "../interfaces/Dtos/mascotaDTO";
import { Messages } from "../constants/messages";
import prisma from "../utils/prismaInstans";

export const postMascota = async (req: Request, res: Response): Promise<void> => {
    try {
        const mascota = await prisma.mascota.create({ data: req.body })
        const response: ApiResponse<MascotaDTO> = {
            data: mascota,
            status: 200,
            message: Messages.mascota.POST
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ error: 'Error al crear mascota' })
    }
}

export const getMascota = async (_req: Request, res: Response): Promise<void> => {
    try {

        const mascotas = await prisma.mascota.findMany({ include: { cliente: true } })
        const response = {
            data: mascotas,
            status: 200,
            message: Messages.mascota.GET
        }
        res.json(response)
    } catch (error) {
        res.json({message:Messages.error[500]})
    }
}