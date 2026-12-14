package cl.duoc.foroconnect_publicaciones.controller;

import cl.duoc.foroconnect_publicaciones.model.Publicacion;
import cl.duoc.foroconnect_publicaciones.service.PublicacionService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/publicaciones")
public class PublicacionController {

    private final PublicacionService service;

    public PublicacionController(PublicacionService service) {
        this.service = service;
    }

    // VERIFICAR ROL ADMIN
    private boolean esAdmin(Authentication authentication) {
        return authentication != null &&
                authentication.getAuthorities().stream()
                    .anyMatch(rol ->
                        rol.getAuthority().equals("ROLE_ADMIN")
                    );
    }

    // FILTRAR PUBLICACIONES BANEADAS
    private List<Publicacion> filtrarVisibles(
            List<Publicacion> publicaciones,
            Authentication authentication) {

        if (esAdmin(authentication)) {
            return publicaciones;
        }

        return publicaciones.stream()
                .filter(p -> !p.isBaneada())
                .toList();
    }

    // LISTAR PUBLICACIONES
    @GetMapping
    public List<Publicacion> listar(
            Authentication authentication) {

        return filtrarVisibles(
                service.listar(),
                authentication
        );
    }

    // BUSCAR PUBLICACION POR ID
    @GetMapping("/{id}")
    public Publicacion buscarPorId(
            @PathVariable Long id,
            Authentication authentication) {

        Publicacion publicacion = service.buscarPorId(id);

        if (publicacion.isBaneada() && !esAdmin(authentication)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Publicacion no encontrada"
            );
        }

        return publicacion;
    }

    // CREAR PUBLICACION
    @PostMapping
    public ResponseEntity<Publicacion> guardar(
            @Valid @RequestBody Publicacion publicacion) {

        publicacion.setBaneada(false);

        Publicacion nueva = service.guardar(publicacion);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(nueva);
    }

    // ACTUALIZAR PUBLICACION
    @PutMapping("/{id}")
    public Publicacion actualizar(
            @PathVariable Long id,
            @Valid @RequestBody Publicacion datos) {

        return service.actualizar(id, datos);
    }

    // ELIMINAR PUBLICACION
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {

        service.eliminar(id);

        return ResponseEntity.noContent().build();
    }

    // BUSCAR PUBLICACIONES POR CATEGORIA
    @GetMapping("/categoria/{categoriaId}")
    public List<Publicacion> buscarPorCategoria(
            @PathVariable Long categoriaId,
            Authentication authentication) {

        return filtrarVisibles(
                service.buscarPorCategoria(categoriaId),
                authentication
        );
    }

    // BUSCAR PUBLICACIONES POR USUARIO
    @GetMapping("/usuario/{usuarioId}")
    public List<Publicacion> buscarPorUsuario(
            @PathVariable Long usuarioId,
            Authentication authentication) {

        return filtrarVisibles(
                service.buscarPorUsuario(usuarioId),
                authentication
        );
    }

    // BUSCAR PUBLICACIONES POR TITULO
    @GetMapping("/buscar")
    public List<Publicacion> buscarPorTitulo(
            @RequestParam String titulo,
            Authentication authentication) {

        return filtrarVisibles(
                service.buscarPorTitulo(titulo),
                authentication
        );
    }
}