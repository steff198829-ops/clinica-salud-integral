export const initialPatients = [
  {
    id: 'pac-001',
    nombre: 'María López',
    identificacion: '001-120595-1001A',
    telefono: '8888-1010',
    correo: 'maria.lopez@example.com',
    direccion: 'Managua, Nicaragua',
    fechaRegistro: '2026-05-01'
  },
  {
    id: 'pac-002',
    nombre: 'José Martínez',
    identificacion: '001-221190-1002B',
    telefono: '8777-2020',
    correo: 'jose.martinez@example.com',
    direccion: 'Ciudad Sandino, Managua',
    fechaRegistro: '2026-05-03'
  }
];

export const initialDoctors = [
  {
    id: 'med-001',
    nombre: 'Dra. Ana Morales',
    especialidad: 'Medicina General',
    telefono: '2255-1000',
    horarioInicio: '08:00',
    horarioFin: '12:00',
    estado: 'Activo'
  },
  {
    id: 'med-002',
    nombre: 'Dr. Carlos Pérez',
    especialidad: 'Pediatría',
    telefono: '2255-2000',
    horarioInicio: '13:00',
    horarioFin: '17:00',
    estado: 'Activo'
  }
];

export const initialAppointments = [
  {
    id: 'cit-001',
    pacienteId: 'pac-001',
    medicoId: 'med-001',
    fecha: '2026-05-31',
    hora: '08:00',
    motivo: 'Consulta general por dolor de cabeza',
    estado: 'Programada',
    resumenIA: 'La paciente María López tiene una cita programada con la Dra. Ana Morales el 2026-05-31 a las 08:00. Motivo: Consulta general por dolor de cabeza.',
    fechaCreacion: '2026-05-20'
  }
];
