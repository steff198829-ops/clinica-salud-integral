# Sistema Web - Clínica Salud Integral

Prototipo académico funcional para registrar pacientes, médicos y citas médicas. Incluye validación de disponibilidad y un asistente básico de IA para sugerir horarios y generar resumen automático de cita.

## Tecnología utilizada

- Frontend: React + Vite
- Backend administrado: Firebase
- Base de datos: Firestore
- Modo demo: localStorage, para ejecutar sin configurar Firebase
- IA básica: funciones en JavaScript para recomendación de horario y resumen de cita
- Seguridad: reglas Firestore y propuesta de autenticación por roles

## Cómo abrir el proyecto

1. Abrir la carpeta `clinica-salud-integral` en Visual Studio Code.
2. Abrir la terminal integrada.
3. Ejecutar:

```bash
npm install
npm run dev
```

4. Abrir el enlace que muestra Vite, normalmente:

```bash
http://localhost:5173
```

## Modo demo

El sistema funciona sin configurar Firebase. En ese caso, guarda la información en el navegador mediante `localStorage`. Esto permite grabar capturas, hacer pruebas y preparar el video demo.

## Conectar Firebase real

1. Crear un proyecto en Firebase Console.
2. Crear una base de datos Firestore.
3. Copiar `.env.example` como `.env`.
4. Cambiar `VITE_USE_FIREBASE=false` por:

```env
VITE_USE_FIREBASE=true
```

5. Completar las credenciales Firebase.
6. Reiniciar el servidor con:

```bash
npm run dev
```

## Módulos incluidos

- Dashboard general.
- Registro, edición y listado de pacientes.
- Registro, edición y listado de médicos.
- Registro, listado y cancelación de citas.
- Validación de disponibilidad del médico.
- Asistente IA para sugerir horario disponible.
- Resumen automático de cita.

## Casos de prueba sugeridos

| Código | Caso | Resultado esperado |
|---|---|---|
| CP-001 | Registrar paciente completo | El paciente aparece en la lista |
| CP-002 | Editar paciente | La información se actualiza |
| CP-003 | Crear cita válida | La cita queda programada |
| CP-004 | Crear cita en horario ocupado | El sistema bloquea el registro |
| CP-005 | Cancelar cita | El estado cambia a cancelada |
| CP-006 | Usar asistente IA | Se recomienda un horario disponible |

## Estructura del proyecto

```text
clinica-salud-integral/
├── docs/
├── src/
│   ├── data/
│   ├── services/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── firestore.rules
├── firebase.json
├── index.html
├── package.json
└── README.md
```
