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
exports.logout = exports.login = exports.userMe = exports.updateUser = exports.deleteUser = exports.getUsers = exports.getUser = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const messages_1 = require("../constants/messages");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
const JWT_SECRET = "petshop"; //palabra secreta
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { nombre, usuario, telefono, password, rol } = req.body;
        if (!nombre || !usuario || !telefono || !password || !rol === undefined) {
            res.json({ message: messages_1.Messages.register[400] });
            return;
        }
        const usuarioExist = yield prismaInstans_1.default.usuario.findFirst({
            where: {
                usuario: usuario
            }
        });
        if (usuarioExist) {
            res.json({ message: messages_1.Messages.register[409], status: 409 });
            return;
        }
        const salt = yield bcryptjs_1.default.genSalt(10);
        const passwordHash = yield bcryptjs_1.default.hash(password, salt);
        const regis = yield prismaInstans_1.default.usuario.create({
            data: {
                nombre,
                usuario,
                telefono,
                password: passwordHash,
                superadmin: false,
                idSucursal: 1,
                rol: rol
            }
        });
        const response = {
            status: 200,
            message: messages_1.Messages.register[200],
            data: regis
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: messages_1.Messages.register[500] });
    }
});
exports.register = register;
const getUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield prismaInstans_1.default.usuario.findFirst();
        if (!user) {
            res.status(404).json({ message: "User not found", status: 404 });
            return;
        }
        res.json({
            id: user.id,
            usuario: user.usuario,
            superadmin: user.superadmin
        });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error", status: 500 });
    }
});
exports.getUser = getUser;
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield prismaInstans_1.default.usuario.findMany({});
        const response = {
            message: messages_1.Messages.usuario[200],
            status: 200,
            data: users
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ messages: messages_1.Messages.error[500] });
    }
});
exports.getUsers = getUsers;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const usuario = yield prismaInstans_1.default.usuario.delete({
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.usuario.DELETE,
            status: 200,
            data: usuario.id
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.deleteUser = deleteUser;
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const user = yield prismaInstans_1.default.usuario.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        });
        const response = {
            message: messages_1.Messages.usuario.UPDATE,
            data: user,
            status: 200
        };
        res.json(response);
    }
    catch (error) {
        res.status(500).json({ message: messages_1.Messages.error[500] });
    }
});
exports.updateUser = updateUser;
const userMe = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId) {
            res.status(401).json({ message: "No autorizado", status: 401 });
            return;
        }
        const user = yield prismaInstans_1.default.usuario.findUnique({
            where: {
                id: userId
            }
        });
        if (!user) {
            res.status(404).json({ message: "Usuario no encontrado", status: 404 });
            return;
        }
        const response = {
            id: user.id,
            usuario: user.usuario,
            superadmin: user.superadmin,
            rol: user.rol
        };
        res.json({
            status: 200,
            message: "Usuario recuperado correctamente",
            data: response
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.userMe = userMe;
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { usuario, password } = req.body;
    if (!usuario || !password) {
        res.status(400).json({ message: "Usuario y contraseña son requeridos", status: 400 });
        return;
    }
    try {
        const user = yield prismaInstans_1.default.usuario.findUnique({
            where: { usuario },
        });
        if (!user) {
            res.status(401).json({ message: "Usuario no encontrado", status: 401 });
            return;
        }
        const isPasswordValid = yield bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: "Contraseña incorrecta", status: 401 });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, usuario: user.usuario, superadmin: user.superadmin, rol: user.rol }, JWT_SECRET, { expiresIn: "10h" });
        res.status(200).json({
            status: 200,
            message: "Inicio de sesión correcto",
            data: {
                access_token: token,
                user: {
                    id: user.id,
                    usuario: user.usuario,
                    superadmin: user.superadmin,
                    rol: user.rol
                },
            },
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
});
exports.login = login;
const logout = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.clearCookie("petshop_auth_token", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
    });
    res.status(200).json({
        status: 200,
        message: "Sesión cerrada correctamente",
        data: null,
    });
});
exports.logout = logout;
