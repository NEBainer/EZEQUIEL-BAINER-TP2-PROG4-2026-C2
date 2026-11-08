import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

// Sube imágenes a Cloudinary y devuelve su URL. Lo usan el registro (foto de perfil) y las publicaciones.
@Injectable()
export class ImagenesService {
  private readonly logger = new Logger('ImagenesService');

  // El service se crea una sola vez al arrancar: Cloudinary queda configurado para todas las peticiones
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
      api_key: process.env.CLOUDINARY_API_KEY || '',
      api_secret: process.env.CLOUDINARY_API_SECRET || '',
    });
  }

  async subirImagen(archivo: Express.Multer.File, carpeta: string): Promise<string> {
    // Solo se aceptan imágenes (image/png, image/jpeg, image/webp...)
    if (!archivo.mimetype.startsWith('image/')) {
      throw new BadRequestException('El archivo debe ser una imagen');
    }

    // El archivo llega en memoria (buffer); Cloudinary lo recibe como Data URI en Base64
    const base64 = archivo.buffer.toString('base64');
    const uri = `data:${archivo.mimetype};base64,${base64}`;

    const resultado = await cloudinary.uploader.upload(uri, {
      folder: `fichin/${carpeta}`,
      public_id: `${Date.now()}`,
    });

    this.logger.log(`Imagen subida a ${resultado.public_id}`);
    // secure_url es la versión https de la URL: es la que se guarda en la base
    return resultado.secure_url;
  }
}
