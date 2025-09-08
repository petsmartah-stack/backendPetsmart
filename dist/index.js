"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const routes_1 = require("./routes");
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const whatsapp_web_js_1 = require("whatsapp-web.js");
const agenda_1 = require("./controllers/agenda");
const node_cron_1 = __importDefault(require("node-cron"));
const comprobante_1 = require("./services/comprobante");
const prismaInstans_1 = __importDefault(require("./utils/prismaInstans"));
const app = (0, express_1.default)();
const client = new whatsapp_web_js_1.Client({ authStrategy: new whatsapp_web_js_1.LocalAuth });
client.initialize();
app.use((0, cors_1.default)());
app.get('/recordatorios', (req, res) => {
    (0, agenda_1.enviarRecordatorioAgenda)(req, res, client);
});
app.use(express_1.default.json());
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '..', 'uploads')));
app.use("/api", routes_1.userRouter);
node_cron_1.default.schedule('0 2 * * *', () => {
    (0, comprobante_1.limpiarComprobantesExpirados)();
});
const PORT = 3000;
const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
const shutdown = async (signal) => {
    console.log(`\n🛑 Señal ${signal} recibida, cerrando servidor...`);
    try {
        await prismaInstans_1.default.$disconnect();
        server.close(() => {
            console.log("✅ Servidor cerrado correctamente");
            process.exit(0);
        });
    }
    catch (err) {
        console.error("❌ Error al cerrar conexiones:", err);
        process.exit(1);
    }
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
