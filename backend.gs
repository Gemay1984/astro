// ==========================================
// EL HILO DE LAS MOIRAS - BACKEND (Google Apps Script)
// ==========================================
// Desplegar como Aplicación Web (Cualquier usuario, incluso anónimo)

const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI'; // ID del Google Sheet para base de datos
const CALENDAR_ID = 'TU_CALENDAR_ID_AQUI'; // ID del Google Calendar para las citas

// ==========================================
// PUNTO DE ENTRADA API
// ==========================================
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    let result = {};

    switch(data.action) {
      case 'register':
        result = handleRegister(data);
        break;
      case 'login':
        result = handleLogin(data);
        break;
      case 'getAvailableSlots':
        result = getAvailableSlots(data);
        break;
      case 'bookSession':
        result = handleBooking(data);
        break;
      default:
        result = { success: false, message: 'Acción no válida' };
    }
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Para manejar preflights CORS
function doGet(e) {
  return ContentService.createTextOutput("Backend Activo. Use peticiones POST.");
}

// ==========================================
// AUTENTICACIÓN
// ==========================================
function handleRegister(data) {
  // 1. Validar reCAPTCHA secret key aquí si es necesario
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Usuarios');
  
  // Buscar si el correo ya existe
  const dataRange = sheet.getDataRange().getValues();
  for (let i = 1; i < dataRange.length; i++) {
    if (dataRange[i][1] === data.email) {
      return { success: false, message: 'El correo ya está registrado.' };
    }
  }

  // Guardar nuevo usuario
  const timestamp = new Date();
  const token = generateToken();
  sheet.appendRow([timestamp, data.email, data.name, data.password, token, 'Gratis']); // Password debería ir hasheado idealmente
  
  return { success: true, token: token, name: data.name, plan: 'Gratis' };
}

function handleLogin(data) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Usuarios');
  const dataRange = sheet.getDataRange().getValues();
  
  for (let i = 1; i < dataRange.length; i++) {
    if (dataRange[i][1] === data.email && dataRange[i][3] === data.password) {
      const token = generateToken();
      sheet.getRange(i + 1, 5).setValue(token); // Actualizar token
      return { success: true, token: token, name: dataRange[i][2], plan: dataRange[i][5] };
    }
  }
  
  return { success: false, message: 'Credenciales incorrectas.' };
}

function generateToken() {
  return Utilities.getUuid(); // Simple UUID token para sesión
}

// ==========================================
// CALENDARIO Y RESERVAS
// ==========================================
function getAvailableSlots(data) {
  // Lógica para leer Google Calendar y devolver horarios libres
  // Simulando por ahora:
  return { success: true, slots: ['2026-05-15T14:00', '2026-05-15T16:00', '2026-05-16T10:00'] };
}

function handleBooking(data) {
  // 1. Verificar el pago (Wompi/Stripe envían confirmación)
  // Aquí se asume que el frontend envió un transactionId válido
  if(!data.transactionId) return { success: false, message: 'Pago no verificado.' };
  if(!data.acceptedTerms) return { success: false, message: 'Debes aceptar la política de No-Show.' };

  const calendar = CalendarApp.getCalendarById(CALENDAR_ID);
  const startTime = new Date(data.date);
  const endTime = new Date(startTime.getTime() + (60 * 60 * 1000)); // 1 hora de duración
  
  // Crear evento con enlace a Google Meet
  const event = calendar.createEvent('Sesión El Oráculo - ' + data.name, startTime, endTime, {
    description: `Servicio: ${data.service}\nCliente: ${data.email}\nAtención: Política estricta de no devolución por inasistencia (No-Show).`
  });
  
  // Aquí idealmente se inyectaría la lógica de Google Meet (ConferenceData)
  
  // Enviar Email de confirmación
  MailApp.sendEmail({
    to: data.email,
    subject: "Confirmación de Reserva - El Hilo de las Moiras",
    htmlBody: `
      <h2>Tu sesión ha sido confirmada</h2>
      <p>Hola ${data.name},</p>
      <p>Has reservado una sesión de <strong>${data.service}</strong> para el <strong>${startTime.toLocaleString()}</strong>.</p>
      <p style="color:red; font-weight:bold;">Importante: Te recordamos nuestra política de No-Show. No hay devoluciones de dinero si no te presentas a la sesión. Tienes 10 minutos de gracia.</p>
      <p>Pronto recibirás el enlace de Google Meet.</p>
    `
  });
  
  // Guardar registro de la compra
  const salesSheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Ventas');
  salesSheet.appendRow([new Date(), data.email, data.service, data.amount, data.transactionId, startTime]);

  return { success: true, message: 'Reserva confirmada y agendada.' };
}
