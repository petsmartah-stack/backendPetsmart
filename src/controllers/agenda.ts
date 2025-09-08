import { Response, Request } from "express";

import { Messages } from "../constants/messages";
import { AgendaDTO } from "../interfaces/Dtos/agendaDTO";
import { ApiResponse } from "../interfaces/apiResponse";
import { Client } from "whatsapp-web.js"
import prisma from "../utils/prismaInstans";


export const getAgenda = async (req: Request, res: Response): Promise<void> => {
    try {
        const agendas = await prisma.agendas.findMany({
            include: {
                cliente: true
            }
        });

        const now = new Date();

        const agendasFuturas = agendas.filter(agenda => agenda.fechaHora > now);

        const ordenadas = agendasFuturas.sort((a, b) => {
            return a.fechaHora.getTime() - b.fechaHora.getTime();
        });

        const response: ApiResponse<AgendaDTO[]> = {
            message: Messages.agendas.GET,
            status: 200,
            data: ordenadas
        };

        res.status(200).json(response);
    } catch (error) {
        console.error(Messages.sucursal.error, error);
        res.status(500).json({ messages: Messages.sucursal[500] });
    }
};
export const getAgendaToday = async (req: Request, res: Response): Promise<void> => {
        try {
            const agendas = await prisma.agendas.findMany({
                include: {
                    cliente: true
                }
            });

            const now = new Date();

            const agendasDelDia = agendas.filter(agenda => {
                const agendaDate = new Date(agenda.fechaHora);
                const today = new Date(now);

                return agendaDate.getDate() === today.getDate() &&
                    agendaDate.getMonth() === today.getMonth() &&
                    agendaDate.getFullYear() === today.getFullYear();
            });

            const ordenadas = agendasDelDia.sort((a, b) => {
                return a.fechaHora.getTime() - b.fechaHora.getTime();
            });

            const response: ApiResponse<AgendaDTO[]> = {
                message: Messages.agendas.GET,
                status: 200,
                data: ordenadas
            };

            res.status(200).json(response);
        } catch (error) {
            console.error(Messages.sucursal.error, error);
            res.status(500).json({ messages: Messages.sucursal[500] });
        }
    };
    export const postAgenda = async (req: Request, res: Response): Promise<void> => {
        try {
            const { idCliente, fechaHora } = req.body;

            const nuevaAgenda = await prisma.agendas.create({
                data: {
                    idCliente: Number(idCliente),
                    fechaHora: new Date(fechaHora),
                },
                include: { cliente: true }
            });

            const response: ApiResponse<AgendaDTO> = {
                message: Messages.agendas.POST,
                status: 200,
                data: nuevaAgenda,
            };

            res.status(201).json(response);
        } catch (error) {
            res.status(500).json({
                Messages: Messages.categoria[500],
                Error: error
            })
        }
    }
    export const putAgenda = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const { idCliente, fechaHora } = req.body;

            const agendaExistente = await prisma.agendas.findUnique({
                where: { id: parseInt(id) },
            });

            if (!agendaExistente) {
                res.status(404).json({ message: 'Agenda no encontrada' });
            }

            const agendaActualizada = await prisma.agendas.update({
                where: { id: parseInt(id) },
                data: {
                    idCliente: Number(idCliente),
                    fechaHora: new Date(fechaHora),
                },
                include: {
                    cliente: true
                }
            });

            const response: ApiResponse<AgendaDTO> = {
                message: Messages.agendas.PUT,
                status: 200,
                data: agendaActualizada,
            };

            res.status(200).json(response);
        } catch (error) {
            res.status(500).json({
                message: Messages.categoria[500]
            })
        }
    }
    export const deleteAgenda = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            await prisma.agendas.delete({
                where: {
                    id: Number(id)
                }
            })
            const response = {
                message: Messages.agendas.DELETE,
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
    export const enviarRecordatorioAgenda = async (req: Request, res: Response, client: Client): Promise<void> => {
        try {
            const now = new Date();

            const tresHoras = new Date(now.getTime() + 3 * 60 * 60 * 1000);
            const cuatroHoras = new Date(now.getTime() + 4 * 60 * 60 * 1000);

            const agendas = await prisma.agendas.findMany({
                where: {
                    fechaHora: {
                        gte: tresHoras,
                        lte: cuatroHoras
                    }
                },
                include: {
                    cliente: true
                }
            });

            if (agendas.length === 0) {
                res.status(200).json({ message: "No hay recordatorios para enviar en este momento." });
                return;
            }

            for (const agenda of agendas) {
                const celular = agenda.cliente?.telefono;

                if (!celular) {
                    console.warn(`Cliente sin celular en agenda ID ${agenda.id}`);
                    continue;
                }

                const numero = `${celular}@c.us`;
                const mensaje = `🐶 ¡Hola, ${agenda.cliente.nombre}! Te recordamos que tienes una cita para tu perrito hoy a las ${agenda.fechaHora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. ¡Te esperamos en Petshop! 🐾✂️`;

                try {
                    await client.sendMessage(numero, mensaje);
                    console.log(`Mensaje enviado a ${agenda.cliente.nombre} (${celular})`);
                } catch (error) {
                    console.error(`❌ Error al enviar mensaje a ${celular}:`, error);
                }
            }

            res.status(200).json({ message: "Recordatorios enviados correctamente." });
        } catch (error) {
            console.error("Error al enviar recordatorios:", error);
            res.status(500).json({ message: "Error al procesar recordatorios." });
        }
    }