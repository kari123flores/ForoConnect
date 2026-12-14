import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { AuthService } from './auth.service';

export interface Comentario {
  id: number;
  texto: string;
  autor: string;
  baneado: boolean;
}

export interface Publicacion {
  id: number;
  titulo: string;
  contenido: string;
  categoria: string;
  autor: string;
  fecha: string;
  comentarios: Comentario[];
  baneada: boolean;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
}

@Injectable({
  providedIn: 'root'
})
export class ForoService {

  private readonly API_URL = 'http://localhost:8082/api';
  private readonly USUARIOS_URL = 'http://localhost:8081/api/usuarios';
  private readonly MODERACION_URL = 'http://localhost:8083/api/moderacion';

  private publicaciones: Publicacion[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // OBTENER CATEGORIAS DESDE ORACLE
  obtenerCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(
      `${this.API_URL}/categorias`
    );
  }

  // CARGAR PUBLICACIONES Y COMENTARIOS CON AUTENTICACION
  cargarPublicacionesApi(): Observable<Publicacion[]> {

    const headers = this.authService.obtenerHeaders();

    return forkJoin({
      publicaciones: this.http.get<any[]>(
        `${this.API_URL}/publicaciones`,
        { headers }
      ),
      comentarios: this.http.get<any[]>(
        `${this.API_URL}/comentarios`,
        { headers }
      ),
      usuarios: this.http.get<any[]>(
        this.USUARIOS_URL,
        { headers }
      )
    }).pipe(
      map(({ publicaciones, comentarios, usuarios }) => {

        const obtenerAutor = (id: number): string =>
          usuarios.find(u => u.id === id)?.nombre ||
          'Usuario desconocido';

        this.publicaciones = publicaciones.map(p => ({
          id: p.id,
          titulo: p.titulo,
          contenido: p.contenido,
          categoria: p.categoria?.nombre || '',
          autor: obtenerAutor(p.usuarioId),
          fecha: new Date(p.fechaCreacion)
            .toLocaleDateString('es-CL'),
          baneada: p.baneada ?? false,

          comentarios: comentarios
            .filter(c => c.publicacion?.id === p.id)
            .map(c => ({
              id: c.id,
              texto: c.contenido,
              autor: obtenerAutor(c.usuarioId),
              baneado: c.baneado ?? false
            }))
        }));

        return this.publicaciones;
      })
    );
  }

  // CREAR PUBLICACION EN ORACLE
  crearPublicacionApi(
    titulo: string,
    contenido: string,
    categoriaId: number,
    usuarioId: number
  ): Observable<any> {

    return this.http.post(
      `${this.API_URL}/publicaciones`,
      {
        titulo,
        contenido,
        usuarioId,
        categoria: { id: categoriaId }
      },
      { headers: this.authService.obtenerHeaders() }
    );
  }

  // CREAR COMENTARIO EN ORACLE
  agregarComentarioApi(
    contenido: string,
    publicacionId: number,
    usuarioId: number
  ): Observable<any> {

    return this.http.post(
      `${this.API_URL}/comentarios`,
      {
        contenido,
        usuarioId,
        publicacion: { id: publicacionId }
      },
      { headers: this.authService.obtenerHeaders() }
    );
  }

  // BANEAR O DESBANEAR PUBLICACION
  cambiarEstadoPublicacionApi(
    id: number,
    baneada: boolean
  ): Observable<any> {

    return this.http.put(
      `${this.MODERACION_URL}/publicaciones/${id}`,
      null,
      {
        params: { baneada: String(baneada) },
        headers: this.authService.obtenerHeaders()
      }
    );
  }

  // BANEAR O DESBANEAR COMENTARIO
  cambiarEstadoComentarioApi(
    id: number,
    baneado: boolean
  ): Observable<any> {

    return this.http.put(
      `${this.MODERACION_URL}/comentarios/${id}`,
      null,
      {
        params: { baneado: String(baneado) },
        headers: this.authService.obtenerHeaders()
      }
    );
  }

  // METODOS TEMPORALES DE COMPATIBILIDAD
  obtenerPublicaciones(): Publicacion[] {
    return this.publicaciones;
  }

  guardarPublicaciones(): void {
    // La persistencia se realiza mediante las APIs.
  }
}