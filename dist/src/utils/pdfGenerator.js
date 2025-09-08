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
exports.generarPDF = generarPDF;
exports.generarPDFDetalleVenta = generarPDFDetalleVenta;
exports.generarPDFCorte = generarPDFCorte;
const puppeteer_1 = __importDefault(require("puppeteer"));
function generarPDF(venta) {
    return __awaiter(this, void 0, void 0, function* () {
        const logoUrl = "https://res.cloudinary.com/ddi4zqlkq/image/upload/v1757296542/logo-removebg-preview_1_atfhas.png";
        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
            .watermark {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) rotate(-30deg);
                opacity: 0.08;
                z-index: -1;
                pointer-events: none;
                max-width: 600px;
                max-height: 600px;
                width: 600px;
                height: auto;
            }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
            .info { margin: 20px 0; display: flex; justify-content: space-between; }
            .info-left, .info-right { width: 48%; }
            .productos { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .productos th, .productos td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .productos th { background-color: #f2f2f2; font-weight: bold; }
            .productos td:nth-child(2), .productos td:nth-child(3), .productos td:nth-child(4) { text-align: center; }
            .total-section { text-align: right; margin-top: 30px; }
            .total-line { margin: 5px 0; font-size: 16px; }
            .total-final { font-weight: bold; font-size: 20px; border-top: 2px solid #333; padding-top: 10px; }
            .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
        </style>
    </head>
    <body>
            <img class="watermark" src="${logoUrl}" alt="Logo Watermark" onerror="this.style.display='none'">

        <div class="header">
            <h1>COMPROBANTE DE COMPRAA</h1>
            <h2>Venta N° ${venta.id.toString().padStart(6, '0')}</h2>
        </div>
        
        <div class="info">
            <div class="info-left">
                <p><strong>Cliente:</strong> ${venta.cliente.nombre}</p>
                <p><strong>Teléfono:</strong> ${venta.cliente.telefono}</p>
                ${venta.cliente.ci ? `<p><strong>CI:</strong> ${venta.cliente.ci}</p>` : ''}
                ${venta.cliente.correo ? `<p><strong>Email:</strong> ${venta.cliente.correo}</p>` : ''}
            </div>
            <div class="info-right">
                <p><strong>Fecha:</strong> ${new Date(venta.fecha).toLocaleDateString('es-ES')}</p>
                <p><strong>Hora:</strong> ${new Date(venta.fecha).toLocaleTimeString('es-ES')}</p>
                <p><strong>Tipo de Pago:</strong> ${venta.tipoPago}</p>
                <p><strong>Atendido por:</strong> ${venta.Usuario.nombre}</p>
            </div>
        </div>

        <table class="productos">
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio Unitario</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${venta.VentaRegateo.map(item => `
                    <tr>
                        <td>
                            <strong>${item.productoRegateo.nombre}</strong>
                        </td>
                        <td>${item.cantidadVenta}g</td>
                        <td>Bs ${item.precioUnitario.toFixed(2)}</td>
                        <td>Bs ${item.subTotal.toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="total-section">
            ${venta.descuento ? `
                <div class="total-line">Subtotal: Bs ${(venta.total + venta.descuento).toFixed(2)}</div>
                <div class="total-line">Descuento (${venta.tipoDescuento || 'Aplicado'}): -Bs ${venta.descuento.toFixed(2)}</div>
            ` : ''}
            <div class="total-final">TOTAL: Bs ${venta.total.toFixed(2)}</div>
        </div>

        <div class="footer">
            <p><strong>¡Gracias por su compra!</strong></p>
            <p>Este comprobante estará disponible hasta el ${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')}</p>
        </div>
    </body>
    </html>
  `;
        let browser = null;
        try {
            browser = yield puppeteer_1.default.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = yield browser.newPage();
            yield page.setContent(htmlContent, { waitUntil: 'networkidle0' });
            const pdfBuffer = yield page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
            });
            return pdfBuffer;
        }
        catch (error) {
            console.error('Error generando PDF:', error);
            throw error;
        }
        finally {
            if (browser) {
                yield browser.close();
            }
        }
    });
}
function generarPDFDetalleVenta(venta) {
    return __awaiter(this, void 0, void 0, function* () {
        const logoUrl = "https://res.cloudinary.com/ddi4zqlkq/image/upload/v1757296542/logo-removebg-preview_1_atfhas.png";
        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
            .watermark {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) rotate(-30deg);
                opacity: 0.08;
                z-index: -1;
                pointer-events: none;
                max-width: 600px;
                max-height: 600px;
                width: 600px;
                height: auto;
            }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
            .info { margin: 20px 0; display: flex; justify-content: space-between; }
            .info-left, .info-right { width: 48%; }
            .productos { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .productos th, .productos td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .productos th { background-color: #f2f2f2; font-weight: bold; }
            .productos td:nth-child(2), .productos td:nth-child(3), .productos td:nth-child(4) { text-align: center; }
            .total-section { text-align: right; margin-top: 30px; }
            .total-line { margin: 5px 0; font-size: 16px; }
            .total-final { font-weight: bold; font-size: 20px; border-top: 2px solid #333; padding-top: 10px; }
            .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
        </style>
    </head>
    <body>
                <img class="watermark" src="${logoUrl}" alt="Logo Watermark" onerror="this.style.display='none'">

        <div class="header">
            <h1>COMPROBANTE DE COMPRA</h1>
            <h2>Venta N° ${venta.id.toString().padStart(6, '0')}</h2>
        </div>
        
        <div class="info">
            <div class="info-left">
                <p><strong>Cliente:</strong> ${venta.cliente.nombre}</p>
                <p><strong>Teléfono:</strong> ${venta.cliente.telefono}</p>
                ${venta.cliente.ci ? `<p><strong>CI:</strong> ${venta.cliente.ci}</p>` : ''}
                ${venta.cliente.correo ? `<p><strong>Email:</strong> ${venta.cliente.correo}</p>` : ''}
            </div>
            <div class="info-right">
                <p><strong>Fecha:</strong> ${new Date(venta.fecha).toLocaleDateString('es-ES')}</p>
                <p><strong>Hora:</strong> ${new Date(venta.fecha).toLocaleTimeString('es-ES')}</p>
                <p><strong>Tipo de Pago:</strong> ${venta.tipoPago}</p>
                <p><strong>Atendido por:</strong> ${venta.Usuario.nombre}</p>
            </div>
        </div>

        <table class="productos">
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio Unitario</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${venta === null || venta === void 0 ? void 0 : venta.DetalleVenta.map(item => `
                    <tr>
                        <td>
                            <strong>${item.producto.nombre}</strong>
                        </td>
                        <td>${item.cantidad}</td>
                        <td>Bs ${item.precioUnitario.toFixed(2)}</td>
                        <td>Bs ${item.subTotal.toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="total-section">
            ${venta.descuento ? `
                <div class="total-line">Subtotal: Bs ${(venta.total + venta.descuento).toFixed(2)}</div>
                <div class="total-line">Descuento (${venta.tipoDescuento || 'Aplicado'}): -Bs ${venta.descuento.toFixed(2)}</div>
            ` : ''}
            <div class="total-final">TOTAL: Bs ${venta.total.toFixed(2)}</div>
        </div>

        <div class="footer">
            <p><strong>¡Gracias por su compra!</strong></p>
            <p>Este comprobante estará disponible hasta el ${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')}</p>
        </div>
    </body>
    </html>
  `;
        let browser = null;
        try {
            browser = yield puppeteer_1.default.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = yield browser.newPage();
            yield page.setContent(htmlContent, { waitUntil: 'networkidle0' });
            const pdfBuffer = yield page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
            });
            return pdfBuffer;
        }
        catch (error) {
            console.error('Error generando PDF:', error);
            throw error;
        }
        finally {
            if (browser) {
                yield browser.close();
            }
        }
    });
}
// Agregar esta función a tu archivo pdfGenerator.ts
function generarPDFCorte(corte) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        const logoUrl = "https://res.cloudinary.com/ddi4zqlkq/image/upload/v1757296542/logo-removebg-preview_1_atfhas.png";
        const servicioTotal = corte.servicio ? corte.servicio.precio : 0;
        const extrasTotal = ((_a = corte.extras) === null || _a === void 0 ? void 0 : _a.reduce((sum, item) => sum + item.extra.precio, 0)) || 0;
        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
            .watermark {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) rotate(-30deg);
                opacity: 0.08;
                z-index: -1;
                pointer-events: none;
                max-width: 600px;
                max-height: 600px;
                width: 600px;
                height: auto;
            }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
            .info { margin: 20px 0; display: flex; justify-content: space-between; }
            .info-left, .info-right { width: 48%; }
            .mascota-info { background-color: transparent; padding: 15px; margin: 20px 0; border-radius: 5px; }
            .servicios { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .servicios th, .servicios td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .servicios th { background-color: transparent; font-weight: bold; }
            .servicios td:nth-child(2) { text-align: center; }
            .total-section { text-align: right; margin-top: 30px; }
            .total-line { margin: 5px 0; font-size: 16px; }
            .total-final { font-weight: bold; font-size: 20px; border-top: 2px solid #333; padding-top: 10px; }
            .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 20px; }
        </style>
    </head>
    <body>
        <img class="watermark" src="${logoUrl}" alt="Logo Watermark" onerror="this.style.display='none'">

        <div class="header">
            <h1>COMPROBANTE DE SERVICIO</h1>
            <h2>Corte N° ${corte.id.toString().padStart(6, '0')}</h2>
        </div>
        
        <div class="info">
            <div class="info-left">
                <p><strong>Cliente:</strong> ${corte.mascota.cliente.nombre}</p>
                <p><strong>Teléfono:</strong> ${corte.mascota.cliente.telefono}</p>
                ${corte.mascota.cliente.ci ? `<p><strong>CI:</strong> ${corte.mascota.cliente.ci}</p>` : ''}
                ${corte.mascota.cliente.correo ? `<p><strong>Email:</strong> ${corte.mascota.cliente.correo}</p>` : ''}
            </div>
            <div class="info-right">
                <p><strong>Fecha:</strong> ${new Date(corte.fecha).toLocaleDateString('es-ES')}</p>
                <p><strong>Hora:</strong> ${new Date(corte.fecha).toLocaleTimeString('es-ES')}</p>
            </div>
        </div>

        <div class="mascota-info">
            <h3>Información de la Mascota</h3>
            <p><strong>Nombre:</strong> ${corte.mascota.nombre}</p>
            <p><strong>Raza:</strong> ${corte.mascota.raza}</p>
            <p><strong>Tamaño:</strong> ${corte.mascota.tamaño}</p>
        </div>

        <table class="servicios">
            <thead>
                <tr>
                    <th>Servicio/Extra</th>
                    <th>Precio</th>
                </tr>
            </thead>
            <tbody>
                ${corte.servicio ? `
                    <tr>
                        <td>
                            <strong> ${corte.servicio.tipo}</strong>
                            ${corte.servicio.descripcion ? `<br><small style="color: #666;">${corte.servicio.descripcion}</small>` : ''}
                        </td>
                        <td style="text-align: center;">Bs ${corte.servicio.precio.toFixed(2)}</td>
                    </tr>
                ` : ''}
                ${((_b = corte.extras) === null || _b === void 0 ? void 0 : _b.map(item => `
                    <tr>
                        <td>
                            <strong> ${item.extra.nombre}</strong>
                            ${item.extra.descripcion ? `<br><small style="color: #666;">${item.extra.descripcion}</small>` : ''}
                        </td>
                        <td style="text-align: center;">Bs ${item.extra.precio.toFixed(2)}</td>
                    </tr>
                `).join('')) || ''}
            </tbody>
        </table>

        <div class="total-section">
            ${corte.servicio ? `<div class="total-line">Servicio: Bs ${servicioTotal.toFixed(2)}</div>` : ''}
            ${corte.extras && corte.extras.length > 0 ? `<div class="total-line">Extras: Bs ${extrasTotal.toFixed(2)}</div>` : ''}
            <div class="total-final">TOTAL: Bs ${corte.costoTotal.toFixed(2)}</div>
        </div>

        <div class="footer">
            <p><strong>¡Gracias por confiar en nosotros para el cuidado de ${corte.mascota.nombre}!</strong></p>
            <p>Este comprobante estará disponible hasta el ${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')}</p>
        </div>
    </body>
    </html>
  `;
        let browser = null;
        try {
            browser = yield puppeteer_1.default.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = yield browser.newPage();
            yield page.setContent(htmlContent, { waitUntil: 'networkidle0' });
            const pdfBuffer = yield page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
            });
            return pdfBuffer;
        }
        catch (error) {
            console.error('Error generando PDF de corte:', error);
            throw error;
        }
        finally {
            if (browser) {
                yield browser.close();
            }
        }
    });
}
