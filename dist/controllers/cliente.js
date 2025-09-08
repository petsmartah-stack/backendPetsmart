"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClienteMascotas = exports.deleteCliente = exports.updateCliente = exports.createCliente = exports.getCliente = exports.getClientes = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getClientes = async (req, res) => {
    try {
        const client = await prismaInstans_1.default.cliente.findMany({});
        const response = {
            message: messages_1.Messages.cliente.GET,
            status: 200,
            data: client
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
};
exports.getClientes = getClientes;
const getCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const client = await prismaInstans_1.default.cliente.findUnique({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.cliente.GETUNIQUET,
            status: 201,
            data: client
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
};
exports.getCliente = getCliente;
const createCliente = async (req, res) => {
    try {
        const client = await prismaInstans_1.default.cliente.create({
            data: req.body
        });
        const response = {
            data: client,
            status: 200,
            message: messages_1.Messages.cliente.POST
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
};
exports.createCliente = createCliente;
const updateCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const client = await prismaInstans_1.default.cliente.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        });
        const response = {
            data: client,
            status: 200,
            message: messages_1.Messages.cliente.PUT
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
};
exports.updateCliente = updateCliente;
const deleteCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const client = await prismaInstans_1.default.cliente.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            data: client.id,
            status: 200,
            message: messages_1.Messages.cliente.DELETE
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
};
exports.deleteCliente = deleteCliente;
const getClienteMascotas = async (req, res) => {
    try {
        const clientes = await prismaInstans_1.default.cliente.findMany({
            include: {
                Mascota: true
            }
        });
        const response = {
            status: 200,
            data: clientes,
            messages: messages_1.Messages.cliente.GET
        };
        res.json(response);
    }
    catch (error) {
        res.json({ message: messages_1.Messages.error[500] });
    }
};
exports.getClienteMascotas = getClienteMascotas;
