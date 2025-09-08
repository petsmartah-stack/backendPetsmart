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
exports.enviarRecordatorioAgenda = exports.deleteAgenda = exports.putAgenda = exports.postAgenda = exports.getAgendaToday = exports.getAgenda = void 0;
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const getAgenda = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const agendas = yield prismaInstans_1.default.agendas.findMany({
            include: {
                cliente: true
            }
        });
        const now = new Date();
        const agendasFuturas = agendas.filter(agenda => agenda.fechaHora > now);
        const ordenadas = agendasFuturas.sort((a, b) => {
            return a.fechaHora.getTime() - b.fechaHora.getTime();
        });
        const response = {
            message: messages_1.Messages.agendas.GET,
            status: 200,
            data: ordenadas
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error(messages_1.Messages.sucursal.error, error);
        res.status(500).json({ messages: messages_1.Messages.sucursal[500] });
    }
});
exports.getAgenda = getAgenda;
const getAgendaToday = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const agendas = yield prismaInstans_1.default.agendas.findMany({
            include: {
                cliente: true
            }
        });
        const now = new Date();
        const agendasDelDia = agendas.filter(agenda => {
            const agendaDate = new Date(agenda.fechaHora);
            const today = new Date(now);
            return agendaDate.getDate() === today.getDate() &&
                agendaDate.getMonth() === today.getMonth() &&
                agendaDate.getFullYear() === today.getFullYear();
        });
        const ordenadas = agendasDelDia.sort((a, b) => {
            return a.fechaHora.getTime() - b.fechaHora.getTime();
        });
        const response = {
            message: messages_1.Messages.agendas.GET,
            status: 200,
            data: ordenadas
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error(messages_1.Messages.sucursal.error, error);
        res.status(500).json({ messages: messages_1.Messages.sucursal[500] });
    }
});
exports.getAgendaToday = getAgendaToday;
const postAgenda = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { idCliente, fechaHora } = req.body;
        const nuevaAgenda = yield prismaInstans_1.default.agendas.create({
            data: {
                idCliente: Number(idCliente),
                fechaHora: new Date(fechaHora),
            },
            include: { cliente: true }
        });
        const response = {
            message: messages_1.Messages.agendas.POST,
            status: 200,
            data: nuevaAgenda,
        };
        res.status(201).json(response);
    }
    catch (error) {
        res.status(500).json({
            Messages: messages_1.Messages.categoria[500],
            Error: error
        });
    }
});
exports.postAgenda = postAgenda;
const putAgenda = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { idCliente, fechaHora } = req.body;
        const agendaExistente = yield prismaInstans_1.default.agendas.findUnique({
            where: { id: parseInt(id) },
        });
        if (!agendaExistente) {
            res.status(404).json({ message: 'Agenda no encontrada' });
        }
        const agendaActualizada = yield prismaInstans_1.default.agendas.update({
            where: { id: parseInt(id) },
            data: {
                idCliente: Number(idCliente),
                fechaHora: new Date(fechaHora),
            },
            include: {
                cliente: true
            }
        });
        const response = {
            message: messages_1.Messages.agendas.PUT,
            status: 200,
            data: agendaActualizada,
        };
        res.status(200).json(response);
    }
    catch (error) {
        res.status(500).json({
            message: messages_1.Messages.categoria[500]
        });
    }
});
exports.putAgenda = putAgenda;
const deleteAgenda = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prismaInstans_1.default.agendas.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.agendas.DELETE,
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
exports.deleteAgenda = deleteAgenda;
const enviarRecordatorioAgenda = (req, res, client) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const now = new Date();
        const tresHoras = new Date(now.getTime() + 3 * 60 * 60 * 1000);
        const cuatroHoras = new Date(now.getTime() + 4 * 60 * 60 * 1000);
        const agendas = yield prismaInstans_1.default.agendas.findMany({
            where: {
                fechaHora: {
                    gte: tresHoras,
                    lte: cuatroHoras
                }
            },
            include: {
                cliente: true
            }
        });
        if (agendas.length === 0) {
            res.status(200).json({ message: "No hay recordatorios para enviar en este momento." });
            return;
        }
        for (const agenda of agendas) {
            const celular = (_a = agenda.cliente) === null || _a === void 0 ? void 0 : _a.telefono;
            if (!celular) {
                console.warn(`Cliente sin celular en agenda ID ${agenda.id}`);
                continue;
            }
            const numero = `${celular}@c.us`;
            const mensaje = `🐶 ¡Hola, ${agenda.cliente.nombre}! Te recordamos que tienes una cita para tu perrito hoy a las ${agenda.fechaHora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. ¡Te esperamos en Petshop! 🐾✂️`;
            try {
                yield client.sendMessage(numero, mensaje);
                console.log(`Mensaje enviado a ${agenda.cliente.nombre} (${celular})`);
            }
            catch (error) {
                console.error(`❌ Error al enviar mensaje a ${celular}:`, error);
            }
        }
        res.status(200).json({ message: "Recordatorios enviados correctamente." });
    }
    catch (error) {
        console.error("Error al enviar recordatorios:", error);
        res.status(500).json({ message: "Error al procesar recordatorios." });
    }
});
exports.enviarRecordatorioAgenda = enviarRecordatorioAgenda;
