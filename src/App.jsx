import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Database,
  Edit,
  LayoutDashboard,
  RefreshCcw,
  Stethoscope,
  UserPlus,
  Users,
  XCircle
} from 'lucide-react';
import { isFirebaseEnabled } from './services/firebase';
import { listRecords, removeRecord, resetDemoData, saveRecord } from './services/dataService';
import { generateAppointmentSummary, getNoShowRisk, suggestBestSlot } from './services/iaService';

const today = new Date().toISOString().slice(0, 10);

const emptyPatient = {
  nombre: '',
  identificacion: '',
  telefono: '',
  correo: '',
  direccion: ''
};

const emptyDoctor = {
  nombre: '',
  especialidad: '',
  telefono: '',
  horarioInicio: '08:00',
  horarioFin: '12:00',
  estado: 'Activo'
};

const emptyAppointment = {
  pacienteId: '',
  medicoId: '',
  fecha: today,
  hora: '08:00',
  motivo: ''
};

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [patientsData, doctorsData, appointmentsData] = await Promise.all([
        listRecords('pacientes'),
        listRecords('medicos'),
        listRecords('citas')
      ]);
      setPatients(patientsData);
      setDoctors(doctorsData);
      setAppointments(appointmentsData);
    } catch (error) {
      showMessage('error', `Error al cargar datos: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    window.clearTimeout(showMessage.timer);
    showMessage.timer = window.setTimeout(() => setMessage(null), 4500);
  };

  const dashboard = useMemo(() => {
    const activeAppointments = appointments.filter((item) => item.estado !== 'Cancelada');
    return {
      totalPatients: patients.length,
      totalDoctors: doctors.filter((item) => item.estado === 'Activo').length,
      totalAppointments: appointments.length,
      todayAppointments: activeAppointments.filter((item) => item.fecha === today).length,
      activeAppointments: activeAppointments.length
    };
  }, [patients, doctors, appointments]);

  const savePatient = async (patient) => {
    if (!patient.nombre || !patient.identificacion || !patient.telefono) {
      showMessage('error', 'Complete nombre, identificación y teléfono del paciente.');
      return false;
    }
    await saveRecord('pacientes', {
      ...patient,
      fechaRegistro: patient.fechaRegistro || today
    });
    await loadData();
    showMessage('success', 'Paciente guardado correctamente.');
    return true;
  };

  const saveDoctor = async (doctor) => {
    if (!doctor.nombre || !doctor.especialidad || !doctor.horarioInicio || !doctor.horarioFin) {
      showMessage('error', 'Complete nombre, especialidad y horario del médico.');
      return false;
    }
    await saveRecord('medicos', doctor);
    await loadData();
    showMessage('success', 'Médico guardado correctamente.');
    return true;
  };

  const createAppointment = async (appointment) => {
    if (!appointment.pacienteId || !appointment.medicoId || !appointment.fecha || !appointment.hora || !appointment.motivo) {
      showMessage('error', 'Complete todos los campos de la cita.');
      return false;
    }

    const conflict = appointments.find(
      (item) =>
        item.medicoId === appointment.medicoId &&
        item.fecha === appointment.fecha &&
        item.hora === appointment.hora &&
        item.estado !== 'Cancelada' &&
        item.id !== appointment.id
    );

    if (conflict) {
      showMessage('error', 'El médico ya tiene una cita programada en esa fecha y hora.');
      return false;
    }

    const patient = patients.find((item) => item.id === appointment.pacienteId);
    const doctor = doctors.find((item) => item.id === appointment.medicoId);
    const fullAppointment = {
      ...appointment,
      estado: appointment.estado || 'Programada',
      fechaCreacion: appointment.fechaCreacion || today
    };

    fullAppointment.resumenIA = generateAppointmentSummary({
      appointment: fullAppointment,
      patient,
      doctor
    });

    await saveRecord('citas', fullAppointment);
    await loadData();
    showMessage('success', 'Cita médica programada correctamente.');
    return true;
  };

  const cancelAppointment = async (appointment) => {
    await saveRecord('citas', { ...appointment, estado: 'Cancelada' });
    await loadData();
    showMessage('success', 'La cita fue cancelada correctamente.');
  };

  const deletePatient = async (id) => {
    await removeRecord('pacientes', id);
    await loadData();
    showMessage('success', 'Paciente eliminado correctamente.');
  };

  const deleteDoctor = async (id) => {
    await removeRecord('medicos', id);
    await loadData();
    showMessage('success', 'Médico eliminado correctamente.');
  };

  const resetData = () => {
    resetDemoData();
    loadData();
    showMessage('success', 'Datos demo restaurados correctamente.');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Stethoscope size={28} /></div>
          <div>
            <h1>Salud Integral</h1>
            <p>Sistema web clínico</p>
          </div>
        </div>

        <nav className="nav-list">
          <button className={activeView === 'dashboard' ? 'active' : ''} onClick={() => setActiveView('dashboard')}><LayoutDashboard size={18} /> Dashboard</button>
          <button className={activeView === 'patients' ? 'active' : ''} onClick={() => setActiveView('patients')}><Users size={18} /> Pacientes</button>
          <button className={activeView === 'doctors' ? 'active' : ''} onClick={() => setActiveView('doctors')}><Stethoscope size={18} /> Médicos</button>
          <button className={activeView === 'appointments' ? 'active' : ''} onClick={() => setActiveView('appointments')}><CalendarDays size={18} /> Citas</button>
          <button className={activeView === 'assistant' ? 'active' : ''} onClick={() => setActiveView('assistant')}><Bot size={18} /> Asistente IA</button>
        </nav>

        <div className="status-card">
          <Database size={18} />
          <div>
            <strong>{isFirebaseEnabled() ? 'Firebase activo' : 'Modo demo'}</strong>
            <span>{isFirebaseEnabled() ? 'Firestore conectado' : 'Datos en localStorage'}</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Prototipo funcional</p>
            <h2>{viewTitle(activeView)}</h2>
          </div>
          <div className="top-actions">
            {!isFirebaseEnabled() && <button className="secondary" onClick={resetData}><RefreshCcw size={16} /> Restaurar demo</button>}
            <button className="secondary" onClick={loadData}><RefreshCcw size={16} /> Actualizar</button>
          </div>
        </header>

        {message && <div className={`alert ${message.type}`}>{message.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />} {message.text}</div>}
        {loading ? <div className="loading">Cargando información...</div> : null}

        {!loading && activeView === 'dashboard' && <Dashboard data={dashboard} appointments={appointments} patients={patients} doctors={doctors} />}
        {!loading && activeView === 'patients' && <PatientsPage patients={patients} onSave={savePatient} onDelete={deletePatient} />}
        {!loading && activeView === 'doctors' && <DoctorsPage doctors={doctors} onSave={saveDoctor} onDelete={deleteDoctor} />}
        {!loading && activeView === 'appointments' && <AppointmentsPage patients={patients} doctors={doctors} appointments={appointments} onCreate={createAppointment} onCancel={cancelAppointment} />}
        {!loading && activeView === 'assistant' && <AssistantPage doctors={doctors} patients={patients} appointments={appointments} onUseSlot={() => setActiveView('appointments')} />}
      </main>
    </div>
  );
}

function viewTitle(view) {
  const titles = {
    dashboard: 'Panel principal',
    patients: 'Gestión de pacientes',
    doctors: 'Gestión de médicos',
    appointments: 'Gestión de citas',
    assistant: 'Asistente con IA'
  };
  return titles[view] || 'Sistema';
}

function Dashboard({ data, appointments, patients, doctors }) {
  const nextAppointments = appointments
    .filter((item) => item.estado !== 'Cancelada')
    .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))
    .slice(0, 5);

  return (
    <section className="space-y">
      <div className="stats-grid">
        <StatCard icon={<Users />} label="Pacientes" value={data.totalPatients} />
        <StatCard icon={<Stethoscope />} label="Médicos activos" value={data.totalDoctors} />
        <StatCard icon={<CalendarDays />} label="Citas registradas" value={data.totalAppointments} />
        <StatCard icon={<Clock />} label="Citas activas" value={data.activeAppointments} />
      </div>

      <div className="panel two-columns">
        <div>
          <h3>Próximas citas</h3>
          <p className="muted">Resumen operativo para recepción y administración.</p>
          <div className="list-stack">
            {nextAppointments.length === 0 && <EmptyState text="No hay citas programadas." />}
            {nextAppointments.map((appointment) => {
              const patient = patients.find((item) => item.id === appointment.pacienteId);
              const doctor = doctors.find((item) => item.id === appointment.medicoId);
              return (
                <div className="mini-card" key={appointment.id}>
                  <strong>{patient?.nombre || 'Paciente no encontrado'}</strong>
                  <span>{doctor?.nombre || 'Médico no encontrado'} · {appointment.fecha} · {appointment.hora}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="info-box">
          <Activity size={36} />
          <h3>Objetivo del sistema</h3>
          <p>Automatizar el registro de pacientes, médicos y citas, evitando duplicidad de horarios y apoyando la toma de decisiones mediante una recomendación básica de IA.</p>
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function PatientsPage({ patients, onSave, onDelete }) {
  const [form, setForm] = useState(emptyPatient);
  const [search, setSearch] = useState('');

  const filteredPatients = patients.filter((patient) =>
    `${patient.nombre} ${patient.identificacion}`.toLowerCase().includes(search.toLowerCase())
  );

  const submit = async (event) => {
    event.preventDefault();
    const ok = await onSave(form);
    if (ok) setForm(emptyPatient);
  };

  return (
    <section className="grid-layout">
      <form className="panel form-card" onSubmit={submit}>
        <div className="section-title"><UserPlus size={20} /><h3>{form.id ? 'Editar paciente' : 'Registrar paciente'}</h3></div>
        <Input label="Nombre completo" value={form.nombre} onChange={(value) => setForm({ ...form, nombre: value })} />
        <Input label="Identificación" value={form.identificacion} onChange={(value) => setForm({ ...form, identificacion: value })} />
        <Input label="Teléfono" value={form.telefono} onChange={(value) => setForm({ ...form, telefono: value })} />
        <Input label="Correo" type="email" value={form.correo} onChange={(value) => setForm({ ...form, correo: value })} />
        <Input label="Dirección" value={form.direccion} onChange={(value) => setForm({ ...form, direccion: value })} />
        <div className="form-actions">
          <button type="submit" className="primary">Guardar paciente</button>
          <button type="button" className="secondary" onClick={() => setForm(emptyPatient)}>Limpiar</button>
        </div>
      </form>

      <div className="panel">
        <div className="section-between">
          <div>
            <h3>Lista de pacientes</h3>
            <p className="muted">Total registrado: {patients.length}</p>
          </div>
          <input className="search" placeholder="Buscar..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Paciente</th><th>Teléfono</th><th>Correo</th><th>Acciones</th></tr></thead>
            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient.id}>
                  <td><strong>{patient.nombre}</strong><span>{patient.identificacion}</span></td>
                  <td>{patient.telefono}</td>
                  <td>{patient.correo || 'No indicado'}</td>
                  <td className="actions">
                    <button className="icon-button" onClick={() => setForm(patient)}><Edit size={16} /></button>
                    <button className="danger" onClick={() => onDelete(patient.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredPatients.length === 0 && <EmptyState text="No se encontraron pacientes." />}
        </div>
      </div>
    </section>
  );
}

function DoctorsPage({ doctors, onSave, onDelete }) {
  const [form, setForm] = useState(emptyDoctor);

  const submit = async (event) => {
    event.preventDefault();
    const ok = await onSave(form);
    if (ok) setForm(emptyDoctor);
  };

  return (
    <section className="grid-layout">
      <form className="panel form-card" onSubmit={submit}>
        <div className="section-title"><Stethoscope size={20} /><h3>{form.id ? 'Editar médico' : 'Registrar médico'}</h3></div>
        <Input label="Nombre completo" value={form.nombre} onChange={(value) => setForm({ ...form, nombre: value })} />
        <Input label="Especialidad" value={form.especialidad} onChange={(value) => setForm({ ...form, especialidad: value })} />
        <Input label="Teléfono" value={form.telefono} onChange={(value) => setForm({ ...form, telefono: value })} />
        <div className="form-row">
          <Input label="Inicio" type="time" value={form.horarioInicio} onChange={(value) => setForm({ ...form, horarioInicio: value })} />
          <Input label="Fin" type="time" value={form.horarioFin} onChange={(value) => setForm({ ...form, horarioFin: value })} />
        </div>
        <label className="field-label">Estado
          <select value={form.estado} onChange={(event) => setForm({ ...form, estado: event.target.value })}>
            <option>Activo</option>
            <option>Inactivo</option>
          </select>
        </label>
        <div className="form-actions">
          <button type="submit" className="primary">Guardar médico</button>
          <button type="button" className="secondary" onClick={() => setForm(emptyDoctor)}>Limpiar</button>
        </div>
      </form>

      <div className="panel">
        <h3>Lista de médicos</h3>
        <p className="muted">Médicos disponibles para programación de citas.</p>
        <div className="cards-grid">
          {doctors.map((doctor) => (
            <div className="doctor-card" key={doctor.id}>
              <div>
                <strong>{doctor.nombre}</strong>
                <span>{doctor.especialidad}</span>
              </div>
              <p>{doctor.horarioInicio} - {doctor.horarioFin}</p>
              <span className={`badge ${doctor.estado === 'Activo' ? 'green' : 'gray'}`}>{doctor.estado}</span>
              <div className="form-actions compact">
                <button className="secondary" onClick={() => setForm(doctor)}><Edit size={16} /> Editar</button>
                <button className="danger" onClick={() => onDelete(doctor.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppointmentsPage({ patients, doctors, appointments, onCreate, onCancel }) {
  const [form, setForm] = useState(emptyAppointment);
  const selectedDoctor = doctors.find((item) => item.id === form.medicoId);

  const submit = async (event) => {
    event.preventDefault();
    const ok = await onCreate(form);
    if (ok) setForm(emptyAppointment);
  };

  const useAISlot = () => {
    const suggestion = suggestBestSlot({ doctor: selectedDoctor, date: form.fecha, appointments });
    if (suggestion.ok) setForm({ ...form, hora: suggestion.slot });
    alert(suggestion.message);
  };

  return (
    <section className="space-y">
      <form className="panel form-card wide" onSubmit={submit}>
        <div className="section-title"><CalendarDays size={20} /><h3>Programar cita médica</h3></div>
        <div className="form-row three">
          <label className="field-label">Paciente
            <select value={form.pacienteId} onChange={(event) => setForm({ ...form, pacienteId: event.target.value })}>
              <option value="">Seleccionar paciente</option>
              {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.nombre}</option>)}
            </select>
          </label>
          <label className="field-label">Médico
            <select value={form.medicoId} onChange={(event) => setForm({ ...form, medicoId: event.target.value })}>
              <option value="">Seleccionar médico</option>
              {doctors.filter((doctor) => doctor.estado === 'Activo').map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.nombre} - {doctor.especialidad}</option>)}
            </select>
          </label>
          <Input label="Fecha" type="date" value={form.fecha} onChange={(value) => setForm({ ...form, fecha: value })} />
        </div>
        <div className="form-row">
          <Input label="Hora" type="time" value={form.hora} onChange={(value) => setForm({ ...form, hora: value })} />
          <Input label="Motivo de consulta" value={form.motivo} onChange={(value) => setForm({ ...form, motivo: value })} />
        </div>
        <div className="form-actions">
          <button type="button" className="secondary" onClick={useAISlot}><Bot size={16} /> Sugerir hora IA</button>
          <button type="submit" className="primary">Guardar cita</button>
        </div>
      </form>

      <div className="panel">
        <h3>Listado de citas</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Paciente</th><th>Médico</th><th>Fecha</th><th>Hora</th><th>Estado</th><th>IA</th><th>Acciones</th></tr></thead>
            <tbody>
              {appointments.map((appointment) => {
                const patient = patients.find((item) => item.id === appointment.pacienteId);
                const doctor = doctors.find((item) => item.id === appointment.medicoId);
                const risk = getNoShowRisk({ appointment });
                return (
                  <tr key={appointment.id}>
                    <td><strong>{patient?.nombre || 'No encontrado'}</strong><span>{appointment.motivo}</span></td>
                    <td>{doctor?.nombre || 'No encontrado'}</td>
                    <td>{appointment.fecha}</td>
                    <td>{appointment.hora}</td>
                    <td><span className={`badge ${appointment.estado === 'Cancelada' ? 'red' : 'green'}`}>{appointment.estado}</span></td>
                    <td>Riesgo {risk}</td>
                    <td>{appointment.estado !== 'Cancelada' && <button className="danger" onClick={() => onCancel(appointment)}>Cancelar</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {appointments.length === 0 && <EmptyState text="No hay citas registradas." />}
        </div>
      </div>
    </section>
  );
}

function AssistantPage({ doctors, patients, appointments }) {
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [date, setDate] = useState(today);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState('');
  const doctor = doctors.find((item) => item.id === doctorId);
  const selectedAppointment = appointments.find((item) => item.id === selectedAppointmentId);
  const patient = patients.find((item) => item.id === selectedAppointment?.pacienteId);
  const appointmentDoctor = doctors.find((item) => item.id === selectedAppointment?.medicoId);
  const suggestion = suggestBestSlot({ doctor, date, appointments });

  return (
    <section className="grid-layout assistant-layout">
      <div className="panel form-card">
        <div className="section-title"><Bot size={20} /><h3>Recomendación automática</h3></div>
        <label className="field-label">Médico
          <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
            <option value="">Seleccionar médico</option>
            {doctors.map((doctorItem) => <option key={doctorItem.id} value={doctorItem.id}>{doctorItem.nombre} - {doctorItem.especialidad}</option>)}
          </select>
        </label>
        <Input label="Fecha" type="date" value={date} onChange={setDate} />
        <div className={`ia-result ${suggestion.ok ? 'ok' : 'warn'}`}>
          <Bot size={24} />
          <p>{suggestion.message}</p>
        </div>
      </div>

      <div className="panel form-card">
        <div className="section-title"><ClipboardList size={20} /><h3>Resumen automático de cita</h3></div>
        <label className="field-label">Cita registrada
          <select value={selectedAppointmentId} onChange={(event) => setSelectedAppointmentId(event.target.value)}>
            <option value="">Seleccionar cita</option>
            {appointments.map((appointment) => {
              const p = patients.find((item) => item.id === appointment.pacienteId);
              return <option key={appointment.id} value={appointment.id}>{p?.nombre || 'Paciente'} - {appointment.fecha} {appointment.hora}</option>;
            })}
          </select>
        </label>
        <div className="summary-box">
          {selectedAppointment ? generateAppointmentSummary({ appointment: selectedAppointment, patient, doctor: appointmentDoctor }) : 'Seleccione una cita para generar el resumen automático.'}
        </div>
      </div>
    </section>
  );
}

function Input({ label, value, onChange, type = 'text' }) {
  return (
    <label className="field-label">{label}
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}

export default App;
