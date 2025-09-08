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
exports.deleteCategoria = exports.putCategoria = exports.postCategoria = exports.getCategoria = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getCategoria = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const Cate = yield prismaInstans_1.default.categoria.findMany({});
        const response = {
            message: messages_1.Messages.categoria[200],
            status: 200,
            data: Cate
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error(messages_1.Messages.sucursal.error, error);
        res.status(500).json({ messages: messages_1.Messages.sucursal[500] });
    }
});
exports.getCategoria = getCategoria;
const postCategoria = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const categoria = yield prismaInstans_1.default.categoria.create({
            data: req.body
        });
        const response = {
            message: messages_1.Messages.categoria[201],
            status: 200,
            data: categoria
        };
        res.status(201).json(response);
    }
    catch (error) {
        res.status(500).json({
            Messages: messages_1.Messages.categoria[500]
        });
    }
});
exports.postCategoria = postCategoria;
const putCategoria = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const categoria = yield prismaInstans_1.default.categoria.update({
            where: {
                id: Number(id)
            },
            data: req.body
        });
        const response = {
            message: messages_1.Messages.categoria.PUT,
            status: 200,
            data: categoria
        };
        res.status(200).json(response);
    }
    catch (error) {
        res.status(500).json({
            message: messages_1.Messages.categoria[500]
        });
    }
});
exports.putCategoria = putCategoria;
const deleteCategoria = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prismaInstans_1.default.categoria.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.categoria.DELETE,
            status: 200,
            data: Number(id)
        };
        res.status(200).json(response);
    }
    catch (error) {
        res.status(500).json({
            messages: messages_1.Messages.categoria[500]
        });
    }
});
exports.deleteCategoria = deleteCategoria;
