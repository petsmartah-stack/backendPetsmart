import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { supabase, SUPABASE_BUCKET } from '../utils/supabaseClient';
import { generarPDF, generarPDFCorte, generarPDFDetalleVenta } from '../utils/pdfGenerator';
import type { ComprobanteResponseDTO, CorteConRelacionesDTO, VentaConDetalleVentaDTO, VentaConRelacionesDTO } from '../interfaces/Dtos/comprobanteDTO';
import prisma from '../utils/prismaInstans';


export async function generarComprobanteVenta(ventaId: number): Promise<ComprobanteResponseDTO> {
    const venta = await prisma.venta.findUnique({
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
    }) as VentaConRelacionesDTO | null;

    if (!venta) throw new Error('Venta no encontrada');

    const token = crypto.randomBytes(32).toString('hex');
    const fileName = `comprobante_${ventaId}_${Date.now()}.pdf`;
    const storagePath = `comprobantes/${fileName}`;

    const pdfBuffer = await generarPDF(venta);

    const { error: uploadError } = await supabase
        .storage
        .from(SUPABASE_BUCKET)
        .upload(storagePath, pdfBuffer, {
            contentType: 'application/pdf',
        });

    if (uploadError) {
        console.error('Error subiendo comprobante a Supabase:', uploadError);
        throw uploadError;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    const { data: signedData, error: signedError } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .createSignedUrl(storagePath, 60 * 60 * 24 * 7, {
            download: true
        });

    if (signedError || !signedData?.signedUrl) {
        console.error('Error creando signed URL:', signedError);
        throw new Error('No se pudo generar el enlace de descarga');
    }
    await prisma.comprobanteTemp.create({
        data: {
            idVenta: ventaId,
            fileName,
            filePath: storagePath,
            token,
            expiresAt
        }
    });

    //const downloadLink = `${process.env.BASE_URL}/api/comprobante/${token}`;

    return {
        downloadLink: signedData.signedUrl,
        expiresAt,
        fileName
    };
}
export async function generarComprobanteDetalleVenta(ventaId: number): Promise<ComprobanteResponseDTO> {
    const venta = await prisma.venta.findUnique({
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
    }) as VentaConDetalleVentaDTO | null;

    if (!venta) throw new Error('Venta no encontrada');

    const token = crypto.randomBytes(32).toString('hex');
    const fileName = `comprobante_detalle_${ventaId}_${Date.now()}.pdf`;
    const storagePath = `comprobantes/${fileName}`;

    const pdfBuffer = await generarPDFDetalleVenta(venta);

    const { error: uploadError } = await supabase
        .storage
        .from(SUPABASE_BUCKET)
        .upload(storagePath, pdfBuffer, {
            contentType: 'application/pdf',
        });

    if (uploadError) {
        console.error('Error subiendo comprobante detalle a Supabase:', uploadError);
        throw uploadError;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { data: signedData, error: signedError } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .createSignedUrl(storagePath, 60 * 60 * 24 * 7, {
            download: true
        });

    if (signedError || !signedData?.signedUrl) {
        console.error('Error creando signed URL:', signedError);
        throw new Error('No se pudo generar el enlace de descarga');
    }
    await prisma.comprobanteTemp.create({
        data: {
            idVenta: ventaId,
            fileName,
            filePath: storagePath,
            token,
            expiresAt
        }
    });

    //const downloadLink = `${process.env.BASE_URL}/api/comprobante/${token}`;

    return {
        downloadLink: signedData.signedUrl,
        expiresAt,
        fileName
    };
}
export async function generarComprobanteCorte(corteId: number): Promise<ComprobanteResponseDTO> {
    const corte = await prisma.corte.findUnique({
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
    }) as CorteConRelacionesDTO | null;

    if (!corte) throw new Error('Corte no encontrado');

    const token = crypto.randomBytes(32).toString('hex');
    const fileName = `comprobante_corte_${corteId}_${Date.now()}.pdf`;
    const storagePath = `comprobantes/${fileName}`;

    const pdfBuffer = await generarPDFCorte(corte);

    const { error: uploadError } = await supabase
        .storage
        .from(SUPABASE_BUCKET)
        .upload(storagePath, pdfBuffer, {
            contentType: 'application/pdf',
        });

    if (uploadError) {
        console.error('Error subiendo comprobante corte a Supabase:', uploadError);
        throw uploadError;
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
const { data: signedData, error: signedError } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .createSignedUrl(storagePath, 60 * 60 * 24 * 7, {
            download: true 
        });

    if (signedError || !signedData?.signedUrl) {
        console.error('Error creando signed URL:', signedError);
        throw new Error('No se pudo generar el enlace de descarga');
    }
    await prisma.comprobanteTemp.create({
        data: {
            idCorte: corteId, // ← Específico para cortes
            fileName,
            filePath: storagePath, // ← Ahora es la ruta de Supabase
            token,
            expiresAt
        }
    });

    //const downloadLink = `${process.env.BASE_URL}/api/comprobante/${token}`;

    return {
        downloadLink: signedData.signedUrl,
        expiresAt,
        fileName
    };
}
export async function obtenerComprobantePorToken(token: string) {
    return await prisma.comprobanteTemp.findFirst({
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

export async function limpiarComprobantesExpirados(): Promise<number> {
    const ahora = new Date();
    const expirados = await prisma.comprobanteTemp.findMany({
        where: { expiresAt: { lt: ahora } }
    });

    let eliminados = 0;

    for (const c of expirados) {
        try {
            const storagePath = c.filePath;

            const looksLocal = !storagePath || storagePath.startsWith('/') || storagePath.includes('uploads') || storagePath.includes(path.sep);

            if (!looksLocal) {
                const { error } = await supabase.storage.from(SUPABASE_BUCKET).remove([storagePath]);
                if (error) {
                    console.warn(`No se pudo eliminar del bucket: ${storagePath}`, error);
                }
            } else {
                try {
                    const localPath = path.isAbsolute(storagePath) ? storagePath : path.join(process.cwd(), storagePath.replace(/^\//, ''));
                    await fs.unlink(localPath).catch(() => { /* si no existe, ignorar */ });
                } catch (e) {
                    console.warn('No se pudo eliminar archivo local:', storagePath, e);
                }
            }

            await prisma.comprobanteTemp.delete({ where: { id: c.id } });
            eliminados++;
        } catch (err) {
            console.error('Error borrando comprobante expirado id=', c.id, err);
        }
    }

    return eliminados;
}
