import { TestBed } from '@angular/core/testing';
import {
  provideHttpClient,
  HttpHeaders
} from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { ForoService } from './foro.service';
import { AuthService } from './auth.service';

describe('ForoService', () => {

  let service: ForoService;
  let httpMock: HttpTestingController;
  let authService: jasmine.SpyObj<AuthService>;

  const API = 'http://localhost:8082/api';
  const USUARIOS = 'http://localhost:8081/api/usuarios';
  const MODERACION = 'http://localhost:8083/api/moderacion';

  beforeEach(() => {

    authService = jasmine.createSpyObj(
      'AuthService',
      ['obtenerHeaders']
    );

    authService.obtenerHeaders.and.returnValue(
      new HttpHeaders({
        Authorization: 'Basic credencial-demo'
      })
    );

    TestBed.configureTestingModule({
      providers: [
        ForoService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: authService
        }
      ]
    });

    service = TestBed.inject(ForoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('Debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('Debe iniciar sin publicaciones', () => {
    expect(service.obtenerPublicaciones()).toEqual([]);
  });

  it('Debe obtener las categorias', () => {

    const categorias = [
      {
        id: 1,
        nombre: 'Tecnología',
        descripcion: 'Programación'
      },
      {
        id: 2,
        nombre: 'Videojuegos',
        descripcion: 'Gaming'
      }
    ];

    service.obtenerCategorias().subscribe(resultado => {
      expect(resultado).toEqual(categorias);
    });

    const req = httpMock.expectOne(`${API}/categorias`);

    expect(req.request.method).toBe('GET');

    req.flush(categorias);
  });

  it('Debe cargar publicaciones, comentarios y autores', () => {

    service.cargarPublicacionesApi().subscribe(resultado => {

      expect(resultado.length).toBe(1);
      expect(resultado[0].titulo).toBe('Publicacion de prueba');
      expect(resultado[0].categoria).toBe('Tecnología');
      expect(resultado[0].autor).toBe('Kari');
      expect(resultado[0].baneada).toBeFalse();

      expect(resultado[0].comentarios.length).toBe(1);
      expect(resultado[0].comentarios[0].texto)
        .toBe('Comentario de prueba');

      expect(resultado[0].comentarios[0].autor)
        .toBe('Administrador');

      expect(resultado[0].comentarios[0].baneado)
        .toBeFalse();

      expect(service.obtenerPublicaciones())
        .toEqual(resultado);
    });

    const publicaciones = httpMock.expectOne(
      `${API}/publicaciones`
    );

    expect(publicaciones.request.method).toBe('GET');

    expect(
      publicaciones.request.headers.has('Authorization')
    ).toBeTrue();

    publicaciones.flush([
      {
        id: 1,
        titulo: 'Publicacion de prueba',
        contenido: 'Contenido de prueba',
        categoria: {
          id: 1,
          nombre: 'Tecnología'
        },
        usuarioId: 1,
        fechaCreacion: '2026-12-13T12:00:00',
        baneada: false
      }
    ]);

    httpMock.expectOne(`${API}/comentarios`).flush([
      {
        id: 10,
        contenido: 'Comentario de prueba',
        usuarioId: 2,
        publicacion: { id: 1 },
        baneado: false
      },
      {
        id: 11,
        contenido: 'Comentario de otra publicacion',
        usuarioId: 2,
        publicacion: { id: 99 }
      }
    ]);

    httpMock.expectOne(USUARIOS).flush([
      { id: 1, nombre: 'Kari' },
      { id: 2, nombre: 'Administrador' }
    ]);
  });

  it('Debe manejar autores y categorias desconocidos', () => {

    service.cargarPublicacionesApi().subscribe(resultado => {

      expect(resultado[0].autor)
        .toBe('Usuario desconocido');

      expect(resultado[0].categoria).toBe('');
      expect(resultado[0].baneada).toBeFalse();

      expect(resultado[0].comentarios[0].autor)
        .toBe('Usuario desconocido');

      expect(resultado[0].comentarios[0].baneado)
        .toBeFalse();
    });

    httpMock.expectOne(`${API}/publicaciones`).flush([
      {
        id: 1,
        titulo: 'Prueba',
        contenido: 'Contenido de prueba',
        usuarioId: 999,
        fechaCreacion: '2026-12-13T12:00:00'
      }
    ]);

    httpMock.expectOne(`${API}/comentarios`).flush([
      {
        id: 1,
        contenido: 'Comentario',
        usuarioId: 999,
        publicacion: { id: 1 }
      }
    ]);

    httpMock.expectOne(USUARIOS).flush([]);
  });

  it('Debe conservar los estados de moderacion', () => {

    service.cargarPublicacionesApi().subscribe(resultado => {
      expect(resultado[0].baneada).toBeTrue();
      expect(resultado[0].comentarios[0].baneado)
        .toBeTrue();
    });

    httpMock.expectOne(`${API}/publicaciones`).flush([
      {
        id: 1,
        titulo: 'Publicacion baneada',
        contenido: 'Contenido de prueba',
        usuarioId: 1,
        fechaCreacion: '2026-12-13T12:00:00',
        baneada: true
      }
    ]);

    httpMock.expectOne(`${API}/comentarios`).flush([
      {
        id: 1,
        contenido: 'Comentario baneado',
        usuarioId: 1,
        publicacion: { id: 1 },
        baneado: true
      }
    ]);

    httpMock.expectOne(USUARIOS).flush([
      { id: 1, nombre: 'Kari' }
    ]);
  });

  it('Debe crear una publicacion mediante la API', () => {

    service.crearPublicacionApi(
      'Nueva publicacion',
      'Contenido de prueba',
      1,
      61
    ).subscribe(resultado => {
      expect(resultado.id).toBe(81);
    });

    const req = httpMock.expectOne(`${API}/publicaciones`);

    expect(req.request.method).toBe('POST');

    expect(req.request.body).toEqual({
      titulo: 'Nueva publicacion',
      contenido: 'Contenido de prueba',
      usuarioId: 61,
      categoria: { id: 1 }
    });

    expect(
      req.request.headers.has('Authorization')
    ).toBeTrue();

    req.flush({ id: 81 });
  });

  it('Debe agregar un comentario mediante la API', () => {

    service.agregarComentarioApi(
      'Nuevo comentario',
      81,
      61
    ).subscribe(resultado => {
      expect(resultado.id).toBe(15);
    });

    const req = httpMock.expectOne(`${API}/comentarios`);

    expect(req.request.method).toBe('POST');

    expect(req.request.body).toEqual({
      contenido: 'Nuevo comentario',
      usuarioId: 61,
      publicacion: { id: 81 }
    });

    expect(
      req.request.headers.has('Authorization')
    ).toBeTrue();

    req.flush({ id: 15 });
  });

  it('Debe banear una publicacion', () => {

    service.cambiarEstadoPublicacionApi(
      81, true
    ).subscribe(resultado => {
      expect(resultado.baneada).toBeTrue();
    });

    const req = httpMock.expectOne(
      `${MODERACION}/publicaciones/81?baneada=true`
    );

    expect(req.request.method).toBe('PUT');

    expect(
      req.request.headers.has('Authorization')
    ).toBeTrue();

    req.flush({ id: 81, baneada: true });
  });

  it('Debe desbanear una publicacion', () => {

    service.cambiarEstadoPublicacionApi(
      81, false
    ).subscribe(resultado => {
      expect(resultado.baneada).toBeFalse();
    });

    const req = httpMock.expectOne(
      `${MODERACION}/publicaciones/81?baneada=false`
    );

    expect(req.request.method).toBe('PUT');

    req.flush({ id: 81, baneada: false });
  });

  it('Debe banear un comentario', () => {

    service.cambiarEstadoComentarioApi(
      15, true
    ).subscribe(resultado => {
      expect(resultado.baneado).toBeTrue();
    });

    const req = httpMock.expectOne(
      `${MODERACION}/comentarios/15?baneado=true`
    );

    expect(req.request.method).toBe('PUT');

    expect(
      req.request.headers.has('Authorization')
    ).toBeTrue();

    req.flush({ id: 15, baneado: true });
  });

  it('Debe desbanear un comentario', () => {

    service.cambiarEstadoComentarioApi(
      15, false
    ).subscribe(resultado => {
      expect(resultado.baneado).toBeFalse();
    });

    const req = httpMock.expectOne(
      `${MODERACION}/comentarios/15?baneado=false`
    );

    expect(req.request.method).toBe('PUT');

    req.flush({ id: 15, baneado: false });
  });

  it('Debe manejar errores de permisos', () => {

    service.cambiarEstadoPublicacionApi(
      81, true
    ).subscribe({
      next: () => fail('No deberia permitir moderar'),
      error: error => {
        expect(error.status).toBe(403);
      }
    });

    const req = httpMock.expectOne(
      `${MODERACION}/publicaciones/81?baneada=true`
    );

    req.flush(
      { error: 'Forbidden' },
      { status: 403, statusText: 'Forbidden' }
    );
  });

  it('Debe conservar el metodo temporal de compatibilidad', () => {
    expect(() => service.guardarPublicaciones())
      .not.toThrow();
  });

});