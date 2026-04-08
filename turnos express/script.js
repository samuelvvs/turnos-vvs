const firebaseConfig = {
  apiKey: "AIzaSyAFzKTlviy3ukuGmSyi10zAEbzeQUcLEQg",
  authDomain: "turnos-taller-b62e1.firebaseapp.com",
  databaseURL: "https://turnos-taller-b62e1-default-rtdb.firebaseio.com",
  projectId: "turnos-taller-b62e1",
  storageBucket: "turnos-taller-b62e1.firebasestorage.app",
  messagingSenderId: "333042187364",
  appId: "1:333042187364:web:ec2ddb1b56dab9f179b371",
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
let fechaSeleccionada = "";

document.addEventListener("DOMContentLoaded", function () {
  const calendarEl = document.getElementById("calendar");

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: "timeGridWeek",
    locale: "es",
    slotMinTime: "08:00:00",
    slotMaxTime: "20:00:00",
    allDaySlot: false,
    selectable: true, // ESTO PERMITE SELECCIONAR
    headerToolbar: {
      left: "prev,next today",
      center: "title",
      right: "timeGridWeek,timeGridDay",
    },
    events: function (info, successCallback) {
      db.ref("turnos").on("value", (snapshot) => {
        const eventos = [];
        snapshot.forEach((child) => {
          eventos.push({
            start: child.val().fecha,
            display: "background",
            color: "#ff4444",
          });
        });
        successCallback(eventos);
      });
    },
    dateClick: function (info) {
      // Prueba rápida: Si ves este cartel, el calendario FUNCIONA
      console.log("Click en: " + info.dateStr);

      db.ref("turnos")
        .orderByChild("fecha")
        .equalTo(info.dateStr)
        .once("value", (snapshot) => {
          if (snapshot.exists()) {
            alert("⚠️ Este turno ya está ocupado.");
          } else {
            fechaSeleccionada = info.dateStr;
            document.getElementById("infoTurno").innerText =
              "Turno: " + info.dateStr;
            document.getElementById("modalReserva").style.display = "block";
          }
        });
    },
  });

  calendar.render();
});

// Función del botón confirmar
document.getElementById("btnConfirmar").addEventListener("click", function () {
  const nombre = document.getElementById("nombreCliente").value;
  const servicio = document.getElementById("tipoServicio").value;
  const direccion = document.getElementById("direccionCliente").value;

  if (!nombre || !servicio || !direccion) {
    alert("Faltan datos");
    return;
  }

  db.ref("turnos")
    .push({
      cliente: nombre,
      servicio: servicio,
      direccion: direccion,
      fecha: fechaSeleccionada,
    })
    .then(() => {
      const texto = `*TURNO VVS*%0A*Cliente:* ${nombre}%0A*Servicio:* ${servicio}%0A*Fecha:* ${fechaSeleccionada}`;
      window.location.href = `https://api.whatsapp.com/send?phone=5493813618209&text=${texto}`;
    });
});
