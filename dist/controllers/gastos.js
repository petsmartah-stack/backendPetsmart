"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteGastos = exports.putGastosPeluqueria = exports.putGastosTienda = exports.postGastosPeluqueria = exports.postGastosTienda = exports.getGastosPeluqueria = exports.getGastos = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getGastos = async (_req, res) => {
    try {
        const gasto = await prismaInstans_1.default.gasto.findMany({
            where: {
                tienda: "tienda"
            }
        });
        const response = {
            data: gasto,
            status: 200,
            message: messages_1.Messages.gastos.GET
        };
        res.json(response);
    }
    catch (error) {
        res.json({ message: messages_1.Messages.error[500] });
    }
};
exports.getGastos = getGastos;
const getGastosPeluqueria = async (_req, res) => {
    try {
        const gasto = await prismaInstans_1.default.gasto.findMany({
            where: {
                tienda: "peluqueria"
            }
        });
        const response = {
            data: gasto,
            status: 200,
            message: messages_1.Messages.gastos.GET
        };
        res.json(response);
    }
    catch (error) {
        res.json({ message: messages_1.Messages.error[500] });
    }
};
exports.getGastosPeluqueria = getGastosPeluqueria;
const postGastosTienda = async (req, res) => {
    try {
        const { descripcion, monto } = req.body;
        const gasto = await prismaInstans_1.default.gasto.create({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "tienda",
                idSucursal: 1
            }
        });
        const response = {
            message: messages_1.Messages.gastos.POST,
            status: 200,
            data: gasto
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.postGastosTienda = postGastosTienda;
const postGastosPeluqueria = async (req, res) => {
    try {
        const { descripcion, monto } = req.body;
        const gasto = await prismaInstans_1.default.gasto.create({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "peluqueria",
                idSucursal: 1
            }
        });
        const response = {
            message: messages_1.Messages.gastos.POST,
            status: 200,
            data: gasto
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.postGastosPeluqueria = postGastosPeluqueria;
const putGastosTienda = async (req, res) => {
    try {
        const { id } = req.params;
        const { descripcion, monto } = req.body;
        const gasto = await prismaInstans_1.default.gasto.update({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "tienda",
                idSucursal: 1
            },
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.gastos.PUT,
            status: 200,
            data: gasto
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.putGastosTienda = putGastosTienda;
const putGastosPeluqueria = async (req, res) => {
    try {
        const { id } = req.params;
        const { descripcion, monto } = req.body;
        const gasto = await prismaInstans_1.default.gasto.update({
            data: {
                descripcion: descripcion,
                monto: Number(monto),
                tienda: "peluqueria",
                idSucursal: 1
            },
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.gastos.PUT,
            status: 200,
            data: gasto
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.putGastosPeluqueria = putGastosPeluqueria;
const deleteGastos = async (req, res) => {
    try {
        const { id } = req.params;
        await prismaInstans_1.default.gasto.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.gastos.DELETE,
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
exports.deleteGastos = deleteGastos;
