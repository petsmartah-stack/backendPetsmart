"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCorte = exports.updateCorte = exports.createCorte = exports.getCorteById = exports.getAllCortes = void 0;
const messages_1 = require("../constants/messages");
const comprobante_1 = require("../services/comprobante");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getAllCortes = async (_req, res) => {
    try {
        const cortes = await prismaInstans_1.default.corte.findMany({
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
        const response = {
            data: cortes,
            message: messages_1.Messages.cortes.GET,
            status: 200
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al obtener cortes:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
exports.getAllCortes = getAllCortes;
const getCorteById = async (req, res) => {
    try {
        const { id } = req.params;
        const corte = await prismaInstans_1.default.corte.findUnique({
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
        const response = {
            data: corte,
            status: 200,
            message: messages_1.Messages.cortes.GETUNIQUET
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al obtener corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
exports.getCorteById = getCorteById;
const createCorte = async (req, res) => {
    try {
        const { mascota, idCliente, corte } = req.body;
        if (!mascota || !idCliente || !corte) {
            res.status(400).json({ message: "Faltan datos necesarios." });
            return;
        }
        if (!corte.servicioId && (!corte.extrasIds || corte.extrasIds.length === 0)) {
            res.status(400).json({ message: "Debe incluir al menos un servicio o un extra." });
            return;
        }
        const nuevaMascota = await prismaInstans_1.default.mascota.create({
            data: {
                nombre: mascota.nombre,
                raza: mascota.raza,
                tamaño: mascota.tamaño,
                clienteId: Number(idCliente),
            },
        });
        const corteData = {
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
        const nuevoCorte = await prismaInstans_1.default.corte.create({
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
        try {
            comprobante = await (0, comprobante_1.generarComprobanteCorte)(nuevoCorte.id);
        }
        catch (comprobanteError) {
            console.error('Error generando comprobante de corte (corte exitoso):', comprobanteError);
        }
        const response = {
            data: {
                ...nuevoCorte,
                comprobante: comprobante
            },
            message: messages_1.Messages.cortes.POST,
            status: 200
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error("Error al crear corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
exports.createCorte = createCorte;
const updateCorte = async (req, res) => {
    try {
        const { id } = req.params;
        const { mascota, corte } = req.body;
        if (!mascota || !corte) {
            res.status(400).json({ message: "Faltan datos necesarios." });
            return;
        }
        const corteExistente = await prismaInstans_1.default.corte.findUnique({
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
        await prismaInstans_1.default.mascota.update({
            where: { id: corteExistente.mascotaId },
            data: {
                nombre: mascota.nombre,
                raza: mascota.raza,
                tamaño: mascota.tamaño,
            },
        });
        const corteActualizado = await prismaInstans_1.default.corte.update({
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
        const response = {
            data: corteActualizado,
            message: "Corte actualizado correctamente.",
            status: 200,
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error("Error al actualizar corte:", error);
        res.status(500).json({ message: "Error interno del servidor", error });
    }
};
exports.updateCorte = updateCorte;
const deleteCorte = async (req, res) => {
    try {
        const { id } = req.params;
        await prismaInstans_1.default.corteExtra.deleteMany({
            where: {
                corteId: Number(id)
            }
        });
        const corte = await prismaInstans_1.default.corte.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            data: corte.id,
            status: 200,
            message: messages_1.Messages.cortes.DELETE
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500], error: error });
    }
};
exports.deleteCorte = deleteCorte;
