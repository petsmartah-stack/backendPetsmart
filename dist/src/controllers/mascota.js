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
exports.getMascota = exports.postMascota = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const postMascota = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mascota = yield prismaInstans_1.default.mascota.create({ data: req.body });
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
});
exports.postMascota = postMascota;
const getMascota = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mascotas = yield prismaInstans_1.default.mascota.findMany({ include: { cliente: true } });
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
});
exports.getMascota = getMascota;
