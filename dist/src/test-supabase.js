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
const supabase_js_1 = require("@supabase/supabase-js");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const supabaseUrl = process.env.SUPABASE_URL || 'https://rtgvzsypdhrrrbhdsigk.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0Z3Z6c3lwZGhycnJiaGRzaWdrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzMwNTYzNSwiZXhwIjoyMDcyODgxNjM1fQ.TF4i4t7dtKruDc9toY3X7LpCoj4-Uz94TBaTUaGT_So';
const supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
function testSupabase() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('🔍 Probando conexión a Supabase...');
        // 1. Listar buckets existentes
        console.log('\n📁 Listando buckets...');
        const { data: buckets, error: listError } = yield supabase.storage.listBuckets();
        if (listError) {
            console.error('❌ Error listando buckets:', listError);
            return;
        }
        console.log('✅ Buckets disponibles:', buckets.map(b => b.name));
        // 2. Verificar si 'images' existe
        const imagesBucket = buckets.find(b => b.name === 'images');
        if (imagesBucket) {
            console.log('✅ Bucket "images" encontrado:', imagesBucket);
        }
        else {
            console.log('⚠️ Bucket "images" NO encontrado. Creándolo...');
            // 3. Crear bucket si no existe
            const { data, error } = yield supabase.storage.createBucket('images', {
                public: true,
                fileSizeLimit: 1024 * 1024 * 50, // 50MB
                allowedMimeTypes: ['image/*']
            });
            if (error) {
                console.error('❌ Error creando bucket:', error);
            }
            else {
                console.log('✅ Bucket creado exitosamente:', data);
            }
        }
    });
}
testSupabase();
