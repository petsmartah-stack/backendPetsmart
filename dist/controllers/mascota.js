"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMascota = exports.postMascota = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const postMascota = async (req, res) => {
    try {
        const mascota = await prismaInstans_1.default.mascota.create({ data: req.body });
        const response = {
            data: mascota,
            status: 200,
            message: messages_1.Messages.mascota.POST
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ error: 'Error al crear mascota' });
    }
};
exports.postMascota = postMascota;
const getMascota = async (_req, res) => {
    try {
        const mascotas = await prismaInstans_1.default.mascota.findMany({ include: { cliente: true } });
        const response = {
            data: mascotas,
            status: 200,
            message: messages_1.Messages.mascota.GET
        };
        res.json(response);
    }
    catch (error) {
        res.json({ message: messages_1.Messages.error[500] });
    }
};
exports.getMascota = getMascota;
