export class Libro {
  constructor({
    autor,
    descripcion,
    temas,
    publicacion,
    paginas,
    olid,
    imagen
  }) {
    this.autor = autor;
    this.descripcion = descripcion;
    this.temas = temas;
    this.publicacion = publicacion;
    this.paginas = paginas;
    this.olid = olid;
    this.imagen = imagen;
  }
}
