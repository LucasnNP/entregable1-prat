//obtención de las referencias a los elementos del DOM
//botones
const btnRegister = document.getElementById("register");
const btnShow = document.getElementById("show");
const btnSearch = document.getElementById("search");

//secciones
const sectionRegister = document.getElementById("register-form");
const sectionShow = document.getElementById("showed-content");
const sectionSearch = document.getElementById("search-form");

//formularios
const formRegistro = document.getElementById("form-registro");
const formBusqueda = document.getElementById("form-busqueda");

//mensajes error
const mensajeError = document.getElementById("mensaje-error");

//iniciar localStorage vacío u obteber pacientes desde el mismo
let pacientes = JSON.parse(localStorage.getItem("pacientes")) || [];

//Función para ocultar las secciones
function ocultarSecciones() {
  sectionRegister.classList.add("hidden");
  sectionShow.classList.add("hidden");
  sectionSearch.classList.add("hidden");
}

//Mostrar sección según el boton seleccionado
btnRegister.addEventListener("click", () => {
  ocultarSecciones();
  sectionRegister.classList.remove("hidden");
});

btnShow.addEventListener("click", () => {
  ocultarSecciones();
  sectionShow.classList.remove("hidden");
  mostrarPacientes();
});

btnSearch.addEventListener("click", () => {
  ocultarSecciones();
  sectionSearch.classList.remove("hidden");
});

//Registrar pacientes con validaciones
formRegistro.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const edad = parseInt(document.getElementById("edad").value);
  const obraSocial = document.getElementById("os").value.trim().toLowerCase();

  //Para limpiar mensajes anteriores
  mensajeError.textContent = "";
  mensajeError.innerHTML = "";
  mensajeError.classList.remove("success");
  mensajeError.classList.remove("error");

  const errores = [];

  //validación para nombre, al menos 3 caracteres
  if (nombre.length < 3) {
    errores.push("El nombre debe tener al menos 3 letras");
  }

  //validación de edad (se cionsiderará un rango válido entre 0 y 110 años)
  if (isNaN(edad) || edad < 0 || edad > 110) {
    errores.push("La edad debe ser un número válido entre 0 y 110");
  }

  //permitir duplicado si cambian edad u os
  const yaExiste = pacientes.some(
    (p) =>
      p.nombre.toLowerCase() === nombre.toLowerCase() &&
      p.edad === edad &&
      p.obraSocial === obraSocial
  );

  if (yaExiste) {
    errores.push("Ese paciente ya está registrado con los mismos datos");
  }

  //mostrar errores si existen
  if (errores.length > 0) {
    mensajeError.classList.add("error");
    mensajeError.innerHTML = errores.map((e) => `<p>${e}</p>`).join("");
    return;
  }

  const nuevoPaciente = { nombre, edad, obraSocial };
  pacientes.push(nuevoPaciente);
  localStorage.setItem("pacientes", JSON.stringify(pacientes));

  formRegistro.reset(); //para limpiar el formulario
  mensajeError.classList.add("success");
  mensajeError.textContent = "Paciente registrado con éxito";
});

//Mostrar pacientes
function mostrarPacientes() {
  sectionShow.innerHTML = ""; //Para limpiar el contenido previo

  if (pacientes.length === 0) {
    sectionShow.innerHTML = "<p>No hay pacientes registrados.<p>";
    return;
  }

  const lista = document.createElement("ul");

  pacientes.forEach((paciente, index) => {
    const item = document.createElement("li");
    item.textContent = `${index + 1}. ${paciente.nombre} - ${
      paciente.edad
    } años - Obra Social: ${paciente.obraSocial || "ninguna"}`;
    lista.appendChild(item);
  });

  sectionShow.appendChild(lista);
}

//Busar paciente por nombre
formBusqueda.addEventListener("submit", (e) => {
  e.preventDefault();

  const mensajeBusqueda = document.getElementById("mensaje-busqueda");

  //Para limpiar mensajes anteriores
  mensajeBusqueda.textContent = "";
  mensajeBusqueda.innerHTML = "";
  mensajeBusqueda.classList.remove("success");
  mensajeBusqueda.classList.remove("error");

  if (pacientes.length === 0) {
    mensajeBusqueda.classList.add("error"),
      (mensajeBusqueda.innerHTML = "<p>Aún no hay pacientes registrados</p>");
    return;
  }

  const nombreBuscado = document
    .getElementById("nombre-buscado")
    .value.trim()
    .toLowerCase();

  const pacienteEncontrado = pacientes.find(
    (p) => p.nombre.toLowerCase() === nombreBuscado
  );

  if (pacienteEncontrado) {
    mensajeBusqueda.classList.add("success");
    mensajeBusqueda.innerHTML = `<p><strong>Paciente encontrado:</Strong></p>
   <p>Nombre: ${pacienteEncontrado.nombre}</P>
   <p>Edad: ${pacienteEncontrado.edad}</p>
   <p>Obra Social: ${pacienteEncontrado.obraSocial || "ninguna"}</p>`;
  } else {
    mensajeBusqueda.classList.add("error");
    mensajeBusqueda.innerHTML = "<p>Paciente no encontrado</p>";
  }

  formBusqueda.reset();
});
