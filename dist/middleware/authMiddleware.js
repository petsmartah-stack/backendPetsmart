"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = "petshop"; //palabra secreta
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({
            status: 401,
            message: "Token no proporcionado",
            code: "NO_TOKEN"
        });
        return;
    }
    const cleanedToken = token.replace(/^"|"$/g, "");
    try {
        const decoded = jsonwebtoken_1.default.verify(cleanedToken, JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (error) {
        if (error.name === 'TokenExpiredError') {
            res.status(401).json({
                status: 401,
                message: "Token expirado, por favor inicia sesión nuevamente",
                code: "TOKEN_EXPIRED"
            });
        }
        else if (error.name === 'JsonWebTokenError') {
            res.status(403).json({
                status: 403,
                message: "Token inválido",
                code: "INVALID_TOKEN"
            });
        }
        else {
            res.status(403).json({
                status: 403,
                message: "Error de autenticación",
                code: "AUTH_ERROR"
            });
        }
        return;
    }
};
exports.authenticateToken = authenticateToken;
