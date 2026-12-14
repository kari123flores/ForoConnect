import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ForoComponent } from './foro.component';
import { AuthService, Usuario } from '../../services/auth.service';
import {
  ForoService,
  Publicacion,
  Comentario,
  Categoria
} from '../../services/foro.service';

describe('ForoComponent', () => {

  let component: ForoComponent;
  let fixture: ComponentFixture<ForoComponent>;
  let authService: jasmine.SpyObj<AuthService>;
  let foroService: jasmine.SpyObj<ForoService>;
  let router: Router;

  const usuarioDemo: Usuario = {
    id: 61,
    nombre: 'Administrador ForoConnect',
    correo: 'admin.demo@foroconnect.cl',
    rol: 'ADMIN'
  };

  const categoriasDemo: Categoria[] = [
    { id: 1, nombre: 'Tecnología', descripcion: 'Programación' },
    { id: 2, nombre: 'Videojuegos', descripcion: 'Gaming' },
    { id: 3, nombre: 'Música', descripcion: 'Artistas' },
    { id: 4, nombre: 'Deportes', descripcion: 'Actividad física' },
    { id: 5, nombre: 'Viajes', descripcion: 'Turismo' }
  ];

  function publicacionesDemo(): Publicacion[] {
    return [
      {
        id: 1,
        titulo: 'Aprender Java',
        contenido: 'Recomendaciones de programación',
        categoria: 'Tecnología',
        autor: 'Kari',
        fecha: '13/12/2026',
        baneada: false,
        comentarios: [
          {
            id: 10,
            texto: 'Excelente publicación',
            autor: 'Invitado',
            baneado: false
          },
          {
            id: 11,
            texto: 'Comentario baneado',
            autor: 'Invitado',
            baneado: true
          }
        ]
      },
      {
        id: 2,
        titulo: 'Videojuegos favoritos',
        contenido: 'League of Legends',
        categoria: 'Videojuegos',
        autor: 'Invitado',
        fecha: '13/12/2026',
        baneada: false,
        comentarios: []
      },
      {
        id: 3,
        titulo: 'Publicación baneada',
        contenido: 'Contenido moderado',
        categoria: 'Música',
        autor: 'Invitado',
        fecha: '13/12/2026',
        baneada: true,
        comentarios: []
      }
    ];
  }

  beforeEach(async () => {

    authService = jasmine.createSpyObj(
      'AuthService',
      [
        'obtenerUsuarioActual',
        'estaAutenticado',
        'esAdmin',
        'cerrarSesion'
      ]
    );

    foroService = jasmine.createSpyObj(
      'ForoService',
      [
        'obtenerCategorias',
        'cargarPublicacionesApi',
        'crearPublicacionApi',
        'agregarComentarioApi',
        'cambiarEstadoPublicacionApi',
        'cambiarEstadoComentarioApi'
      ]
    );

    authService.obtenerUsuarioActual.and.returnValue({
      ...usuarioDemo
    });

    authService.estaAutenticado.and.returnValue(true);
    authService.esAdmin.and.returnValue(true);

    foroService.obtenerCategorias.and.returnValue(
      of(categoriasDemo)
    );

    foroService.cargarPublicacionesApi.and.returnValue(
      of(publicacionesDemo())
    );

    foroService.crearPublicacionApi.and.returnValue(
      of({ id: 4 })
    );

    foroService.agregarComentarioApi.and.returnValue(
      of({ id: 12 })
    );

    foroService.cambiarEstadoPublicacionApi.and.returnValue(
      of({})
    );

    foroService.cambiarEstadoComentarioApi.and.returnValue(
      of({})
    );

    await TestBed.configureTestingModule({
      imports: [ForoComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
        { provide: ForoService, useValue: foroService }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    spyOn(router, 'navigate').and.resolveTo(true);
    spyOn(window, 'alert');
    spyOn(console, 'error');

    fixture = TestBed.createComponent(ForoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function completarPublicacion(): void {
    component.nuevoTitulo = 'Nueva publicación';
    component.nuevoContenido = 'Contenido de prueba para el foro';
    component.nuevaCategoria = 'Tecnología';
    component.mostrarFormulario = true;
  }

  it('Debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('Debe cargar el usuario autenticado', () => {
    expect(component.nombreUsuario).toBe(usuarioDemo.nombre);
    expect(component.rolUsuario).toBe('ADMIN');
  });

  it('Debe redirigir al login sin usuario autenticado', () => {

    authService.obtenerUsuarioActual.and.returnValue(null);

    const nuevaFixture = TestBed.createComponent(ForoComponent);

    expect(router.navigate).toHaveBeenCalledWith(['/login']);

    nuevaFixture.destroy();
  });

  it('Debe cargar las cinco categorias', () => {
    expect(component.categorias.length).toBe(5);
    expect(component.categorias).toContain('Tecnología');
    expect(component.nuevaCategoria).toBe('Tecnología');
  });

  it('Debe manejar una lista vacia de categorias', () => {

    foroService.obtenerCategorias.and.returnValue(of([]));

    component.cargarCategorias();

    expect(component.categorias).toEqual([]);
    expect(component.nuevaCategoria).toBe('');
  });

  it('Debe manejar errores al cargar categorias', () => {

    foroService.obtenerCategorias.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.cargarCategorias();

    expect(console.error).toHaveBeenCalledWith(
      'Error al cargar categorías.'
    );
  });

  it('Debe cargar y ordenar las publicaciones', () => {

    expect(component.publicaciones.length).toBe(3);

    expect(component.publicaciones.map(p => p.id))
      .toEqual([3, 2, 1]);
  });

  it('Debe manejar errores al cargar publicaciones', () => {

    foroService.cargarPublicacionesApi.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.cargarPublicaciones();

    expect(console.error).toHaveBeenCalledWith(
      'Error al cargar publicaciones.'
    );
  });

  it('Debe mostrar todas las publicaciones al ADMIN', () => {
    expect(component.publicacionesFiltradas.length).toBe(3);
  });

  it('Debe ocultar publicaciones baneadas al USUARIO', () => {

    component.rolUsuario = 'USUARIO';

    expect(component.publicacionesFiltradas.length).toBe(2);

    expect(
      component.publicacionesFiltradas.some(p => p.baneada)
    ).toBeFalse();
  });

  it('Debe filtrar publicaciones por categoria', () => {

    component.categoriaSeleccionada = 'Tecnología';

    expect(component.publicacionesFiltradas.length).toBe(1);

    expect(component.publicacionesFiltradas[0].id).toBe(1);
  });

  it('Debe buscar publicaciones por titulo', () => {

    component.busqueda = 'JAVA';

    expect(component.publicacionesFiltradas.length).toBe(1);

    expect(component.publicacionesFiltradas[0].id).toBe(1);
  });

  it('Debe buscar publicaciones por contenido', () => {

    component.busqueda = 'league of legends';

    expect(component.publicacionesFiltradas.length).toBe(1);

    expect(component.publicacionesFiltradas[0].id).toBe(2);
  });

  it('Debe combinar busqueda y categoria', () => {

    component.busqueda = 'Java';
    component.categoriaSeleccionada = 'Videojuegos';

    expect(component.publicacionesFiltradas.length).toBe(0);
  });

  it('Debe mostrar todos los comentarios al ADMIN', () => {

    const publicacion = publicacionesDemo()[0];

    expect(component.comentariosVisibles(publicacion).length)
      .toBe(2);
  });

  it('Debe ocultar comentarios baneados al USUARIO', () => {

    component.rolUsuario = 'USUARIO';

    const publicacion = publicacionesDemo()[0];

    expect(component.comentariosVisibles(publicacion).length)
      .toBe(1);

    expect(component.comentariosVisibles(publicacion)[0].id)
      .toBe(10);
  });

  it('Debe impedir publicar sin usuario autenticado', () => {

    authService.obtenerUsuarioActual.and.returnValue(null);

    component.crearPublicacion();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar titulos demasiado cortos', () => {

    completarPublicacion();
    component.nuevoTitulo = 'ABC';

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar titulos mayores a 120 caracteres', () => {

    completarPublicacion();
    component.nuevoTitulo = 'A'.repeat(121);

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar contenido demasiado corto', () => {

    completarPublicacion();
    component.nuevoContenido = 'Hola';

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar contenido mayor a 4000 caracteres', () => {

    completarPublicacion();
    component.nuevoContenido = 'A'.repeat(4001);

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar categorias invalidas', () => {

    completarPublicacion();
    component.nuevaCategoria = 'Inexistente';

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe impedir publicar si no encuentra la categoria', () => {

    completarPublicacion();
    component.categoriasApi = [];

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe crear correctamente una publicacion', () => {

    completarPublicacion();

    foroService.cargarPublicacionesApi.calls.reset();

    component.crearPublicacion();

    expect(foroService.crearPublicacionApi)
      .toHaveBeenCalledWith(
        'Nueva publicación',
        'Contenido de prueba para el foro',
        1,
        61
      );

    expect(component.nuevoTitulo).toBe('');
    expect(component.nuevoContenido).toBe('');
    expect(component.mostrarFormulario).toBeFalse();

    expect(foroService.cargarPublicacionesApi)
      .toHaveBeenCalled();
  });

  it('Debe manejar errores al crear publicaciones', () => {

    completarPublicacion();

    foroService.crearPublicacionApi.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.crearPublicacion();

    expect(window.alert).toHaveBeenCalledWith(
      'No se pudo crear la publicación.'
    );
  });

  it('Debe impedir comentar sin sesion', () => {

    authService.obtenerUsuarioActual.and.returnValue(null);

    component.agregarComentario(publicacionesDemo()[0]);

    expect(foroService.agregarComentarioApi)
      .not.toHaveBeenCalled();
  });

  it('Debe impedir comentar publicaciones baneadas', () => {

    const publicacion = publicacionesDemo()[2];

    component.comentariosNuevos[publicacion.id] = 'Comentario';

    component.agregarComentario(publicacion);

    expect(foroService.agregarComentarioApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar comentarios vacios', () => {

    const publicacion = publicacionesDemo()[0];

    component.comentariosNuevos[publicacion.id] = '   ';

    component.agregarComentario(publicacion);

    expect(foroService.agregarComentarioApi)
      .not.toHaveBeenCalled();
  });

  it('Debe rechazar comentarios mayores a 500 caracteres', () => {

    const publicacion = publicacionesDemo()[0];

    component.comentariosNuevos[publicacion.id] =
      'A'.repeat(501);

    component.agregarComentario(publicacion);

    expect(foroService.agregarComentarioApi)
      .not.toHaveBeenCalled();
  });

  it('Debe agregar correctamente un comentario', () => {

    const publicacion = publicacionesDemo()[0];

    component.comentariosNuevos[publicacion.id] =
      'Nuevo comentario';

    foroService.cargarPublicacionesApi.calls.reset();

    component.agregarComentario(publicacion);

    expect(foroService.agregarComentarioApi)
      .toHaveBeenCalledWith('Nuevo comentario', 1, 61);

    expect(component.comentariosNuevos[publicacion.id])
      .toBe('');

    expect(foroService.cargarPublicacionesApi)
      .toHaveBeenCalled();
  });

  it('Debe manejar errores al agregar comentarios', () => {

    const publicacion = publicacionesDemo()[0];

    component.comentariosNuevos[publicacion.id] =
      'Nuevo comentario';

    foroService.agregarComentarioApi.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.agregarComentario(publicacion);

    expect(window.alert).toHaveBeenCalledWith(
      'No se pudo guardar el comentario.'
    );
  });

  it('Debe permitir al ADMIN banear publicaciones', () => {

    component.cambiarEstadoPublicacion(publicacionesDemo()[0]);

    expect(foroService.cambiarEstadoPublicacionApi)
      .toHaveBeenCalledWith(1, true);
  });

  it('Debe permitir al ADMIN desbanear publicaciones', () => {

    component.cambiarEstadoPublicacion(publicacionesDemo()[2]);

    expect(foroService.cambiarEstadoPublicacionApi)
      .toHaveBeenCalledWith(3, false);
  });

  it('Debe impedir moderar publicaciones al USUARIO', () => {

    authService.esAdmin.and.returnValue(false);

    component.cambiarEstadoPublicacion(publicacionesDemo()[0]);

    expect(foroService.cambiarEstadoPublicacionApi)
      .not.toHaveBeenCalled();
  });

  it('Debe manejar errores al moderar publicaciones', () => {

    foroService.cambiarEstadoPublicacionApi.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.cambiarEstadoPublicacion(publicacionesDemo()[0]);

    expect(window.alert).toHaveBeenCalledWith(
      'No se pudo cambiar el estado de la publicación.'
    );
  });

  it('Debe permitir al ADMIN banear comentarios', () => {

    const comentario: Comentario =
      publicacionesDemo()[0].comentarios[0];

    component.cambiarEstadoComentario(comentario);

    expect(foroService.cambiarEstadoComentarioApi)
      .toHaveBeenCalledWith(10, true);
  });

  it('Debe permitir al ADMIN desbanear comentarios', () => {

    const comentario: Comentario =
      publicacionesDemo()[0].comentarios[1];

    component.cambiarEstadoComentario(comentario);

    expect(foroService.cambiarEstadoComentarioApi)
      .toHaveBeenCalledWith(11, false);
  });

  it('Debe impedir moderar comentarios al USUARIO', () => {

    authService.esAdmin.and.returnValue(false);

    component.cambiarEstadoComentario(
      publicacionesDemo()[0].comentarios[0]
    );

    expect(foroService.cambiarEstadoComentarioApi)
      .not.toHaveBeenCalled();
  });

  it('Debe manejar errores al moderar comentarios', () => {

    foroService.cambiarEstadoComentarioApi.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.cambiarEstadoComentario(
      publicacionesDemo()[0].comentarios[0]
    );

    expect(window.alert).toHaveBeenCalledWith(
      'No se pudo cambiar el estado del comentario.'
    );
  });

  it('Debe cerrar sesion y regresar al login', () => {

    component.cerrarSesion();

    expect(authService.cerrarSesion).toHaveBeenCalled();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

});