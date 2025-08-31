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

//iniciar localStorage vacío u obteber pacientes desde el mismo
let pacientes = JSON.parse(localStorage.getItem("pacientes")) || [];

//Para seguimiento de la edición de pacientes
let pacienteEditandoIndex = null;

//Función para ocultar las secciones
function ocultarSecciones() {
  sectionRegister.classList.add("hidden");
  sectionShow.classList.add("hidden");
  sectionSearch.classList.add("hidden");
}

//Función para capitalizar textos
function capitalizar(texto) {
  return texto
    .toLowerCase()
    .split(" ")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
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

  let nombre = capitalizar(document.getElementById("nombre").value.trim());
  const edad = parseInt(document.getElementById("edad").value);
  let obraSocial = capitalizar(document.getElementById("os").value.trim());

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
    (p, index) =>
      p.nombre.toLowerCase() === nombre.toLowerCase() &&
      p.edad === edad &&
      p.obraSocial === obraSocial &&
      index !== pacienteEditandoIndex
  );

  if (yaExiste) {
    errores.push("Ese paciente ya está registrado con los mismos datos");
  }

  //mostrar errores si existen
  if (errores.length > 0) {
    Swal.fire({
      icon: "error",
      title: "Error en el registro",
      html: errores.map((e) => `<p>${e}</p>`).join(""),
    });
    return;
  }

  const nuevoPaciente = { nombre, edad, obraSocial };

  if (pacienteEditandoIndex !== null) {
    //editar
    pacientes[pacienteEditandoIndex] = nuevoPaciente;
    pacienteEditandoIndex = null;
    Swal.fire({
      icon: "success",
      title: "Paciente actualizado",
    });
  } else {
    //registrar
    pacientes.push(nuevoPaciente);
    Swal.fire({
      icon: "success",
      title: "Paciente registrado con éxito",
    });
  }

  localStorage.setItem("pacientes", JSON.stringify(pacientes));

  formRegistro.reset(); //para limpiar el formulario
  mostrarPacientes();
});

//Mostrar pacientes
async function mostrarPacientes(listafiltrada = null) {
  sectionShow.innerHTML = ""; // Limpiar el contenido previo

  try {
    // Si no hay pacientes en memoria, intentar cargar desde localStorage o JSON
    if (pacientes.length === 0) {
      const pacientesLS = localStorage.getItem("pacientes");
      if (pacientesLS) {
        pacientes = JSON.parse(pacientesLS);
      } else {
        const response = await fetch("./data/pacientes.json");
        if (!response.ok) throw new Error("No se pudo cargar pacientes.json");
        const pacientesJson = await response.json();
        pacientes = [...pacientesJson];
        localStorage.setItem("pacientes", JSON.stringify(pacientes));
      }
    }
  } catch (error) {
    console.warn(error);
    Swal.fire({
      icon: "warning",
      title: "Aviso",
      text: "No se pudo cargar el archivo JSON, se mostrarán solo los pacientes del localStorage",
    });
  }

  const listaMostrar = listafiltrada || pacientes;

  if (listaMostrar.length === 0) {
    sectionShow.innerHTML = "<p>No hay pacientes registrados.</p>";
    return;
  }

  const lista = document.createElement("ul");

  listaMostrar.forEach((paciente, index) => {
    const item = document.createElement("li");
    item.innerHTML = `
      ${index + 1}. ${paciente.nombre} - ${paciente.edad} años - Obra Social: ${
      paciente.obraSocial || "ninguna"
    }
      <button class="editar" data-index="${index}">Editar</button>
      <button class="eliminar" data-index="${index}">Eliminar</button>
    `;
    lista.appendChild(item);
  });

  sectionShow.appendChild(lista);

  // agregado de listener para eliminar
  lista.querySelectorAll(".eliminar").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt(e.target.dataset.index);
      Swal.fire({
        title: "Eliminar paciente?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
      }).then((result) => {
        if (result.isConfirmed) {
          pacientes.splice(index, 1);
          localStorage.setItem("pacientes", JSON.stringify(pacientes));
          mostrarPacientes();
          Swal.fire("Eliminado", "El paciente ha sido eliminado", "success");
        }
      });
    });
  });

  // agregado de listener para editar
  lista.querySelectorAll(".editar").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt(e.target.dataset.index);
      const p = pacientes[index];
      document.getElementById("nombre").value = p.nombre;
      document.getElementById("edad").value = p.edad;
      document.getElementById("os").value = p.obraSocial;
      pacienteEditandoIndex = index;
      ocultarSecciones();
      sectionRegister.classList.remove("hidden");
    });
  });
}

//Busar paciente por nombre
formBusqueda.addEventListener("submit", (e) => {
  e.preventDefault();

  if (pacientes.length === 0) {
    Swal.fire({
      icon: "error",
      title: "Sin pacientes",
      text: "Aún no hay pacientes registrados",
    });
    return;
  }

  const nombreBuscado = capitalizar(
    document.getElementById("nombre-buscado").value.trim()
  );

  const resultados = pacientes.filter((p) => p.nombre.includes(nombreBuscado));

  if (resultados.length > 0) {
    mostrarPacientes(resultados);
    Swal.fire({
      icon: "success",
      title: `${resultados.length} paciente(s) encontrado(s)`,
    });
  } else {
    sectionShow.innerHTML = "<p>No se encontraron pacientes.</p>";
    Swal.fire({
      icon: "error",
      title: "No encontrado",
      text: "Paciente no encontrado",
    });
  }

  formBusqueda.reset();
  ocultarSecciones();
  sectionShow.classList.remove("hidden");
});
