// src/pages/api/contact.js
// Endpoint API para formulario de contacto con Resend
// Compatible con AstroWind y Vercel

import { Resend } from 'resend';

// Inicializar Resend con variable de entorno
const resend = new Resend(import.meta.env.RESEND_API_KEY);

/**
 * Maneja solicitudes POST del formulario de contacto
 * @param {Request} request - Solicitud HTTP
 * @returns {Promise<Response>} Respuesta JSON
 */
export async function POST({ request }) {
  console.log('📨 [API] Solicitud POST recibida en /api/contact');
  
  try {
    // Leer y parsear el cuerpo de la solicitud
    const body = await request.text();
    
    if (!body || body.trim() === '') {
      console.warn('⚠️ [API] Cuerpo de solicitud vacío');
      return new Response(
        JSON.stringify({
          success: false,
          message: 'No se recibieron datos'
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
      );
    }

    const data = JSON.parse(body);
    console.log('📥 [API] Datos recibidos:', {
      nombre: data.nombre?.substring(0, 10) + '...',
      email: data.email,
      hasMensaje: !!data.mensaje
    });

    const { nombre, telefono, email, mensaje } = data;

    // Validación de campos requeridos
    if (!nombre || !email || !mensaje) {
      console.log('❌ [API] Validación fallida - Campos faltantes');
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Por favor completa los campos requeridos: nombre, email y mensaje'
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
      );
    }

    // Verificar API Key de Resend
    if (!import.meta.env.RESEND_API_KEY) {
      console.error('❌ [API] ERROR: RESEND_API_KEY no configurada');
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Error de configuración del servidor'
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
      );
    }

    console.log('📤 [API] Enviando email con Resend...');

    // Enviar email usando Resend
    const { data: resendData, error: resendError } = await resend.emails.send({
      from: 'Contacto Carpintería <onboarding@resend.dev>',
      to: ['cerrajeria.jose.maria@gmail.com'], //mi email
      reply_to: email,
      subject: `📧 Nuevo mensaje de ${nombre} - Carpintería Metálica`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Nuevo mensaje de contacto</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
            .header { background-color: #1e40af; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f8fafc; padding: 25px; border-radius: 0 0 8px 8px; }
            .field { margin-bottom: 15px; }
            .field strong { color: #1e40af; display: inline-block; width: 120px; }
            .message-box { background: white; padding: 20px; border-radius: 5px; border-left: 4px solid #3b82f6; margin-top: 15px; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Nuevo mensaje de contacto</h1>
          </div>
          <div class="content">
            <div class="field"><strong>Nombre:</strong> ${nombre}</div>
            <div class="field"><strong>Teléfono:</strong> ${telefono || 'No proporcionado'}</div>
            <div class="field"><strong>Email:</strong> ${email}</div>
            <div class="field"><strong>Mensaje:</strong></div>
            <div class="message-box">${mensaje.replace(/\n/g, '<br>')}</div>
          </div>
          <div class="footer">
            Mensaje enviado desde el sitio web de Carpintería Metálica José María
          </div>
        </body>
        </html>
      `,
      text: `Nuevo mensaje de contacto\n\nNombre: ${nombre}\nTeléfono: ${telefono || 'No proporcionado'}\nEmail: ${email}\nMensaje:\n${mensaje}`,
    });

    if (resendError) {
      console.error('❌ [API] Error de Resend:', resendError);
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Error al enviar el mensaje. Por favor, intenta nuevamente.'
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
      );
    }

    console.log('✅ [API] Email enviado exitosamente. ID:', resendData.id);
    
    return new Response(
      JSON.stringify({
        success: true,
        message: '✅ ¡Mensaje enviado correctamente! Te contactaremos pronto.',
        emailId: resendData.id
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );

  } catch (error) {
    console.error('💥 [API] Error general:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Error interno del servidor. Por favor, intenta más tarde.'
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      }
    );
  }
}

/**
 * Endpoint GET para pruebas
 */
export async function GET() {
  console.log('🔧 [API] Solicitud GET recibida en /api/contact');
  
  return new Response(
    JSON.stringify({
      success: true,
      message: 'API de contacto funcionando',
      status: 'operacional',
      timestamp: new Date().toISOString(),
      environment: import.meta.env.MODE,
      resendConfigured: !!import.meta.env.RESEND_API_KEY,
      instructions: 'Usa POST con JSON: {"nombre": "...", "email": "...", "mensaje": "..."}'
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    }
  );
}