import { Request, Response } from "express";
import { ApiResponse } from "../interfaces/apiResponse";
import { ClienteDTO } from "../interfaces/Dtos/clienteDTO";
import { Messages } from "../constants/messages";
import prisma from "../utils/prismaInstans";

export const getClientes = async (req: Request, res: Response): Promise<void> => {
    try {
        const client = await prisma.cliente.findMany({})
        const response: ApiResponse<ClienteDTO[]> = {
            message: Messages.cliente.GET,
            status: 200,
            data: client
        }
        res.json(response);
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const getCliente = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const client = await prisma.cliente.findUnique({
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ClienteDTO> = {
            message: Messages.cliente.GETUNIQUET,
            status: 201,
            data: client
        }
        res.json(response);
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const createCliente = async (req: Request, res: Response): Promise<void> => {
    try {
        const client = await prisma.cliente.create({
            data: req.body
        })
        const response: ApiResponse<ClienteDTO> = {
            data: client,
            status: 200,
            message: Messages.cliente.POST
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const updateCliente = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const client = await prisma.cliente.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ClienteDTO> = {
            data: client,
            status: 200,
            message: Messages.cliente.PUT
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const deleteCliente = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const client = await prisma.cliente.delete({
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ClienteDTO> = {
            data: client.id,
            status: 200,
            message: Messages.cliente.DELETE
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const getClienteMascotas = async (req: Request, res: Response): Promise<void> => {
    try {
        const clientes = await prisma.cliente.findMany({
            include: {
                Mascota: true
            }
        })
        const response = {
            status: 200,
            data: clientes,
            messages: Messages.cliente.GET
        }
        res.json(response);
    } catch (error) {
        res.json({ message: Messages.error[500] })
    }
}