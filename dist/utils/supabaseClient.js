"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPABASE_BUCKET = exports.supabase = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
exports.supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseKey);
exports.SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'public';
