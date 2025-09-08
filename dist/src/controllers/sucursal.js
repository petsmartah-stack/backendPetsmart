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
exports.getSucursal = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getSucursal = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const sucursal = yield prismaInstans_1.default.sucursal.findMany({});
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
});
exports.getSucursal = getSucursal;
