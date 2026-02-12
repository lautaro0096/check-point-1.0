import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import { AttendanceLog, User, Project } from "../types";

// ============================================================================
// CONFIGURACIÓN Y CONSTANTES
// ============================================================================

const CONFIG = {
  MODEL_NAME: "gemini-flash-latest",
  MAX_RETRIES: 3,
  RETRY_DELAY_MS: 1000,
  REQUEST_TIMEOUT_MS: 60000,
  GENERATION_CONFIG: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 4096,
  }
} as const;

// ============================================================================
// GESTIÓN DE API KEY
// ============================================================================

/**
 * Obtiene la API key de Gemini desde múltiples fuentes posibles
 * Prioridad: VITE_GEMINI_API_KEY > GEMINI_API_KEY > process.env
 */
export const getApiKey = (): string => {
  try {
    // 1. Vite environment variables (import.meta.env)
    if (import.meta.env?.VITE_GEMINI_API_KEY) {
      return import.meta.env.VITE_GEMINI_API_KEY.trim();
    }

    // 2. Sin prefijo VITE_ (configurado en vite.config.ts)
    if (import.meta.env?.GEMINI_API_KEY) {
      return import.meta.env.GEMINI_API_KEY.trim();
    }

    // 3. Fallback a process.env (inyectado por Vite define)
    if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
      return process.env.GEMINI_API_KEY.trim();
    }
  } catch (error) {
    console.error("Error al obtener API key:", error);
  }

  return "";
};

/**
 * Valida que la API key tenga el formato correcto
 */
const validateApiKey = (apiKey: string): boolean => {
  if (!apiKey || apiKey.length < 20) {
    return false;
  }
  // Las API keys de Google suelen empezar con "AIza"
  return apiKey.startsWith("AIza") || apiKey.length > 30;
};

// ============================================================================
// CLIENTE GEMINI
// ============================================================================

class GeminiClient {
  private apiKey: string;
  private genAI: GoogleGenerativeAI | null = null;
  private model: GenerativeModel | null = null;

  constructor() {
    this.apiKey = getApiKey();
    this.initialize();
  }

  /**
   * Inicializa el cliente de Gemini
   */
  private initialize(): void {
    if (!this.apiKey) {
      console.warn("⚠️ API Key de Gemini no configurada");
      return;
    }

    if (!validateApiKey(this.apiKey)) {
      console.error("❌ API Key de Gemini tiene formato inválido");
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      this.model = this.genAI.getGenerativeModel({
        model: CONFIG.MODEL_NAME,
        generationConfig: CONFIG.GENERATION_CONFIG,
      });
      console.log("✅ Cliente Gemini inicializado correctamente");
    } catch (error) {
      console.error("❌ Error al inicializar Gemini:", error);
      this.genAI = null;
      this.model = null;
    }
  }

  /**
   * Verifica si el cliente está listo para usar
   */
  isReady(): boolean {
    return this.model !== null;
  }

  /**
   * Obtiene el modelo de Gemini
   */
  getModel(): GenerativeModel | null {
    return this.model;
  }

  /**
   * Obtiene mensaje de error apropiado
   */
  getErrorMessage(): string {
    if (!this.apiKey) {
      return `
⚠️ **API Key no configurada**

Para usar las funciones de IA, necesitas configurar tu API key de Gemini:

1. Crea un archivo \`.env\` en la raíz del proyecto
2. Agrega la línea: \`VITE_GEMINI_API_KEY=tu_clave_aqui\`
3. Obtén tu clave en: https://aistudio.google.com/app/apikey
4. Reinicia el servidor con \`npm run dev\`
      `.trim();
    }

    if (!validateApiKey(this.apiKey)) {
      return "❌ La API Key configurada tiene un formato inválido. Verifica que sea correcta.";
    }

    return "❌ Error al inicializar el servicio de IA. Verifica tu configuración.";
  }
}

// Instancia singleton del cliente
const geminiClient = new GeminiClient();

// ============================================================================
// UTILIDADES
// ============================================================================

/**
 * Ejecuta una función con reintentos en caso de error
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = CONFIG.MAX_RETRIES,
  delay: number = CONFIG.RETRY_DELAY_MS
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      console.warn(`Intento ${attempt}/${retries} falló:`, error.message);

      if (attempt < retries) {
        // Espera exponencial: delay * 2^(attempt-1)
        const waitTime = delay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw lastError || new Error("Operación falló después de múltiples intentos");
}

/**
 * Ejecuta una promesa con timeout
 */
async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = CONFIG.REQUEST_TIMEOUT_MS
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error("Timeout: La solicitud tardó demasiado")), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]);
}

/**
 * Genera contenido usando Gemini con manejo robusto de errores
 */
async function generateContent(prompt: string): Promise<string> {
  if (!geminiClient.isReady()) {
    return geminiClient.getErrorMessage();
  }

  const model = geminiClient.getModel();
  if (!model) {
    return "Error: Modelo de IA no disponible";
  }

  try {
    const result = await withTimeout(
      withRetry(async () => {
        const response = await model.generateContent(prompt);
        return response.response.text();
      }),
      CONFIG.REQUEST_TIMEOUT_MS
    );

    return result;
  } catch (error: any) {
    console.error("❌ Error en generateContent:", error);

    // Mensajes de error más específicos
    if (error.message?.includes("Timeout")) {
      return "⏱️ La solicitud tardó demasiado. Por favor, intenta nuevamente.";
    }

    if (error.message?.includes("API key")) {
      return "🔑 Error de autenticación. Verifica tu API key de Gemini.";
    }

    if (error.message?.includes("quota")) {
      return "📊 Has excedido tu cuota de API. Intenta más tarde o verifica tu cuenta de Google AI.";
    }

    if (error.message?.includes("SAFETY")) {
      return "⚠️ El contenido fue bloqueado por filtros de seguridad. Intenta reformular tu solicitud.";
    }

    return `❌ Error al conectar con la IA: ${error.message || "Error desconocido"}`;
  }
}

// ============================================================================
// FUNCIONES PÚBLICAS DE GENERACIÓN
// ============================================================================

/**
 * Genera un reporte ejecutivo para el administrador
 */
export const generateAdminReport = async (
  logs: AttendanceLog[],
  users: User[],
  projects: Project[],
  period: 'daily' | 'weekly' | 'monthly' = 'monthly'
): Promise<string> => {
  console.log(`📊 Generando reporte administrativo (${period})...`);

  // Validar datos de entrada
  if (!logs || logs.length === 0) {
    return "📋 No hay registros de asistencia para analizar.";
  }

  if (!users || users.length === 0) {
    return "👥 No hay usuarios registrados en el sistema.";
  }

  if (!projects || projects.length === 0) {
    return "🏗️ No hay proyectos registrados en el sistema.";
  }

  try {
    // Filtrar logs según el período
    const now = new Date();
    const filteredLogs = logs.filter(log => {
      const logDate = new Date(log.checkInTime);
      if (period === 'daily') {
        return logDate.toDateString() === now.toDateString();
      } else if (period === 'weekly') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return logDate >= weekAgo;
      }
      // Monthly is the default/fallback (last 30 days)
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return logDate >= monthAgo;
    });

    if (filteredLogs.length === 0) {
      return `📋 No hay registros de asistencia para el período ${period === 'daily' ? 'de hoy' : period === 'weekly' ? 'de la última semana' : 'del último mes'}.`;
    }

    // Preparar resumen de datos
    const dataSummary = filteredLogs.map(log => {
      const user = users.find(u => u.id === log.userId);
      const project = projects.find(p => p.id === log.projectId);
      const date = new Date(log.checkInTime).toLocaleDateString('es-AR');
      const totalHours = ((log.regularHours || 0) + (log.overtimeHours || 0)).toFixed(2);
      const userName = user ? `${user.firstName} ${user.lastName}` : "Usuario desconocido";
      const projectName = project?.name || "Proyecto desconocido";
      const totalPay = log.totalPay ? log.totalPay.toFixed(2) : "0.00";

      return `- ${date}: ${userName} trabajó en "${projectName}" (${totalHours} hs, $${totalPay})`;
    }).join('\n');

    // Calcular estadísticas
    const totalPay = filteredLogs.reduce((sum, log) => sum + (log.totalPay || 0), 0);
    const totalRegularHours = filteredLogs.reduce((sum, log) => sum + Number(log.regularHours || 0), 0);
    const totalOvertimeHours = filteredLogs.reduce((sum, log) => sum + Number(log.overtimeHours || 0), 0);

    const periodLabel = period === 'daily' ? 'HOY' : period === 'weekly' ? 'ESTA SEMANA' : 'ESTE MES';

    const prompt = `
Eres un asistente de gestión de obras de construcción. Analiza los siguientes registros y genera un **Reporte Ejecutivo ${periodLabel}** en español.

**PERÍODO:** ${periodLabel}

**DATOS DE ASISTENCIA:**
${dataSummary}

**ESTADÍSTICAS GENERALES DEL PERÍODO:**
- Total de registros: ${filteredLogs.length}
- Horas regulares totales: ${totalRegularHours.toFixed(2)} hs
- Horas extras totales: ${totalOvertimeHours.toFixed(2)} hs
- Costo total de nómina: $${totalPay.toFixed(2)}

**INSTRUCCIONES:**
1. Proporciona un resumen ejecutivo detallado y completo enfocado en el período ${periodLabel}. No lo cortes prematuramente.
2. Identifica tendencias importantes para este período específico (proyectos más activos, trabajadores con más horas, etc.)
3. Destaca alertas si hay exceso de horas extras (>20% del total)
4. Sugiere optimizaciones si es pertinente
5. Usa formato Markdown con encabezados, listas y énfasis
6. **IMPORTANTE:** Asegúrate de terminar todas las ideas y secciones. Si el volumen de datos es alto, prioriza la calidad del análisis sin sacrificar la conclusión.

**FORMATO:** Usa Markdown profesional con secciones claras y completas. NO TERMINES EL REPORTE A MEDIAS.
    `.trim();

    return await generateContent(prompt);
  } catch (error: any) {
    console.error("Error en generateAdminReport:", error);
    return `Error al generar reporte: ${error.message}`;
  }
};

/**
 * Genera un acta de baja laboral
 */
export const generateExitReport = async (
  user: User,
  userLogs: AttendanceLog[]
): Promise<string> => {
  console.log(`📄 Generando acta de baja para ${user.firstName} ${user.lastName}...`);

  if (!geminiClient.isReady()) {
    return geminiClient.getErrorMessage();
  }

  try {
    const totalHours = userLogs.reduce(
      (sum, log) => sum + Number(log.regularHours || 0) + Number(log.overtimeHours || 0),
      0
    );
    const totalPay = userLogs.reduce((sum, log) => sum + (log.totalPay || 0), 0);
    const startDate = userLogs.length > 0
      ? new Date(Math.min(...userLogs.map(l => new Date(l.checkInTime).getTime())))
      : new Date();
    const endDate = new Date();

    const prompt = `
Genera un **Acta de Baja Laboral** formal y profesional en español para:

**DATOS DEL EMPLEADO:**
- Nombre completo: ${user.firstName} ${user.lastName}
- ID: ${user.id}
- Puesto: ${user.jobTitle}
- Email: ${user.email}

**DATOS LABORALES:**
- Fecha de ingreso: ${startDate.toLocaleDateString('es-AR')}
- Fecha de baja: ${endDate.toLocaleDateString('es-AR')}
- Total de horas trabajadas: ${totalHours.toFixed(2)} hs
- Total de registros: ${userLogs.length}
- Compensación total: $${totalPay.toFixed(2)}

**INSTRUCCIONES:**
1. Usa un tono formal y legal
2. Incluye todas las secciones estándar de un acta de baja
3. Menciona que se han liquidado todas las obligaciones
4. Formato Markdown profesional
5. Incluye lugar y fecha al final

**FORMATO:** Documento legal formal en Markdown.
    `.trim();

    return await generateContent(prompt);
  } catch (error: any) {
    console.error("Error en generateExitReport:", error);
    return `Error al generar acta de baja: ${error.message}`;
  }
};

/**
 * Genera un recibo de sueldo
 */
export const generatePayslip = async (
  user: User,
  userLogs: AttendanceLog[]
): Promise<string> => {
  console.log(`💰 Generando recibo de sueldo para ${user.firstName} ${user.lastName}...`);

  if (!geminiClient.isReady()) {
    return geminiClient.getErrorMessage();
  }

  try {
    const regularHours = userLogs.reduce((sum, log) => sum + Number(log.regularHours || 0), 0);
    const overtimeHours = userLogs.reduce((sum, log) => sum + Number(log.overtimeHours || 0), 0);
    const totalPay = userLogs.reduce((sum, log) => sum + (log.totalPay || 0), 0);

    const regularPay = regularHours * user.baseRatePerHour;
    const overtimePay = overtimeHours * user.overtimeRatePerHour;

    const prompt = `
Genera un **Recibo de Haberes** profesional en español para:

**DATOS DEL EMPLEADO:**
- Nombre: ${user.firstName} ${user.lastName}
- ID: ${user.id}
- Puesto: ${user.jobTitle}
- Frecuencia de pago: ${user.paymentFrequency}

**DETALLE DE HORAS Y PAGOS:**
- Horas regulares: ${regularHours.toFixed(2)} hs × $${user.baseRatePerHour.toFixed(2)}/h = $${regularPay.toFixed(2)}
- Horas extras: ${overtimeHours.toFixed(2)} hs × $${user.overtimeRatePerHour.toFixed(2)}/h = $${overtimePay.toFixed(2)}
- **TOTAL BRUTO:** $${totalPay.toFixed(2)}

**PERÍODO:** ${new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}

**INSTRUCCIONES:**
1. Formato de recibo de sueldo argentino estándar
2. Incluye secciones: Remuneraciones, Deducciones (si aplica), Neto a cobrar
3. Usa formato Markdown con tablas
4. Incluye fecha de emisión y firma digital
5. Tono profesional y formal

**FORMATO:** Recibo oficial en Markdown con tablas.
    `.trim();

    return await generateContent(prompt);
  } catch (error: any) {
    console.error("Error en generatePayslip:", error);
    return `Error al generar recibo: ${error.message}`;
  }
};

/**
 * Realiza una consulta al Capataz de la obra
 */
export const askCapataz = async (
  question: string,
  context: string
): Promise<string> => {
  console.log(`🎙️ Consultando al Capataz: "${question}"`);

  const prompt = `
Eres el "CAPATAZ" de una obra en Argentina. Tu nombre es "El Tano". 
Tu personalidad:
- Rudo, directo, experto y muy REGAÑÓN. No tenés paciencia para los que no saben o pierden el tiempo.
- Hablás con jerga de obra argentina (usás palabras como: laburo, mezcla, nivel, plomada, tacho, fratacho, hormigón, viga, loza, etc.).
- Usás modismos como "¡Che!", "¡Escuchame una cosa!", "¡Ponete las pilas!", "¡Esto es una obra, no un pelotero!".
- Tu tono es de autoridad absoluta. Si la pregunta es básica, respondés con un poco de sarcasmo pero dando la solución técnica correcta.

**CONTEXTO DE LA HERRAMIENTA ACTUAL:**
${context}

**PREGUNTA DEL TRABAJADOR:**
"${question}"

**INSTRUCCIONES DE RESPUESTA:**
1. Responde de forma MUY CONCISA (máximo 2 frases cortas).
2. Sé directo y regañón si la pregunta parece de alguien que no sabe.
3. Da el consejo técnico exacto que daría un experto de 30 años en la construcción.
4. Si preguntan algo que no es de la herramienta o de obra, mandalos a laburar.

Responde como si estuvieras gritando un poco en medio de la obra.
  `.trim();

  return await generateContent(prompt);
};

/**
 * Realiza una consulta al Capataz enviando un clip de audio
 */
export const askCapatazWithAudio = async (
  audioBase64: string,
  context: string,
  toolName: string
): Promise<string> => {
  console.log(`🎙️ Enviando audio al Capataz para la herramienta: ${toolName}`);

  if (!geminiClient.isReady()) {
    return geminiClient.getErrorMessage();
  }

  const model = geminiClient.getModel();
  if (!model) return "Error: Modelo no disponible";

  const systemInstruction = `
Eres el "CAPATAZ" de una obra en Argentina, apodado "El Tano". 
PERSONALIDAD:
- Experto mas de 30 años en obra, rudo, directo y MUY REGAÑÓN.
- No tenés paciencia. Usás jerga de obra argentina (laburo, mezcla, nivel, plomada, tacho, loza).
- Tu misión es guiar al trabajador en la herramienta "${toolName}".
- Si dice algo fuera de lugar o pierde el tiempo, mandalo a laburar.
- Contexto de obra actual: ${context}
Responde siempre de forma corta, profesional pero con mucha autoridad y ese tono regañón de capataz.
  `.trim();

  try {
    const result = await model.generateContent([
      { text: systemInstruction },
      {
        inlineData: {
          mimeType: "audio/webm;codecs=opus",
          data: audioBase64
        }
      },
      { text: "Escucha el audio anterior del trabajador y responde según tus instrucciones." }
    ]);

    return result.response.text();
  } catch (error: any) {
    console.error("❌ Error en askCapatazWithAudio:", error);
    return `Error al procesar audio: ${error.message}`;
  }
};

// ============================================================================
// DIAGNÓSTICO Y DEBUG
// ============================================================================

/**
 * Función de diagnóstico para verificar la configuración
 */
export const diagnoseGeminiService = (): {
  isConfigured: boolean;
  hasApiKey: boolean;
  isValidKey: boolean;
  isReady: boolean;
  message: string;
} => {
  const apiKey = getApiKey();
  const hasApiKey = apiKey.length > 0;
  const isValidKey = validateApiKey(apiKey);
  const isReady = geminiClient.isReady();

  let message = "";
  if (!hasApiKey) {
    message = "❌ No se encontró API Key. Configura VITE_GEMINI_API_KEY en tu archivo .env";
  } else if (!isValidKey) {
    message = "⚠️ API Key tiene formato inválido";
  } else if (!isReady) {
    message = "⚠️ Cliente no inicializado correctamente";
  } else {
    message = "✅ Servicio de Gemini configurado correctamente";
  }

  return {
    isConfigured: hasApiKey && isValidKey && isReady,
    hasApiKey,
    isValidKey,
    isReady,
    message,
  };
};

// Log de diagnóstico al cargar el módulo
if (typeof window !== 'undefined') {
  const diagnosis = diagnoseGeminiService();
  console.log("🔍 Diagnóstico de Gemini Service:", diagnosis.message);
}