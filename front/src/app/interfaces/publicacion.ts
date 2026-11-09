// El autor llega con solo estos datos (populate del back)
export interface AutorPublicacion {
  _id: string;
  nombreUsuario: string;
  imagenPerfil?: string;
}

export interface Publicacion {
  _id: string;
  autor: AutorPublicacion;
  titulo: string;
  mensaje: string;
  imagen?: string;
  likes: string[]; // ids de quienes dieron me gusta
  cantidadLikes: number;
  activa: boolean;
  fecha: string;
}

export interface RespuestaPublicaciones {
  publicaciones: Publicacion[];
  total: number; // cuántas hay en total, para calcular las páginas
}

export interface FiltrosPublicaciones {
  orden: 'fecha' | 'likes';
  offset: number;
  limit: number;
  autor?: string;
}
