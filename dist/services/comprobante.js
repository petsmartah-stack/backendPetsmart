"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generarComprobanteVenta = generarComprobanteVenta;
exports.generarComprobanteDetalleVenta = generarComprobanteDetalleVenta;
exports.generarComprobanteCorte = generarComprobanteCorte;
exports.obtenerComprobantePorToken = obtenerComprobantePorToken;
exports.limpiarComprobantesExpirados = limpiarComprobantesExpirados;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const supabaseClient_1 = require("../utils/supabaseClient");
const pdfGenerator_1 = require("../utils/pdfGenerator");
const prismaInstans_1 = __importDefault(require("../utils/prismaInstans"));
async function generarComprobanteVenta(ventaId) {
    const venta = await prismaInstans_1.default.venta.findUnique({
        where: { id: ventaId },
        include: {
            cliente: true,
            sucursal: true,
            Usuario: true,
            VentaRegateo: {
                include: {
                    productoRegateo: true
                }
            }
        }
    });
    if (!venta)
        throw new Error('Venta no encontrada');
    const token = crypto_1.default.randomBytes(32).toString('hex');
    const fileName = `comprobante_${ventaId}_${Date.now()}.pdf`;
    const storagePath = `comprobantes/${fileName}`;
    /*   const uploadsDir = path.join(process.cwd(), 'uploads', 'comprobantes');
      const filePath = path.join(uploadsDir, fileName); */
    const pdfBuffer = await (0, pdfGenerator_1.generarPDF)(venta);
    // subir a supabase
    const { error: uploadError } = await supabaseClient_1.supabase
        .storage
        .from(supabaseClient_1.SUPABASE_BUCKET)
        .upload(storagePath, pdfBuffer, {
        contentType: 'application/pdf',
        // cacheControl: '3600' // opcional
    });
    if (uploadError) {
        console.error('Error subiendo comprobante a Supabase:', uploadError);
        throw uploadError;
    }
    // expiración: 7 días por defecto (igual que antes)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prismaInstans_1.default.comprobanteTemp.create({
        data: {
            idVenta: ventaId,
            fileName,
            filePath: storagePath,
            token,
            expiresAt
        }
    });
    const downloadLink = `${process.env.BASE_URL}/api/comprobante/${token}`;
    return {
        downloadLink,
        expiresAt,
        fileName
    };
}
async function generarComprobanteDetalleVenta(ventaId) {
    const venta = await prismaInstans_1.default.venta.findUnique({
        where: { id: ventaId },
        include: {
            cliente: true,
            sucursal: true,
            Usuario: true,
            DetalleVenta: {
                include: {
                    producto: {
                        select: {
                            nombre: true,
                            codigoBarra: true,
                            descripcion: true,
                            precioVentaBase: true
                        }
                    }
                }
            }
        }
    });
    if (!venta)
        throw new Error('Venta no encontrada');
    const token = crypto_1.default.randomBytes(32).toString('hex');
    const fileName = `comprobante_detalle_${ventaId}_${Date.now()}.pdf`;
    const storagePath = `comprobantes/${fileName}`;
    const pdfBuffer = await (0, pdfGenerator_1.generarPDFDetalleVenta)(venta);
    const { error: uploadError } = await supabaseClient_1.supabase
        .storage
        .from(supabaseClient_1.SUPABASE_BUCKET)
        .upload(storagePath, pdfBuffer, {
        contentType: 'application/pdf',
    });
    if (uploadError) {
        console.error('Error subiendo comprobante detalle a Supabase:', uploadError);
        throw uploadError;
    }
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prismaInstans_1.default.comprobanteTemp.create({
        data: {
            idVenta: ventaId,
            fileName,
            filePath: storagePath, // ← Ahora es la ruta de Supabase
            token,
            expiresAt
        }
    });
    const downloadLink = `${process.env.BASE_URL}/api/comprobante/${token}`;
    return {
        downloadLink,
        expiresAt,
        fileName
    };
}
async function generarComprobanteCorte(corteId) {
    const corte = await prismaInstans_1.default.corte.findUnique({
        where: { id: corteId },
        include: {
            mascota: {
                include: {
                    cliente: true
                }
            },
            servicio: true,
            extras: {
                include: {
                    extra: true
                }
            }
        }
    });
    if (!corte)
        throw new Error('Corte no encontrado');
    const token = crypto_1.default.randomBytes(32).toString('hex');
    const fileName = `comprobante_corte_${corteId}_${Date.now()}.pdf`;
    const storagePath = `comprobantes/${fileName}`;
    const pdfBuffer = await (0, pdfGenerator_1.generarPDFCorte)(corte);
    const { error: uploadError } = await supabaseClient_1.supabase
        .storage
        .from(supabaseClient_1.SUPABASE_BUCKET)
        .upload(storagePath, pdfBuffer, {
        contentType: 'application/pdf',
    });
    if (uploadError) {
        console.error('Error subiendo comprobante corte a Supabase:', uploadError);
        throw uploadError;
    }
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prismaInstans_1.default.comprobanteTemp.create({
        data: {
            idCorte: corteId, // ← Específico para cortes
            fileName,
            filePath: storagePath, // ← Ahora es la ruta de Supabase
            token,
            expiresAt
        }
    });
    const downloadLink = `${process.env.BASE_URL}/api/comprobante/${token}`;
    return {
        downloadLink,
        expiresAt,
        fileName
    };
}
async function obtenerComprobantePorToken(token) {
    return await prismaInstans_1.default.comprobanteTemp.findFirst({
        where: {
            token,
            expiresAt: {
                gt: new Date()
            }
        },
        include: {
            venta: {
                include: {
                    cliente: true
                }
            }
        }
    });
}
async function limpiarComprobantesExpirados() {
    const ahora = new Date();
    const expirados = await prismaInstans_1.default.comprobanteTemp.findMany({
        where: { expiresAt: { lt: ahora } }
    });
    let eliminados = 0;
    for (const c of expirados) {
        try {
            const storagePath = c.filePath;
            const looksLocal = !storagePath || storagePath.startsWith('/') || storagePath.includes('uploads') || storagePath.includes(path_1.default.sep);
            if (!looksLocal) {
                const { error } = await supabaseClient_1.supabase.storage.from(supabaseClient_1.SUPABASE_BUCKET).remove([storagePath]);
                if (error) {
                    console.warn(`No se pudo eliminar del bucket: ${storagePath}`, error);
                }
            }
            else {
                try {
                    const localPath = path_1.default.isAbsolute(storagePath) ? storagePath : path_1.default.join(process.cwd(), storagePath.replace(/^\//, ''));
                    await fs_1.promises.unlink(localPath).catch(() => { });
                }
                catch (e) {
                    console.warn('No se pudo eliminar archivo local:', storagePath, e);
                }
            }
            await prismaInstans_1.default.comprobanteTemp.delete({ where: { id: c.id } });
            eliminados++;
        }
        catch (err) {
            console.error('Error borrando comprobante expirado id=', c.id, err);
        }
    }
    return eliminados;
}
