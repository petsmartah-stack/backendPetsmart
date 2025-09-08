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
exports.deleteProveedor = exports.updateProveedor = exports.createProveedor = exports.getProveedor = exports.getProveedores = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getProveedores = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const proveedor = yield prismaInstans_1.default.proveedor.findMany({});
        const response = {
            message: messages_1.Messages.proveedor.GET,
            status: 200,
            data: proveedor
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.getProveedores = getProveedores;
const getProveedor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const proveedor = yield prismaInstans_1.default.proveedor.findUnique({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.proveedor.GETUNIQUET,
            status: 201,
            data: proveedor
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.getProveedor = getProveedor;
const createProveedor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const proveedor = yield prismaInstans_1.default.proveedor.create({
            data: req.body
        });
        const response = {
            data: proveedor,
            status: 200,
            message: messages_1.Messages.proveedor.POST
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.createProveedor = createProveedor;
const updateProveedor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const proveedor = yield prismaInstans_1.default.proveedor.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        });
        const response = {
            data: proveedor,
            status: 200,
            message: messages_1.Messages.proveedor.PUT
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.updateProveedor = updateProveedor;
const deleteProveedor = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const proveedor = yield prismaInstans_1.default.proveedor.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            data: proveedor.id,
            status: 200,
            message: messages_1.Messages.proveedor.DELETE
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.deleteProveedor = deleteProveedor;
