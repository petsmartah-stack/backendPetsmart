import { Request, Response } from 'express'
import { Messages } from '../constants/messages';
import { ServicioDTO } from '../interfaces/Dtos/servicioDTO';
import { ApiResponse } from '../interfaces/apiResponse';
import { Decimal } from '@prisma/client/runtime/library';
import { ExtraDTO } from '../interfaces/Dtos/extraDTO';
import prisma from '../utils/prismaInstans';

export const getExtras = async (_req: Request, res: Response): Promise<void> => {
    try {
        const Extra = await prisma.extra.findMany()
        const response = {
            data: Extra,
            status: 200,
            message: Messages.extras.GET
        }
        res.json(response)
    } catch (error) {
        res.json({ message: Messages.error[500] })
    }
}

export const postExtras = async (req: Request, res: Response) => {
    try {
        const { nombre, precio, descripcion } = req.body;

        const extra = await prisma.extra.create({
            data: {
                nombre: nombre,
                precio: Number(precio),
                descripcion: descripcion
            }
        })
        const response: ApiResponse<ExtraDTO> = {
            message: Messages.extras.POST,
            status: 200,
            data: extra
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const putExtras = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { nombre, precio, descripcion } = req.body;

        const Extra = await prisma.extra.update({
            data: {
                nombre: nombre,
                precio: Number(precio),
                descripcion: descripcion
            },
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ExtraDTO> = {
            message: Messages.extras.PUT,
            status: 200,
            data: Extra
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const deleteExtras = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.extra.delete({
            where: {
                id: Number(id)
            }
        })
        const response = {
            message: Messages.extras.PUT,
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

