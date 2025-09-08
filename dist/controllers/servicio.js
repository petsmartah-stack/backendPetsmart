"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteServicios = exports.putServicios = exports.postServicios = exports.getServicios = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getServicios = async (_req, res) => {
    try {
        const servicios = await prismaInstans_1.default.servicio.findMany();
        const response = {
            data: servicios,
            status: 200,
            message: messages_1.Messages.servicios.GET
        };
        res.json(response);
    }
    catch (error) {
        res.json({ message: messages_1.Messages.error[500] });
    }
};
exports.getServicios = getServicios;
const postServicios = async (req, res) => {
    try {
        const { tipo, tamaño, precio, descripcion } = req.body;
        const servicio = await prismaInstans_1.default.servicio.create({
            data: {
                tipo: tipo,
                tamaño: tamaño,
                precio: Number(precio),
                descripcion: descripcion
            }
        });
        const response = {
            message: messages_1.Messages.servicios.POST,
            status: 200,
            data: servicio
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.postServicios = postServicios;
const putServicios = async (req, res) => {
    try {
        const { id } = req.params;
        const { tipo, tamaño, precio, descripcion } = req.body;
        const Servicio = await prismaInstans_1.default.servicio.update({
            data: {
                tipo: tipo,
                tamaño: tamaño,
                precio: Number(precio),
                descripcion: descripcion
            },
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.servicios.PUT,
            status: 200,
            data: Servicio
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.putServicios = putServicios;
const deleteServicios = async (req, res) => {
    try {
        const { id } = req.params;
        await prismaInstans_1.default.servicio.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.servicios.PUT,
            status: 200,
            data: Number(id)
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.deleteServicios = deleteServicios;
