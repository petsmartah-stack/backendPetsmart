import express from "express";
import { userRouter } from "./routes";
import cors from 'cors';
import path from "path";
import { Client, LocalAuth } from "whatsapp-web.js";
import { enviarRecordatorioAgenda } from "./controllers/agenda";
import qrcode from "qrcode-terminal";
import cron from 'node-cron';
import { limpiarComprobantesExpirados } from "./services/comprobante";
import prisma from "./utils/prismaInstans";

const app = express();
const client = new Client({ authStrategy: new LocalAuth });
client.initialize();

app.use(cors());
app.get('/recordatorios', (req, res) => {
    enviarRecordatorioAgenda(req, res, client);
});
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use("/api", userRouter);

cron.schedule('0 2 * * *', () => {
    limpiarComprobantesExpirados();
});

const PORT = 3000;
const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});

const shutdown = async (signal: string) => {
    console.log(`\n🛑 Señal ${signal} recibida, cerrando servidor...`);
    try {
        await prisma.$disconnect();
        server.close(() => {
            console.log("✅ Servidor cerrado correctamente");
            process.exit(0);
        });
    } catch (err) {
        console.error("❌ Error al cerrar conexiones:", err);
        process.exit(1);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
