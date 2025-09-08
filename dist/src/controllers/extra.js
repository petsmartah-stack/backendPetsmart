"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteExtras = exports.putExtras = exports.postExtras = exports.getExtras = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getExtras = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const Extra = yield prismaInstans_1.default.extra.findMany();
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
});
exports.getExtras = getExtras;
const postExtras = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { nombre, precio, descripcion } = req.body;
        const extra = yield prismaInstans_1.default.extra.create({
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
});
exports.postExtras = postExtras;
const putExtras = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { nombre, precio, descripcion } = req.body;
        const Extra = yield prismaInstans_1.default.extra.update({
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
});
exports.putExtras = putExtras;
const deleteExtras = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prismaInstans_1.default.extra.delete({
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
});
exports.deleteExtras = deleteExtras;
