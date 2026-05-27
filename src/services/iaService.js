const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (minutes) => {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
};

export const generateSlots = (start = '08:00', end = '17:00', interval = 60) => {
  const slots = [];
  for (let current = toMinutes(start); current < toMinutes(end); current += interval) {
    slots.push(toTime(current));
  }
  return slots;
};

export const suggestBestSlot = ({ doctor, date, appointments }) => {
  if (!doctor || !date) {
    return {
      ok: false,
      slot: '',
      message: 'Seleccione un médico y una fecha para obtener una recomendación.'
    };
  }

  const slots = generateSlots(doctor.horarioInicio, doctor.horarioFin, 60);
  const occupied = appointments
    .filter((appointment) => appointment.medicoId === doctor.id && appointment.fecha === date && appointment.estado !== 'Cancelada')
    .map((appointment) => appointment.hora);

  const available = slots.find((slot) => !occupied.includes(slot));

  if (!available) {
    return {
      ok: false,
      slot: '',
      message: `No hay horarios disponibles para ${doctor.nombre} el ${date}. Se recomienda seleccionar otra fecha.`
    };
  }

  return {
    ok: true,
    slot: available,
    message: `IA recomienda agendar con ${doctor.nombre} el ${date} a las ${available}, porque es el primer horario libre dentro de su jornada.`
  };
};

export const generateAppointmentSummary = ({ appointment, patient, doctor }) => {
  if (!appointment || !patient || !doctor) return '';

  return `El paciente ${patient.nombre} tiene una cita programada con ${doctor.nombre}, especialista en ${doctor.especialidad}, el día ${appointment.fecha} a las ${appointment.hora}. El motivo registrado es: ${appointment.motivo}.`;
};

export const getNoShowRisk = ({ appointment }) => {
  if (!appointment?.hora) return 'Bajo';
  const hour = Number(appointment.hora.split(':')[0]);
  if (hour < 9 || hour >= 16) return 'Medio';
  return 'Bajo';
};
