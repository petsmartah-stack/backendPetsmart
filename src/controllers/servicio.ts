import { Request, Response } from 'express'
import { Messages } from '../constants/messages';
import { ServicioDTO } from '../interfaces/Dtos/servicioDTO';
import { ApiResponse } from '../interfaces/apiResponse';
import prisma from '../utils/prismaInstans';
export const getServicios = async (_req: Request, res: Response): Promise<void> => {
    try {
        const servicios = await prisma.servicio.findMany()
        const response = {
            data: servicios,
            status: 200,
            message: Messages.servicios.GET
        }
        res.json(response)
    } catch (error) {
        res.json({ message: Messages.error[500] })
    }
}

export const postServicios = async (req: Request, res: Response) => {
    try {
        const { tipo, tamaño, precio, descripcion } = req.body;

        const servicio = await prisma.servicio.create({
            data: {
                tipo: tipo,
                tamaño: tamaño,
                precio: Number(precio),
                descripcion: descripcion
            }
        })
        const response: ApiResponse<ServicioDTO> = {
            message: Messages.servicios.POST,
            status: 200,
            data: servicio
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const putServicios = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { tipo, tamaño, precio, descripcion } = req.body;

        const Servicio = await prisma.servicio.update({
            data: {
                tipo: tipo,
                tamaño: tamaño,
                precio: Number(precio),
                descripcion: descripcion
            },
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ServicioDTO> = {
            message: Messages.servicios.PUT,
            status: 200,
            data: Servicio
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const deleteServicios = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.servicio.delete({
            where: {
                id: Number(id)
            }
        })
        const response = {
            message: Messages.servicios.PUT,
            status: 200,
            data: Number(id)
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}

