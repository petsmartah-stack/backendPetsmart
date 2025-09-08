import { Response, Request } from "express";
import { ApiResponse } from "../interfaces/apiResponse";
import { MarcaDTO } from "../interfaces/Dtos/marcaDTO";
import { Messages } from "../constants/messages";
import prisma from "../utils/prismaInstans";


export const getMarca = async (req: Request, res: Response) => {
    try {
        const marca = await prisma.marca.findMany({})
        const response: ApiResponse<MarcaDTO[]> = {
            message: Messages.marca.GET,
            status: 200,
            data: marca
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const postMarca = async (req: Request, res: Response) => {
    try {
        const marca = await prisma.marca.create({
            data: req.body
        })
        const response: ApiResponse<MarcaDTO> = {
            message: Messages.marca.POST,
            status: 200,
            data: marca
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const putMarca = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const marca = await prisma.marca.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<MarcaDTO> = {
            message: Messages.marca.PUT,
            status: 200,
            data: marca
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const deleteMarca = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
         await prisma.marca.delete({
            where: {
                id: Number(id)
            }
        })
        const response = {
            message: Messages.marca.PUT,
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