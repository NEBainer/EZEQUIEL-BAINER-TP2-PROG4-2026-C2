import { AutorPublicacion } from './publicacion';

export interface Comentario {
  _id: string;
  publicacion: string;
  autor: AutorPublicacion; // mismos datos públicos que el autor de una publicación
  mensaje: string;
  modificado: boolean; // true si el autor lo editó
  fecha: string;
}

export interface RespuestaComentarios {
  comentarios: Comentario[];
  total: number; // cuántos tiene la publicación, para saber si hay más para cargar
}
