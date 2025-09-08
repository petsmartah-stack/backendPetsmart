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
exports.limpiarComprobantes = exports.descargarComprobante = exports.generarComprobante = void 0;
const fs_1 = require("fs");
const comprobante_1 = require("../services/comprobante");
const supabaseClient_1 = require("../utils/supabaseClient");
const path_1 = __importDefault(require("path"));
const generarComprobante = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { ventaId } = req.params;
        const comprobante = yield (0, comprobante_1.generarComprobanteVenta)(parseInt(ventaId));
        const response = {
            message: "Comprobante generado exitosamente",
            status: 201,
            data: comprobante
        };
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Error generando comprobante:', error);
        res.status(500).json({
            message: "Error generando comprobante",
            status: 500
        });
    }
});
exports.generarComprobante = generarComprobante;
const descargarComprobante = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token } = req.params;
        if (!token) {
            res.status(400).json({ message: "Token no encontrado en parámetros" });
            return;
        }
        const comprobante = yield (0, comprobante_1.obtenerComprobantePorToken)(token);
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
        const looksLocal = storagePath.startsWith('/') || storagePath.includes('uploads') || storagePath.includes(path_1.default.sep);
        if (looksLocal) {
            // intenta servir archivo local (si existe)
            const localPath = path_1.default.isAbsolute(storagePath) ? storagePath : path_1.default.join(process.cwd(), storagePath.replace(/^\//, ''));
            const exists = yield fs_1.promises.access(localPath).then(() => true).catch(() => false);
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
        const segundosRestantes = Math.max(1, Math.floor((comprobante.expiresAt.getTime() - ahora.getTime()) / 1000));
        const MAX_TTL = 60 * 60 * 24 * 7; // 7 días en segundos
        const ttl = Math.min(segundosRestantes, MAX_TTL);
        const { data, error } = yield supabaseClient_1.supabase.storage.from(supabaseClient_1.SUPABASE_BUCKET).createSignedUrl(storagePath, ttl);
        if (error || !(data === null || data === void 0 ? void 0 : data.signedUrl)) {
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
    }
    catch (error) {
        console.error('Error descargando comprobante:', error);
        res.status(500).send('Error interno del servidor');
    }
});
exports.descargarComprobante = descargarComprobante;
const limpiarComprobantes = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const eliminados = yield (0, comprobante_1.limpiarComprobantesExpirados)();
        const response = {
            message: `${eliminados} comprobantes eliminados exitosamente`,
            status: 200,
            data: { eliminados }
        };
        res.status(200).json(response);
    }
    catch (error) {
        console.error('Error limpiando comprobantes:', error);
        res.status(500).json({
            message: "Error limpiando comprobantes",
            status: 500
        });
    }
});
exports.limpiarComprobantes = limpiarComprobantes;
