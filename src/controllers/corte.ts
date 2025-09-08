import { Request, Response } from "express";
import { CorteDTO } from "../interfaces/Dtos/corteDTO";
import { ApiResponse } from "../interfaces/apiResponse";
import { Messages } from "../constants/messages";
import { generarComprobanteCorte } from "../services/comprobante";
import prisma from "../utils/prismaInstans";
export const getAllCortes = async (_req: Request, res: Response): Promise<void> => {
    try {
        const cortes = await prisma.corte.findMany({
            include: {
                mascota: {
                    include: {
                        cliente: true,
                    },
                },
                servicio: true,
                extras: {
                    include: {
                        extra: true,
                    },
                },
            },
            orderBy: {
                id: 'desc'
            }
        });
        const response: ApiResponse<any> = {
            data: cortes,
            message: Messages.cortes.GET,
            status: 200
        }
        res.status(200).json(response);
    } catch (error) {
        console.error("Error al obtener cortes:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const getCorteById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const corte = await prisma.corte.findUnique({
            where: { id: Number(id) },
            include: {
                mascota: {
                    include: {
                        cliente: true,
                    },
                },
                servicio: true,
                extras: {
                    include: { extra: true },
                },
            },
        });

        if (!corte) {
            res.status(404).json({ message: "Corte no encontrado." });
            return;
        }
        const response: ApiResponse<any> = {
            data: corte,
            status: 200,
            message: Messages.cortes.GETUNIQUET
        }
        res.status(200).json(response);
    } catch (error) {
        console.error("Error al obtener corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const createCorte = async (req: Request, res: Response): Promise<void> => {
    try {
        const { mascota, idCliente, corte }: CorteDTO = req.body;
        const { generarComprobante = false
        } = req.body;
        if (!mascota || !idCliente || !corte) {
            res.status(400).json({ message: "Faltan datos necesarios." });
            return;
        }
        if (!corte.servicioId && (!corte.extrasIds || corte.extrasIds.length === 0)) {
            res.status(400).json({ message: "Debe incluir al menos un servicio o un extra." });
            return;
        }
        const nuevaMascota = await prisma.mascota.create({
            data: {
                nombre: mascota.nombre,
                raza: mascota.raza,
                tamaño: mascota.tamaño,
                clienteId: Number(idCliente),
            },
        });
        const corteData: any = {
            fecha: new Date(),
            mascotaId: nuevaMascota.id,
            costoTotal: Number(corte.costoTotal),
        };
        if (corte.servicioId) {
            corteData.servicioId = Number(corte.servicioId);
        }
        if (corte.extrasIds && corte.extrasIds.length > 0) {
            corteData.extras = {
                create: corte.extrasIds.map((extraId) => ({
                    extraId: Number(extraId),
                })),
            };
        }

        const nuevoCorte = await prisma.corte.create({
            data: corteData,
            include: {
                mascota: true,
                servicio: true,
                extras: {
                    include: { extra: true },
                },
            },
        });
        let comprobante = null;
        if (generarComprobante) {
            try {
                comprobante = await generarComprobanteCorte(nuevoCorte.id);
            } catch (comprobanteError) {
                console.error('Error generando comprobante de corte (corte exitoso):', comprobanteError);
            }
        }
        const response: ApiResponse<any> = {
            data: generarComprobante ? {
                ...nuevoCorte,
                comprobante: comprobante
            } : nuevoCorte,
            message: Messages.cortes.POST,
            status: 200
        }
        res.status(201).json(response);
    } catch (error) {
        console.error("Error al crear corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
export const updateCorte = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { mascota, corte }: CorteDTO = req.body;

        if (!mascota || !corte) {
            res.status(400).json({ message: "Faltan datos necesarios." });
            return;
        }

        const corteExistente = await prisma.corte.findUnique({
            where: { id: Number(id) },
            include: {
                mascota: true,
                extras: true,
            },
        });

        if (!corteExistente) {
            res.status(404).json({ message: "Corte no encontrado." });
            return;
        }

        await prisma.mascota.update({
            where: { id: corteExistente.mascotaId },
            data: {
                nombre: mascota.nombre,
                raza: mascota.raza,
                tamaño: mascota.tamaño,
            },
        });

        const corteActualizado = await prisma.corte.update({
            where: { id: Number(id) },
            data: {
                servicioId: Number(corte.servicioId),
                costoTotal: Number(corte.costoTotal),

                extras: {
                    deleteMany: {},
                    create: corte.extrasIds.map((extraId) => ({
                        extraId: Number(extraId),
                    })),
                },
            },
            include: {
                mascota: true,
                servicio: true,
                extras: {
                    include: { extra: true },
                },
            },
        });

        const response: ApiResponse<any> = {
            data: corteActualizado,
            message: "Corte actualizado correctamente.",
            status: 200,
        };

        res.status(200).json(response);
    } catch (error) {
        console.error("Error al actualizar corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};

export const deleteCorte = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        await prisma.corteExtra.deleteMany({
            where: {
                corteId: Number(id)
            }
        })

        const corte = await prisma.corte.delete({
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<any> = {
            data: corte.id,
            status: 200,
            message: Messages.cortes.DELETE
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ message: Messages.error[500], error: error })
    }
}