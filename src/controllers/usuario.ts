import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Messages } from "../constants/messages";
import { createUserDTO } from "../interfaces/Dtos/usuarioDTO";
import { ApiResponse } from "../interfaces/apiResponse";
import { AuthRequest } from "../middleware/authMiddleware";
import prisma from "../utils/prismaInstans";

const JWT_SECRET = "petshop"; //palabra secreta
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { nombre, usuario, telefono, password, rol }: createUserDTO = req.body;
        if (!nombre || !usuario || !telefono || !password || !rol === undefined) {
            res.json({ message: Messages.register[400] });
            return;
        }
        const usuarioExist = await prisma.usuario.findFirst({
            where: {
                usuario: usuario
            }
        })
        if (usuarioExist) {
            res.json({ message: Messages.register[409], status: 409 });
            return;
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const regis = await prisma.usuario.create({
            data: {
                nombre,
                usuario,
                telefono,
                password: passwordHash,
                superadmin: false,
                idSucursal: 1,
                rol: rol
            }
        })
        const response: ApiResponse<createUserDTO> = {
            status: 200,
            message: Messages.register[200],
            data: regis
        }
        res.status(201).json(response);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: Messages.register[500] });
    }
}
export const getUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = await prisma.usuario.findFirst();

        if (!user) {
            res.status(404).json({ message: "User not found", status: 404 });
            return;
        }

        res.json({
            id: user.id,
            usuario: user.usuario,
            superadmin: user.superadmin
        });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", status: 500 });
    }
};
export const getUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const users = await prisma.usuario.findMany({})
        const response: ApiResponse<createUserDTO[]> = {
            message: Messages.usuario[200],
            status: 200,
            data: users
        }
        res.json(response)
    } catch (error) {
        res.status(500).json({ messages: Messages.error[500] })
    }
}
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const usuario = await prisma.usuario.delete({
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<createUserDTO> = {
            message: Messages.usuario.DELETE,
            status: 200,
            data: usuario.id
        }
        res.json(response);
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const user = await prisma.usuario.update({
            data: req.body,
            where: {
                id: Number(id)
            }
        })
        const response: ApiResponse<createUserDTO> = {
            message: Messages.usuario.UPDATE,
            data: user,
            status: 200
        }
        res.json(response);
    } catch (error) {
        res.status(500).json({ message: Messages.error[500] })
    }
}
export const userMe = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ message: "No autorizado", status: 401 });
            return;
        }
        const user = await prisma.usuario.findUnique({
            where: {
                id: userId
            }
        })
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
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
}
export const login = async (req: Request, res: Response): Promise<void> => {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
        res.status(400).json({ message: "Usuario y contraseña son requeridos", status: 400 });
        return;
    }
    try {
        const user = await prisma.usuario.findUnique({
            where: { usuario },
        });

        if (!user) {
            res.status(401).json({ message: "Usuario no encontrado", status: 401 });
            return;
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            res.status(401).json({ message: "Contraseña incorrecta", status: 401 });
            return;
        }
        const token = jwt.sign(
            { id: user.id, usuario: user.usuario, superadmin: user.superadmin, rol: user.rol },
            JWT_SECRET,
            { expiresIn: "10h" }
        );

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
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
};
export const logout = async (req: Request, res: Response): Promise<void> => {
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
};
