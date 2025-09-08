"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSucursal = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getSucursal = async (req, res) => {
    try {
        const sucursal = await prismaInstans_1.default.sucursal.findMany({});
        const response = {
            message: messages_1.Messages.sucursal[200],
            status: 200,
            data: sucursal
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error(messages_1.Messages.sucursal.error, error);
        res.status(500).json({ messages: messages_1.Messages.sucursal[500] });
    }
};
exports.getSucursal = getSucursal;
