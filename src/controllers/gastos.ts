import { Request, Response } from 'express'
import { Messages } from '../constants/messages';
import { ServicioDTO } from '../interfaces/Dtos/servicioDTO';
import { ApiResponse } from '../interfaces/apiResponse';
import { Decimal } from '@prisma/client/runtime/library';
import { GastoDTO } from '../interfaces/Dtos/gastoDTO';
import prisma from '../utils/prismaInstans';
export const getGastos = async (_req: Request, res: Response): Promise<void> => {
    try {
        const gasto = await prisma.gasto.findMany(
            {
                where: {
                    tienda: "tienda"
                }
            }
        )
        const response = {
            data: gasto,
            status: 200,
            message: Messages.gastos.GET
        }
        res.json(response)
    } catch (error) {
        res.json({ message: Messages.error[500] })
    }
}
export const getGastosPeluqueria = async (_req: Request, res: Response): Promise<void> => {
    try {
        const gasto = await prisma.gasto.findMany(
            {
                where: {
                    tienda: "peluqueria"
                }
            }
        )
        const response = {
            data: gasto,
            status: 200,
            message: Messages.gastos.GET
        }
        res.json(response)
    } catch (error) {
        res.json({ message: Messages.error[500] })
    }
}

export const postGastosTienda = async (req: Request, res: Response) => {
    try {
        const { descripcion, monto } = req.body;

        const gasto = await prisma.gasto.create({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "tienda",
                idSucursal: 1
            }
        })
        const response: ApiResponse<GastoDTO> = {
            message: Messages.gastos.POST,
            status: 200,
            data: gasto
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const postGastosPeluqueria = async (req: Request, res: Response) => {
    try {
        const { descripcion, monto } = req.body;

        const gasto = await prisma.gasto.create({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "peluqueria",
                idSucursal: 1
            }
        })
        const response: ApiResponse<GastoDTO> = {
            message: Messages.gastos.POST,
            status: 200,
            data: gasto
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const putGastosTienda = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { descripcion, monto } = req.body;

        const gasto = await prisma.gasto.update({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "tienda",
                idSucursal: 1
            },
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<GastoDTO> = {
            message: Messages.gastos.PUT,
            status: 200,
            data: gasto
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const putGastosPeluqueria = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { descripcion, monto } = req.body;

        const gasto = await prisma.gasto.update({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "peluqueria",
                idSucursal: 1
            },
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<GastoDTO> = {
            message: Messages.gastos.PUT,
            status: 200,
            data: gasto
        }
        res.json(response);
    } catch (error) {
        res.json({
            messages: Messages.error[500]
        })
    }
}
export const deleteGastos = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.gasto.delete({
            where: {
                id: Number(id)
            }
        })
        const response = {
            message: Messages.gastos.DELETE,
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

