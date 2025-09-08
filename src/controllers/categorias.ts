import { Response, Request } from "express";
import { Messages } from "../constants/messages";
import { CategoriaDTO } from "../interfaces/Dtos/categoriaDTS";
import { ApiResponse } from "../interfaces/apiResponse";
import prisma from "../utils/prismaInstans";

export const getCategoria = async (req: Request, res: Response): Promise<void> => {
    try {
        const Cate = await prisma.categoria.findMany({})

        const response: ApiResponse<CategoriaDTO[]> = {
            message: Messages.categoria[200],
            status: 200,
            data: Cate
        }
        res.status(200).json(response);
    } catch (error) {
        console.error(Messages.sucursal.error, error);
        res.status(500).json({ messages: Messages.sucursal[500] })
    }

}
export const postCategoria = async (req: Request, res: Response): Promise<void> => {
    try {
        const categoria = await prisma.categoria.create({
            data: req.body
        })
        const response: ApiResponse<CategoriaDTO> = {
            message: Messages.categoria[201],
            status: 200,
            data: categoria
        }
        res.status(201).json(response);
    } catch (error) {
        res.status(500).json({
            Messages: Messages.categoria[500]
        })
    }
}
export const putCategoria = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const categoria = await prisma.categoria.update({
            where: {
                id: Number(id)
            },
            data: req.body
        });
        const response: ApiResponse<CategoriaDTO> = {
            message: Messages.categoria.PUT,
            status: 200,
            data: categoria
        }
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({
            message: Messages.categoria[500]
        })
    }
}
export const deleteCategoria = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.categoria.delete({
            where: {
                id: Number(id)
            }
        })
        const response = {
            message: Messages.categoria.DELETE,
            status: 200,
            data: Number(id)
        }
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({
            messages: Messages.categoria[500]
        })
    }
}