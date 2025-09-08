import { Response, Request } from "express"
import { Messages } from "../constants/messages";
import { sucursalDTO } from "../interfaces/Dtos/sucursalDTO";
import { ApiResponse } from "../interfaces/apiResponse";
import prisma from "../utils/prismaInstans";

export const getSucursal = async (req: Request, res: Response): Promise<void> => {
    try {
        const sucursal = await prisma.sucursal.findMany({})

        const response: ApiResponse<sucursalDTO[]> = {
            message: Messages.sucursal[200],
            status: 200,
            data: sucursal
        }
        res.status(200).json(response);
    } catch (error) {
        console.error(Messages.sucursal.error, error);
        res.status(500).json({ messages: Messages.sucursal[500] })
    }

}