import express from "express";
import { userRouter } from "./routes";
import cors from 'cors';
import path from "path";
import { Client, LocalAuth } from "whatsapp-web.js";
import { enviarRecordatorioAgenda } from "./controllers/agenda";
import qrcode from "qrcode-terminal";
import cron from 'node-cron';
import { limpiarComprobantesExpirados } from "./services/comprobante";
import prisma,{PrismaService} from "./utils/prismaInstans";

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
    
    let exitCode = 0;
    
    try {
        await new Promise<void>((resolve) => {
            server.close((err) => {
                if (err) {
                    console.error("❌ Error al cerrar servidor HTTP:", err);
                    exitCode = 1;
                }
                resolve();
            });
        });

        await prisma.$disconnect();
        console.log("🗄️ Base de datos desconectada");
        
        console.log("✅ Servidor cerrado correctamente");
        
    } catch (err) {
        console.error("❌ Error durante el cierre:", err);
        exitCode = 1;
    } finally {
        process.exit(exitCode);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on('unhandledRejection', (reason, promise) => {
    console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
    console.error('🚨 Uncaught Exception:', error);
    shutdown("UNCAUGHT_EXCEPTION");
});