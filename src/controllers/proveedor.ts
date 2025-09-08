import { Request, Response } from "express";
import { ApiResponse } from "../interfaces/apiResponse";
import { ClienteDTO } from "../interfaces/Dtos/clienteDTO";
import { Messages } from "../constants/messages";
import { ProveedorDTO } from "../interfaces/Dtos/proveedorDTO";
import prisma from "../utils/prismaInstans";

export const getProveedores = async (req: Request, res: Response): Promise<void> => {
    try {
        const proveedor = await prisma.proveedor.findMany({})
        const response: ApiResponse<ProveedorDTO[]> = {
            message: Messages.proveedor.GET,
            status: 200,
            data: proveedor
        }
        res.json(response);
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const getProveedor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const proveedor = await prisma.proveedor.findUnique({
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ProveedorDTO> = {
            message: Messages.proveedor.GETUNIQUET,
            status: 201,
            data: proveedor
        }
        res.json(response);
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const createProveedor = async (req: Request, res: Response): Promise<void> => {
    try {
        const proveedor = await prisma.proveedor.create({
            data: req.body
        })
        const response: ApiResponse<ProveedorDTO> = {
            data: proveedor,
            status: 200,
            message: Messages.proveedor.POST
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const updateProveedor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const proveedor = await prisma.proveedor.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ProveedorDTO> = {
            data: proveedor,
            status: 200,
            message: Messages.proveedor.PUT
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const deleteProveedor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const proveedor = await prisma.proveedor.delete({
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<ProveedorDTO> = {
            data: proveedor.id,
            status: 200,
            message: Messages.proveedor.DELETE
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}