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
exports.deleteMarca = exports.putMarca = exports.postMarca = exports.getMarca = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getMarca = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const marca = yield prismaInstans_1.default.marca.findMany({});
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
});
exports.getMarca = getMarca;
const postMarca = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const marca = yield prismaInstans_1.default.marca.create({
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
});
exports.postMarca = postMarca;
const putMarca = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const marca = yield prismaInstans_1.default.marca.update({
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
});
exports.putMarca = putMarca;
const deleteMarca = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prismaInstans_1.default.marca.delete({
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
});
exports.deleteMarca = deleteMarca;
