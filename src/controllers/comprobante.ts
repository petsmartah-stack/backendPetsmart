import { Response, Request } from "express";
import { promises as fs } from 'fs';
import { Messages } from "../constants/messages.js";
import { ApiResponse } from "../interfaces/apiResponse";
import { ComprobanteResponseDTO } from "../interfaces/Dtos/comprobanteDTO";
import {
  generarComprobanteVenta,
  obtenerComprobantePorToken,
  limpiarComprobantesExpirados
} from "../services/comprobante";
import { supabase, SUPABASE_BUCKET } from "../utils/supabaseClient";
import path from "path";

export const generarComprobante = async (req: Request, res: Response): Promise<void> => {
  try {
    const { ventaId } = req.params;
    const comprobante = await generarComprobanteVenta(parseInt(ventaId));

    const response: ApiResponse<ComprobanteResponseDTO> = {
      message: "Comprobante generado exitosamente",
      status: 201,
      data: comprobante
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Error generando comprobante:', error);
    res.status(500).json({
      message: "Error generando comprobante",
      status: 500
    });
  }
};

export const descargarComprobante = async (req: Request, res: Response): Promise<void> => {

  try {
    const { token } = req.params;
    if (!token) {
      res.status(400).json({ message: "Token no encontrado en parámetros" });
      return;
    }
    const comprobante = await obtenerComprobantePorToken(token);

    if (!comprobante) {
      res.status(404).send(`
        <html>
          <body style="font-family: Arial; text-align: center; margin-top: 100px;">
            <h2>❌ Comprobante no encontrado</h2>
            <p>El enlace ha expirado o no es válido.</p>
            <p style="font-size: 14px; color: #666;">
              Los comprobantes están disponibles por 7 días desde su generación.
            </p>
          </body>
        </html>
      `);
      return;
    }


    // Expiración
    const ahora = new Date();
    if (comprobante.expiresAt && comprobante.expiresAt < ahora) {
      res.status(410).send(`
        <html>
          <body style="font-family: Arial; text-align: center; margin-top: 100px;">
            <h2>⌛ Comprobante expirado</h2>
            <p>Este comprobante expiró el ${comprobante.expiresAt.toISOString()}.</p>
          </body>
        </html>
      `);
      return;
    }

    const storagePath = comprobante.filePath; // ideal: "comprobantes/xxx.pdf"
    if (!storagePath) {
      res.status(404).send(`
        <html><body style="font-family: Arial; text-align: center; margin-top: 100px;">
          <h2>❌ Archivo no disponible</h2>
          <p>El comprobante no está almacenado en el storage. Ejecuta la migración a Supabase.</p>
        </body></html>
      `);
      return;
    }

    // Si la ruta parece local (/uploads/...) intentamos servir desde filesystem (compatibilidad)
    const looksLocal = storagePath.startsWith('/') || storagePath.includes('uploads') || storagePath.includes(path.sep);

    if (looksLocal) {
      // intenta servir archivo local (si existe)
      const localPath = path.isAbsolute(storagePath) ? storagePath : path.join(process.cwd(), storagePath.replace(/^\//, ''));
      const exists = await fs.access(localPath).then(() => true).catch(() => false);
      if (!exists) {
        res.status(404).send(`
          <html><body style="font-family: Arial; text-align: center; margin-top: 100px;">
            <h2>❌ Archivo no encontrado</h2>
            <p>El archivo no existe en el servidor. Considera migrarlo a Supabase Storage.</p>
          </body></html>
        `);
        return;
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="comprobante_venta_${comprobante.idVenta}.pdf"`);
      return res.download(localPath, `comprobante_venta_${comprobante.idVenta}.pdf`);
    }


    const segundosRestantes = Math.max(1, Math.floor((comprobante.expiresAt!.getTime() - ahora.getTime()) / 1000));
    const MAX_TTL = 60 * 60 * 24 * 7; // 7 días en segundos
    const ttl = Math.min(segundosRestantes, MAX_TTL);

    const { data, error } = await supabase.storage.from(SUPABASE_BUCKET).createSignedUrl(storagePath, ttl);

    if (error || !data?.signedUrl) {
      console.error('Error creando signed URL:', error);
      res.status(500).send(`
        <html><body style="font-family: Arial; text-align: center; margin-top: 100px;">
          <h2>⚠️ Error generando enlace</h2>
          <p>No se pudo generar el enlace de descarga. Intenta nuevamente más tarde.</p>
        </body></html>
      `);
      return;
    }

    // Redirigimos al signed URL (el navegador lo descargará directamente)
    return res.redirect(data.signedUrl);

  } catch (error) {
    console.error('Error descargando comprobante:', error);
    res.status(500).send('Error interno del servidor');
  }
};

export const limpiarComprobantes = async (req: Request, res: Response): Promise<void> => {
  try {
    const eliminados = await limpiarComprobantesExpirados();

    const response: ApiResponse<{ eliminados: number }> = {
      message: `${eliminados} comprobantes eliminados exitosamente`,
      status: 200,
      data: { eliminados }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error limpiando comprobantes:', error);
    res.status(500).json({
      message: "Error limpiando comprobantes",
      status: 500
    });
  }
};