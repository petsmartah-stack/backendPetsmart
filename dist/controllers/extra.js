"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteExtras = exports.putExtras = exports.postExtras = exports.getExtras = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getExtras = async (_req, res) => {
    try {
        const Extra = await prismaInstans_1.default.extra.findMany();
        const response = {
            data: Extra,
            status: 200,
            message: messages_1.Messages.extras.GET
        };
        res.json(response);
    }
    catch (error) {
        res.json({ message: messages_1.Messages.error[500] });
    }
};
exports.getExtras = getExtras;
const postExtras = async (req, res) => {
    try {
        const { nombre, precio, descripcion } = req.body;
        const extra = await prismaInstans_1.default.extra.create({
            data: {
                nombre: nombre,
                precio: Number(precio),
                descripcion: descripcion
            }
        });
        const response = {
            message: messages_1.Messages.extras.POST,
            status: 200,
            data: extra
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.postExtras = postExtras;
const putExtras = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, precio, descripcion } = req.body;
        const Extra = await prismaInstans_1.default.extra.update({
            data: {
                nombre: nombre,
                precio: Number(precio),
                descripcion: descripcion
            },
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.extras.PUT,
            status: 200,
            data: Extra
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.putExtras = putExtras;
const deleteExtras = async (req, res) => {
    try {
        const { id } = req.params;
        await prismaInstans_1.default.extra.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.extras.PUT,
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
exports.deleteExtras = deleteExtras;
