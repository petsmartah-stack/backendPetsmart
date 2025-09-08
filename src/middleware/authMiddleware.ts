import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
const JWT_SECRET = "petshop"; //palabra secreta

export interface AuthRequest extends Request {
  user?: any;
}
export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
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
    const decoded = jwt.verify(cleanedToken, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({
        status: 401,
        message: "Token expirado, por favor inicia sesión nuevamente",
        code: "TOKEN_EXPIRED"
      });
    } else if (error.name === 'JsonWebTokenError') {
      res.status(403).json({
        status: 403,
        message: "Token inválido",
        code: "INVALID_TOKEN"
      });
    } else {
      res.status(403).json({
        status: 403,
        message: "Error de autenticación",
        code: "AUTH_ERROR"
      });
    }
    return;
  }
};
