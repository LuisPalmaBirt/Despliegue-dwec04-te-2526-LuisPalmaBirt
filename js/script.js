"use strict"

import { Libro } from "./models/libro.model.js";
import { dibujarGrafico } from './services/libro.service.js';

const resultados = document.getElementById('resultados');
const url = 'https://openlibrary.org/trending/weekly.json';
fetch(url)
  .then(response => response.json())
  .then(data => {
    const fila = document.createElement('div');
    fila.className = 'fila';

    const libros = data.works.slice(0, 30); // Solo los 30 primeros libros. Aunque si le faltan datos como la imagen o detalles, seran menos

    libros.forEach(libro => {

      // Solo creo tarjeta si hay portada y OLID de edición
      const portadaId = libro.cover_id || libro.cover_i;
      if (!portadaId || !libro.cover_edition_key) return;

      const tarjeta = document.createElement('div');
      tarjeta.className = 'tarjeta';

      const titulo = document.createElement('h3');
      titulo.textContent = libro.title;

      const urlPortada = `https://covers.openlibrary.org/b/id/${portadaId}-M.jpg`;

      const imagen = document.createElement('img');
      imagen.src = urlPortada;

      tarjeta.appendChild(titulo);
      tarjeta.appendChild(imagen);
      resultados.appendChild(tarjeta)

      // Agrego los eventos
      tarjeta.addEventListener('click', () => {
        mostrarLibroPanel(libro.cover_edition_key);
      });

      tarjeta.addEventListener('hover', () => {
        mostrarLibroPanel(libro.cover_edition_key);
      });
    });
  });

async function mostrarLibroPanel(olid) {
  const urlEdicion = `https://openlibrary.org/books/${olid}.json`;
  const resLibro = await fetch(urlEdicion);
  const libroData = await resLibro.json();

  // Me aseguro que existan datos
  if (!libroData.works || libroData.works.length === 0) return;
  const urlObra = `https://openlibrary.org${libroData.works[0].key}.json`;
  const resObra = await fetch(urlObra);
  const obra = await resObra.json();

  const panel = document.getElementById("panel-detalles");
  const contenido = document.getElementById("contenido-panel");
  contenido.innerHTML = ""; // limpio el panel

  // Titulo
  const h2 = document.createElement("h2");
  h2.textContent = obra.title || "Sin título";
  contenido.appendChild(h2);

  // Funcion para obtener los autores
  async function obtenerAutores(obra) {
    if (!obra.authors) return 'No disponible';
    const nombres = await Promise.all(
      obra.authors.map(async autor => {
        const res = await fetch(`https://openlibrary.org${autor.author.key}.json`);
        const data = await res.json();
        return data.name || 'Desconocido';
      })
    );
    return nombres.join(', ');
  }

  // Obtengo los datos para construir el objeto Libro
  const autorNombre = await obtenerAutores(obra);
  const portadaId = libroData.covers?.[0]; // normalmente devuelve un array de IDs
  const urlPortada = `https://covers.openlibrary.org/b/id/${portadaId}-M.jpg`;

  const libroObj = new Libro({
    autor: autorNombre,
    descripcion: obra.description?.value || obra.description || 'No disponible',
    temas: obra.subjects?.join(', ') || 'No disponible',
    publicacion: libroData.publish_date || 'No disponible',
    paginas: libroData.number_of_pages || 'No disponible',
    olid: olid,
    imagen: urlPortada
  });

  // Agrego imagen al panel
  if (libroObj.imagen) {
    const img = document.createElement("img");
    img.src = libroObj.imagen;
    img.alt = libroObj.descripcion;
    img.style.width = "120px";
    img.style.height = "auto";
    img.style.borderRadius = "6px";
    img.style.marginBottom = "0.5rem";
    contenido.appendChild(img);
  }

  // Agrego detalles
  for (const clave in libroObj) {
    if (clave === "imagen") continue; // Muestro la imagen
    const parrafo = document.createElement("p");
    const nombreClave = clave.charAt(0).toUpperCase() + clave.slice(1);
    parrafo.textContent = `${nombreClave}: ${libroObj[clave]}`;
    contenido.appendChild(parrafo);
  }

  // KPI de lectores por anio. Como no tengo datos de la API he creado datos aleatorios
  const anioInicio = parseInt(libroData.publish_date?.match(/\d{4}/)?.[0]) || 1980;
  const anioActual = new Date().getFullYear();
  const anios = [];
  const lectores = [];
  for (let anio = anioInicio; anio <= anioActual; anio++) {
    anios.push(anio);
    lectores.push(Math.floor(Math.random() * 5000) + 500);
  }
  window.KPI = { anios, lectores };
  document.getElementById("desde").value = anioInicio;
  document.getElementById("hasta").value = anioActual;
  dibujarGrafico(anios, lectores);

  // Uso filtros para los anios
  document.getElementById("btn-filtrar").onclick = () => {
    const desde = parseInt(document.getElementById("desde").value);
    const hasta = parseInt(document.getElementById("hasta").value);
    const idxDesde = Math.max(anios.indexOf(desde), 0);
    const idxHasta = Math.min(anios.indexOf(hasta), anios.length - 1);
    dibujarGrafico(
      anios.slice(idxDesde, idxHasta + 1),
      lectores.slice(idxDesde, idxHasta + 1)
    );
  };
  panel.classList.add("abierto");
}

// Boton para cerrar el panel de detalles
document.getElementById("cerrar-panel")
  .addEventListener("click", () =>
    document.getElementById("panel-detalles").classList.remove("abierto")
  );


// Apartado de busqueda
const inputBusqueda = document.getElementById("input-busqueda");
const btnBuscar = document.getElementById("btn-buscar");

btnBuscar.addEventListener("click", () => {
  const query = inputBusqueda.value.trim();
  if (!query) return;

  // Busco los libros
  buscarLibros(query);

  // Limpio el input tras la busqueda
  document.getElementById('input-busqueda').value = '';
});

function buscarLibros(criterio) {
  resultados.innerHTML = "";

  const urlBusqueda = `https://openlibrary.org/search.json?q=${encodeURIComponent(criterio)}`;

  fetch(urlBusqueda)
    .then(response => response.json())
    .then(data => {
      // Filtro solo libros con portada. Hay varios libros que no tienen portada
      const librosConPortada = data.docs.filter(libro => libro.cover_i);

      librosConPortada.slice(0, 50).forEach(libro => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta";

        const titulo = document.createElement("h3");
        titulo.textContent = libro.title;

        const urlPortada = `https://covers.openlibrary.org/b/id/${libro.cover_i}-M.jpg`;
        const imagen = document.createElement("img");
        imagen.src = urlPortada;

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(imagen);
        resultados.appendChild(tarjeta);

        if (libro.cover_edition_key) {
          tarjeta.addEventListener("click", () => {
            mostrarLibroPanel(libro.cover_edition_key);
          });
        }
      });
    })
    .catch(err => {
      console.error(err);
      resultados.innerHTML = "<p>Error al buscar libros.</p>";
    });
}