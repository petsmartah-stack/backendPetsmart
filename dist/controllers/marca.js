"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMarca = exports.putMarca = exports.postMarca = exports.getMarca = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getMarca = async (req, res) => {
    try {
        const marca = await prismaInstans_1.default.marca.findMany({});
        const response = {
            message: messages_1.Messages.marca.GET,
            status: 200,
            data: marca
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.getMarca = getMarca;
const postMarca = async (req, res) => {
    try {
        const marca = await prismaInstans_1.default.marca.create({
            data: req.body
        });
        const response = {
            message: messages_1.Messages.marca.POST,
            status: 200,
            data: marca
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.postMarca = postMarca;
const putMarca = async (req, res) => {
    try {
        const { id } = req.params;
        const marca = await prismaInstans_1.default.marca.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.marca.PUT,
            status: 200,
            data: marca
        };
        res.json(response);
    }
    catch (error) {
        res.json({
            messages: messages_1.Messages.error[500]
        });
    }
};
exports.putMarca = putMarca;
const deleteMarca = async (req, res) => {
    try {
        const { id } = req.params;
        await prismaInstans_1.default.marca.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.marca.PUT,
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
exports.deleteMarca = deleteMarca;
