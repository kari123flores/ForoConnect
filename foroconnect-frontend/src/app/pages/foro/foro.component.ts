import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, Rol } from '../../services/auth.service';
import {
  ForoService,
  Publicacion,
  Comentario,
  Categoria
} from '../../services/foro.service';

@Component({
  selector: 'app-foro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './foro.component.html',
  styleUrl: './foro.component.css'
})
export class ForoComponent {

  nombreUsuario = '';
  rolUsuario: Rol = 'USUARIO';

  categorias: string[] = [];
  categoriasApi: Categoria[] = [];

  categoriaSeleccionada = 'Todas';
  busqueda = '';

  mostrarFormulario = false;
  nuevoTitulo = '';
  nuevoContenido = '';
  nuevaCategoria = '';

  comentariosNuevos: { [id: number]: string } = {};

  publicaciones: Publicacion[] = [];

  constructor(
    private authService: AuthService,
    private foroService: ForoService,
    private router: Router
  ) {
    const usuario = this.authService.obtenerUsuarioActual();

    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.nombreUsuario = usuario.nombre;
    this.rolUsuario = usuario.rol;

    this.cargarCategorias();
    this.cargarPublicaciones();
  }

  cargarCategorias(): void {
    this.foroService.obtenerCategorias().subscribe({
      next: (categorias) => {
        this.categoriasApi = categorias;
        this.categorias = categorias.map(c => c.nombre);
        this.nuevaCategoria = this.categorias[0] || '';
      },
      error: () => {
        console.error('Error al cargar categorías.');
      }
    });
  }

  cargarPublicaciones(): void {
    this.foroService.cargarPublicacionesApi().subscribe({
      next: (publicaciones) => {
        this.publicaciones = publicaciones.sort(
          (a, b) => b.id - a.id
        );
      },
      error: () => {
        console.error('Error al cargar publicaciones.');
      }
    });
  }

  get publicacionesFiltradas(): Publicacion[] {
    const texto = this.busqueda.toLowerCase().trim();

    return this.publicaciones.filter(publicacion => {
      const coincideCategoria =
        this.categoriaSeleccionada === 'Todas' ||
        publicacion.categoria === this.categoriaSeleccionada;

      const coincideBusqueda =
        publicacion.titulo.toLowerCase().includes(texto) ||
        publicacion.contenido.toLowerCase().includes(texto);

      const visible =
        !publicacion.baneada || this.rolUsuario === 'ADMIN';

      return coincideCategoria && coincideBusqueda && visible;
    });
  }

  comentariosVisibles(publicacion: Publicacion): Comentario[] {
    return publicacion.comentarios.filter(comentario =>
      !comentario.baneado || this.rolUsuario === 'ADMIN'
    );
  }

  crearPublicacion(): void {
    const usuario = this.authService.obtenerUsuarioActual();

    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    if (
      this.nuevoTitulo.trim().length < 5 ||
      this.nuevoTitulo.trim().length > 120 ||
      this.nuevoContenido.trim().length < 10 ||
      this.nuevoContenido.trim().length > 4000 ||
      !this.categorias.includes(this.nuevaCategoria)
    ) {
      return;
    }

    const categoria = this.categoriasApi.find(
      c => c.nombre === this.nuevaCategoria
    );

    if (!categoria) {
      return;
    }

    this.foroService.crearPublicacionApi(
      this.nuevoTitulo.trim(),
      this.nuevoContenido.trim(),
      categoria.id,
      usuario.id
    ).subscribe({
      next: () => {
        this.nuevoTitulo = '';
        this.nuevoContenido = '';
        this.mostrarFormulario = false;

        this.cargarPublicaciones();
      },
      error: () => {
        alert('No se pudo crear la publicación.');
      }
    });
  }

  agregarComentario(publicacion: Publicacion): void {
    const usuario = this.authService.obtenerUsuarioActual();

    if (!usuario || publicacion.baneada) {
      return;
    }

    const texto =
      this.comentariosNuevos[publicacion.id]?.trim();

    if (!texto || texto.length > 500) {
      return;
    }

    this.foroService.agregarComentarioApi(
      texto,
      publicacion.id,
      usuario.id
    ).subscribe({
      next: () => {
        this.comentariosNuevos[publicacion.id] = '';
        this.cargarPublicaciones();
      },
      error: () => {
        alert('No se pudo guardar el comentario.');
      }
    });
  }

  // BANEAR O DESBANEAR PUBLICACION
  cambiarEstadoPublicacion(publicacion: Publicacion): void {
    if (!this.authService.esAdmin()) {
      return;
    }

    this.foroService.cambiarEstadoPublicacionApi(
      publicacion.id,
      !publicacion.baneada
    ).subscribe({
      next: () => {
        this.cargarPublicaciones();
      },
      error: () => {
        alert('No se pudo cambiar el estado de la publicación.');
      }
    });
  }

  // BANEAR O DESBANEAR COMENTARIO
  cambiarEstadoComentario(comentario: Comentario): void {
    if (!this.authService.esAdmin()) {
      return;
    }

    this.foroService.cambiarEstadoComentarioApi(
      comentario.id,
      !comentario.baneado
    ).subscribe({
      next: () => {
        this.cargarPublicaciones();
      },
      error: () => {
        alert('No se pudo cambiar el estado del comentario.');
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}